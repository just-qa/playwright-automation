import { BrowserContext, Page, test as base, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { AUTH_FILE, WORKSCHED_AUTH_FILE } from '../../playwright.config';
import { getEnvConfig } from '../../utils/env';
import { ensureAuthenticatedDesktop } from '../helpers/moduleSmokeRunner';
import {
  WorkSchedErrorMonitor,
  enableFlutterSemantics,
  loginWorkSched,
  resolveWorkSchedCredentials,
} from '../../utils/worksched-helper';
import {
  DEFAULT_ESS_PASSWORD,
  createEmployeeAndProvisionWorkSched,
  findExistingFullAccessWorkSchedEmployee,
  resetEssPasswordInPasswordManager,
  saveExistingWorkSchedCreds,
} from '../../utils/worksched-provisioner';

interface HrisWorkerFixtures {
  sharedHrisContext: BrowserContext;
  hrisPage: Page;
}

interface HrisTestFixtures {
  _hrisFailureCapture: void;
}

/**
 * Continuous HRIS test fixture:
 * Opens ONE Chromium browser window per worker, logs into HRIS ONCE, and reuses
 * the exact same open ExtJS Desktop tab across every `tests/SmokeTesting/` spec
 * so tests never flash new browsers or log out between modules.
 */
export const hrisTest = base.extend<HrisTestFixtures, HrisWorkerFixtures>({
  sharedHrisContext: [
    async ({ browser }, use) => {
      const env = getEnvConfig(true, 'hris');
      const isHeaded = process.env.PW_HEADED === '1';
      const storageState = fs.existsSync(AUTH_FILE) ? AUTH_FILE : undefined;

      const context = await browser.newContext({
        baseURL: env.baseUrl || undefined,
        ignoreHTTPSErrors: env.ignoreHttpsErrors,
        viewport: isHeaded ? null : { width: 1440, height: 900 },
        storageState,
      });

      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],

  hrisPage: [
    async ({ sharedHrisContext }, use) => {
      const page = await sharedHrisContext.newPage();
      await ensureAuthenticatedDesktop(page);

      // Persist fresh session cookies/tokens for reuse by standalone/legacy runs
      fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
      await sharedHrisContext.storageState({ path: AUTH_FILE }).catch(() => {});

      await use(page);
    },
    { scope: 'worker' },
  ],

  _hrisFailureCapture: [
    async ({ hrisPage }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus && !hrisPage.isClosed()) {
        const png = await hrisPage.screenshot().catch(() => null);
        if (png) {
          await testInfo.attach('hris-failure-screenshot', {
            body: png,
            contentType: 'image/png',
          });
        }
      }
    },
    { auto: true },
  ],
});

interface WorkSchedWorkerFixtures {
  sharedWsContext: BrowserContext;
  wsPage: Page;
}

interface WorkSchedTestFixtures {
  _wsFailureCapture: void;
}

/**
 * Authenticates WorkSched ONCE inside the worker's single continuous browser tab:
 *   - Uses explicit `WORKSCHED_USERNAME` if configured in `.env`
 *   - Otherwise picks an existing full-access active employee from the shared client DB
 *     (resetting ESS password to `passkey1234` via HRIS Password Manager if needed)
 *   - Or uses a newly created HRIS employee when `USE_PROVISIONED_WORKSCHED_USER=1`
 */
async function authenticateContinuousWorkSched(page: Page): Promise<void> {
  const env = getEnvConfig(true, 'worksched');
  const useNewEmployee =
    process.env.PROVISION_NEW_WORKSCHED_USER === '1' ||
    process.env.USE_PROVISIONED_WORKSCHED_USER === '1';

  let creds = resolveWorkSchedCredentials();

  if (useNewEmployee && (process.env.PROVISION_NEW_WORKSCHED_USER === '1' || creds.source === 'fallback')) {
    console.log(
      '[worksched-session] Provisioning new HRIS employee -> Password Manager -> Reset ESS Password (default: passkey1234)...'
    );
    const provisioned = await createEmployeeAndProvisionWorkSched(page);
    creds = { username: provisioned.username, password: provisioned.password, source: 'provisioned' };
  }

  if (!useNewEmployee && creds.source === 'fallback') {
    const best = await findExistingFullAccessWorkSchedEmployee().catch(() => null);
    if (best) {
      console.log(
        `[worksched-session] Selected existing full-access WorkSched employee from DB: "${best.username}" (${best.fullName}, ${best.userType}, ESS modules: ${best.essModCount}/${best.totalEssModules})`
      );
      creds = { username: best.username, password: DEFAULT_ESS_PASSWORD, source: 'existing' };
    } else {
      console.log('[worksched-session] No existing active employee found in DB — provisioning one via HRIS...');
      const provisioned = await createEmployeeAndProvisionWorkSched(page);
      creds = { username: provisioned.username, password: provisioned.password, source: 'provisioned' };
    }
  }

  const monitor = new WorkSchedErrorMonitor(page);
  monitor.start();

  try {
    try {
      await loginWorkSched(page, { username: creds.username, password: creds.password });
      if (creds.source === 'existing') {
        saveExistingWorkSchedCreds({
          client: env.client,
          username: creds.username,
          password: creds.password,
          fullName: creds.username,
          employeeCode: creds.username,
          provisionedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (!/WorkSched login rejected/i.test(errMsg)) {
        throw err;
      }

      if (creds.source === 'existing') {
        console.log(
          `[worksched-session] Resetting ESS password for existing employee "${creds.username}" via HRIS Password Manager...`
        );
        monitor.stop();
        const reset = await resetEssPasswordInPasswordManager(
          page,
          creds.username,
          DEFAULT_ESS_PASSWORD,
          'existing'
        );
        creds = { username: reset.username, password: reset.password, source: 'existing' };
        monitor.clear();
        monitor.start();
        await loginWorkSched(page, { username: creds.username, password: creds.password });
      } else if (creds.source === 'provisioned') {
        console.warn(
          `[worksched-session] Cached provisioned employee "${creds.username}" rejected (${errMsg}). Re-provisioning via HRIS...`
        );
        monitor.stop();
        const fresh = await createEmployeeAndProvisionWorkSched(page);
        creds = { username: fresh.username, password: fresh.password, source: 'provisioned' };
        monitor.clear();
        monitor.start();
        await loginWorkSched(page, { username: creds.username, password: creds.password });
      } else {
        throw err;
      }
    }

    monitor.assertNoErrors(`Continuous WorkSched session login (${env.clientCode}, user: ${creds.username})`);
    console.log(`[worksched-session] Logged in ONCE as "${creds.username}" (source: ${creds.source}) — reusing this browser tab continuously.`);
  } finally {
    monitor.stop();
  }
}

/**
 * Continuous WorkSched test fixture:
 * Opens ONE Chromium browser window per worker, logs into WorkSched ONCE, and
 * keeps the exact same Flutter Web tab open across ALL `tests/WorkSched/WS-*.spec.ts`
 * specs — preventing Flutter sessionStorage logouts and new browser windows.
 */
export const workschedTest = base.extend<WorkSchedTestFixtures, WorkSchedWorkerFixtures>({
  sharedWsContext: [
    async ({ browser }, use) => {
      const env = getEnvConfig(true, 'worksched');
      const isHeaded = process.env.PW_HEADED === '1';
      const storageState = fs.existsSync(WORKSCHED_AUTH_FILE) ? WORKSCHED_AUTH_FILE : undefined;

      const context = await browser.newContext({
        baseURL: env.workschedUrl || env.baseUrl || undefined,
        ignoreHTTPSErrors: env.ignoreHttpsErrors,
        viewport: isHeaded ? null : { width: 1440, height: 900 },
        storageState,
      });

      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],

  wsPage: [
    async ({ sharedWsContext }, use) => {
      const page = await sharedWsContext.newPage();
      const env = getEnvConfig(true, 'worksched');

      // Open WorkSched ONCE. If a saved session is still valid the app lands on the dashboard
      // (no login needed); otherwise log in ONCE here and keep this exact tab for every module.
      await page.goto(env.workschedUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
      await page.waitForTimeout(1_800);
      await enableFlutterSemantics(page);
      const onLogin =
        /#\/login\b/i.test(page.url()) || (await page.locator('#ws-login-password').count()) > 0;
      if (onLogin) {
        await authenticateContinuousWorkSched(page);
      } else {
        console.log('[worksched-session] Reusing saved WorkSched session (no login needed).');
      }

      fs.mkdirSync(path.dirname(WORKSCHED_AUTH_FILE), { recursive: true });
      await sharedWsContext.storageState({ path: WORKSCHED_AUTH_FILE }).catch(() => {});

      await use(page);
    },
    { scope: 'worker' },
  ],

  _wsFailureCapture: [
    async ({ wsPage }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus && !wsPage.isClosed()) {
        const png = await wsPage.screenshot().catch(() => null);
        if (png) {
          await testInfo.attach('worksched-failure-screenshot', {
            body: png,
            contentType: 'image/png',
          });
        }
      }
    },
    { auto: true },
  ],
});

export { expect };
