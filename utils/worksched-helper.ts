import { Locator, Page, Response, expect } from '@playwright/test';
import { getEnvConfig } from './env';
import {
  loadExistingWorkSchedCreds,
  loadProvisionedWorkSchedCreds,
} from './worksched-provisioner';
import { runWorkSchedDynamicActions } from './worksched-actions';

export interface WorkSchedCredentials {
  username: string;
  password: string;
  source: 'override' | 'env' | 'existing' | 'provisioned' | 'fallback';
}

export interface WorkSchedModuleTarget {
  key: string;
  name: string;
  menuPath: string[];
  aliases?: string[];
  /** Flutter hash route of a sidebar module, e.g. `/time_sheet` (no page reload when navigating). */
  route?: string;
  /** Dashboard right-panel button text for filing modules that open an in-page screen (e.g. `PTO Filing`). */
  panelButton?: string;
  routeHints?: string[];
}

export interface CapturedWorkSchedError {
  source: 'http' | 'pageerror' | 'body';
  status?: number;
  url?: string;
  message: string;
}

const FATAL_BODY_PATTERNS = [
  /Fatal error:/i,
  /Parse error:/i,
  /SQLSTATE\[/i,
  /PDOException/i,
  /MySQL server has gone away/i,
  /Cannot GET \//i,
  /Application error: a client-side exception/i,
  /404\s*(Page\s*)?Not Found/i,
  /500\s*Internal Server Error/i,
];

const STATIC_OR_OPTIONAL_ASSET_RE =
  /(\.(png|jpe?g|gif|svg|ico|webp|css|woff2?|ttf|eot|map)(\?|$)|\/(logo|favicon|avatar|photo|banner|socket)(\?|$)|\/ess_settings\/get_additional_date_ranges|\/leave_filing\/leave_balance)/i;

const BENIGN_FLUTTER_PAGEERROR_RE =
  /^(Error|Cannot read properties of undefined \(reading 'webview'\)|Camera streaming not supported by the browser\.?)$/i;

/**
 * Monitors HTTP 5xx/fatal API errors and uncaught browser runtime exceptions
 * while navigating WorkSched modules.
 */
export class WorkSchedErrorMonitor {
  public readonly errors: CapturedWorkSchedError[] = [];
  private responseListener?: (res: Response) => Promise<void>;
  private pageErrorListener?: (err: Error) => void;

  constructor(private readonly page: Page) {}

  start(): void {
    this.responseListener = async (response: Response) => {
      const url = response.url();
      const status = response.status();

      if (status >= 500) {
        this.errors.push({
          source: 'http',
          status,
          url,
          message: `HTTP ${status} ${response.statusText()} (${url})`,
        });
        return;
      }

      if (status >= 400 && !STATIC_OR_OPTIONAL_ASSET_RE.test(url)) {
        const type = response.request().resourceType();
        if (type === 'document' || type === 'xhr' || type === 'fetch') {
          let bodySnippet = '';
          try {
            bodySnippet = (await response.text()).replace(/\s+/g, ' ').trim().slice(0, 180);
          } catch {
            // ignore unreadable bodies
          }
          this.errors.push({
            source: 'http',
            status,
            url,
            message: `HTTP ${status} ${response.statusText()} (${url})${bodySnippet ? ` -> ${bodySnippet}` : ''}`,
          });
        }
      }
    };

    this.pageErrorListener = (err: Error) => {
      const msg = (err.message || String(err)).trim();
      if (BENIGN_FLUTTER_PAGEERROR_RE.test(msg)) {
        console.warn(`[WS WARN] Ignored benign Flutter desktop pageerror: ${msg}`);
        return;
      }
      this.errors.push({
        source: 'pageerror',
        message: msg,
      });
    };

    this.page.on('response', this.responseListener);
    this.page.on('pageerror', this.pageErrorListener);
  }

  stop(): void {
    if (this.responseListener) this.page.off('response', this.responseListener);
    if (this.pageErrorListener) this.page.off('pageerror', this.pageErrorListener);
  }

  clear(): void {
    this.errors.length = 0;
  }

  assertNoErrors(contextLabel: string): void {
    if (this.errors.length > 0) {
      const summary = this.errors.map((e) => `[${e.source}] ${e.message}`).join(' ; ');
      throw new Error(`WorkSched error(s) during "${contextLabel}": ${summary}`);
    }
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * WorkSched runs on Flutter Web (CanvasKit). Waits for Flutter to mount
 * `flt-semantics-placeholder` and activates it so `<flt-semantics>` DOM nodes
 * are exposed for buttons, tabs, and sidebar menu items.
 */
export async function enableFlutterSemantics(page: Page, waitMs = 10_000): Promise<boolean> {
  if ((await page.locator('flt-semantics[role="button"]').count()) > 0) {
    return true;
  }

  const semOrPlaceholder = page.locator('flt-semantics-placeholder, flt-semantics[role="button"]').first();
  await semOrPlaceholder.waitFor({ state: 'attached', timeout: waitMs }).catch(() => {});

  const placeholder = page.locator('flt-semantics-placeholder').first();
  if ((await placeholder.count()) > 0) {
    await placeholder.dispatchEvent('click').catch(() => {});
    await page
      .locator('flt-semantics[role="button"], flt-semantics')
      .first()
      .waitFor({ state: 'attached', timeout: 8_000 })
      .catch(() => {});
    await page.waitForTimeout(450);
    return true;
  }
  return (await page.locator('flt-semantics').count()) > 0;
}

async function waitForWorkSchedLoadersToClear(page: Page, timeoutMs = 15_000): Promise<void> {
  const loaders = page.locator(
    '.loading-overlay:visible, .spinner:visible, .mat-progress-spinner:visible, .v-progress-circular:visible, .ant-spin-spinning:visible, [aria-busy="true"]:visible'
  );
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if ((await loaders.count()) === 0) break;
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(300);
}

async function isLoginFormVisible(page: Page): Promise<boolean> {
  if (/#\/login\b/i.test(page.url())) return true;
  const wsPass = page.locator('#ws-login-password');
  if ((await wsPass.count()) > 0) return true;
  const passwordInput = page.locator('input[type="password"]:visible').first();
  return (await passwordInput.count()) > 0 && (await passwordInput.isVisible());
}

/**
 * Resolves the active WorkSched credentials in priority order:
 *   1. Explicit override passed to `loginWorkSched()`
 *   2. Explicit `WORKSCHED_USERNAME` (+ `WORKSCHED_PASSWORD`) configured in `.env` / runtime env
 *   3. Newly provisioned HRIS employee (ONLY when `USE_PROVISIONED_WORKSCHED_USER=1`)
 *   4. Cached existing full-access employee (`playwright/.auth/<client>-worksched-existing.json`)
 *   5. Fallback to env defaults (triggers existing full-access employee discovery in `worksched.setup.ts`)
 */
export function resolveWorkSchedCredentials(
  override?: { username: string; password: string }
): WorkSchedCredentials {
  if (override?.username && override?.password) {
    return { username: override.username, password: override.password, source: 'override' };
  }

  const env = getEnvConfig(false, 'worksched');
  const explicitWsUser = (process.env.WORKSCHED_USERNAME || '').trim();
  if (explicitWsUser) {
    return {
      username: explicitWsUser,
      password: process.env.WORKSCHED_PASSWORD || env.workschedPassword,
      source: 'env',
    };
  }

  // Check if client .env explicitly configured a distinct WORKSCHED_USERNAME
  if (env.workschedUsername && env.workschedUsername !== env.username) {
    return {
      username: env.workschedUsername,
      password: env.workschedPassword,
      source: 'env',
    };
  }

  if (process.env.USE_PROVISIONED_WORKSCHED_USER === '1') {
    const provisioned = loadProvisionedWorkSchedCreds();
    if (provisioned) {
      return {
        username: provisioned.username,
        password: provisioned.password,
        source: 'provisioned',
      };
    }
  }

  const existingFullAccess = loadExistingWorkSchedCreds();
  if (existingFullAccess) {
    return {
      username: existingFullAccess.username,
      password: existingFullAccess.password,
      source: 'existing',
    };
  }

  return {
    username: env.workschedUsername,
    password: env.workschedPassword,
    source: 'fallback',
  };
}

/**
 * Logs in to WorkSched using `WORKSCHED_URL` and resolved credentials
 * (explicit `WORKSCHED_USERNAME`, provisioned HRIS employee + `passkey1234`, or fallback).
 * Supports both Flutter Web (`flt-semantics` + `#ws-login-*`) and standard HTML SPA login forms.
 */
export async function loginWorkSched(
  page: Page,
  credsOverride?: { username: string; password: string }
): Promise<WorkSchedCredentials> {
  const env = getEnvConfig(true, 'worksched');
  const creds = resolveWorkSchedCredentials(credsOverride);
  await page.goto(env.workschedUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(1_000);
  await enableFlutterSemantics(page);
  await waitForWorkSchedLoadersToClear(page, 10_000);

  if (!(await isLoginFormVisible(page))) {
    // Already authenticated via storageState or SSO
    return creds;
  }

  const userInput = page
    .locator(
      '#ws-login-username, input[name*="user" i]:visible, input[name*="email" i]:visible, input[name*="emp" i]:visible, input[id*="user" i]:visible, input[id*="email" i]:visible, input[type="email"]:visible, input[type="text"]:visible'
    )
    .first();
  const passInput = page.locator('#ws-login-password, input[type="password"]:visible').first();

  await expect(userInput, 'WorkSched username input should be attached').toBeAttached({ timeout: 15_000 });
  await expect(passInput, 'WorkSched password input should be attached').toBeAttached({ timeout: 15_000 });

  // Capture any immediate /login backend error so we fail fast with the server message
  let loginRejection: string | null = null;
  const loginResListener = async (res: Response) => {
    if (/\/login(\?|$)/i.test(res.url()) && res.status() >= 400) {
      const body = await res.text().catch(() => '');
      loginRejection = `HTTP ${res.status()} ${body.replace(/\s+/g, ' ').trim()}`;
    }
  };
  page.on('response', loginResListener);

  try {
    await userInput.fill(creds.username, { force: true });
    await passInput.fill(creds.password, { force: true });
    await page.waitForTimeout(250);

    // Ensure Flutter semantics are active right before locating the Log In button
    await enableFlutterSemantics(page, 6_000);

    const loginBtn = page
      .locator(
        'flt-semantics[role="button"], button[type="submit"]:visible, input[type="submit"]:visible, button:visible, [role="button"]:visible'
      )
      .filter({ hasText: /^\s*(log\s*in|sign\s*in|submit|enter)\s*$/i })
      .first();

    const hasLoginBtn = await loginBtn
      .waitFor({ state: 'attached', timeout: 8_000 })
      .then(() => true)
      .catch(() => false);

    if (hasLoginBtn) {
      await loginBtn.click();
    } else {
      await passInput.press('Enter');
    }

    const deadline = Date.now() + 25_000;
    while (Date.now() < deadline) {
      if (loginRejection) {
        throw new Error(
          `WorkSched login rejected for user "${creds.username}" (source: ${creds.source}): ${loginRejection}.`
        );
      }
      if (!(await isLoginFormVisible(page))) {
        break;
      }
      await page.waitForTimeout(400);
    }

    if (await isLoginFormVisible(page)) {
      throw new Error(
        `WorkSched login did not complete within 25s for user "${creds.username}" (still on ${page.url()}).`
      );
    }
  } finally {
    page.off('response', loginResListener);
  }

  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  await enableFlutterSemantics(page);
  await waitForWorkSchedLoadersToClear(page, 15_000);
  return creds;
}

/**
 * Returns true when the Flutter app is already past the login screen (a real session is open).
 * Used so tests NEVER reload / re-login between modules in the same continuous browser tab.
 */
export async function isWorkSchedSessionActive(page: Page): Promise<boolean> {
  const env = getEnvConfig(false, 'worksched');
  if (!env.workschedUrl || !page.url().startsWith(env.workschedUrl)) return false;
  if (/#\/login\b/i.test(page.url())) return false;
  return (await page.locator('flt-glass-pane, flutter-view').count()) > 0;
}

/**
 * Ensures the browser is authenticated on WorkSched.
 *  - If the continuous tab is already logged in -> do NOTHING (no reload, no logout).
 *  - Otherwise open WorkSched once and log in if the login form shows up.
 */
export async function ensureWorkSchedAuthenticated(page: Page): Promise<void> {
  if (await isWorkSchedSessionActive(page)) {
    await enableFlutterSemantics(page, 3_000);
    return;
  }

  const env = getEnvConfig(true, 'worksched');
  await page.goto(env.workschedUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.waitForTimeout(800);
  await enableFlutterSemantics(page);
  await waitForWorkSchedLoadersToClear(page, 10_000);

  if (await isLoginFormVisible(page)) {
    await loginWorkSched(page);
  }
}

/**
 * In-app SPA navigation WITHOUT reloading the page (keeps the Flutter session alive):
 * changing `location.hash` triggers Flutter's own router, exactly like clicking the sidebar.
 */
async function gotoWorkSchedRoute(page: Page, route: string): Promise<void> {
  const hash = route.startsWith('#') ? route : `#/${route.replace(/^\/+/, '')}`;
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
  await page
    .waitForFunction((h) => window.location.hash === h, hash, { timeout: 10_000 })
    .catch(() => {});
  await page.waitForTimeout(700);
  await enableFlutterSemantics(page, 3_000);
  await waitForWorkSchedLoadersToClear(page, 12_000);
}

export type WorkSchedNavResult = { method: 'route' | 'panel' | 'landing'; matched: string };

/**
 * Navigates to a WorkSched module inside the already-open Flutter tab:
 *   - `route`        : sidebar modules (Time Sheet, Leave Ledger, Reports, ...) via hash route
 *   - `panelButton`  : dashboard right-panel filing modules (PTO Filing, Leaves, ...) that open an
 *                      in-page screen with a "Back" button; we open it and verify its header
 */
export async function navigateToWorkSchedModule(
  page: Page,
  target: WorkSchedModuleTarget
): Promise<WorkSchedNavResult> {
  await enableFlutterSemantics(page, 5_000);

  if (target.panelButton) {
    await gotoWorkSchedRoute(page, '/dashboard');
    const btn = page
      .locator('flt-semantics[role="button"]')
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(target.panelButton)}\\s*$`, 'i') })
      .first();
    await expect(
      btn,
      `WorkSched dashboard button "${target.panelButton}" should be visible (user needs access to this module)`
    ).toBeAttached({ timeout: 15_000 });
    await btn.click();

    const backBtn = page.getByRole('button', { name: /^\s*Back\s*$/i }).first();
    const heading = page
      .getByRole('heading', { name: new RegExp(escapeRegExp(target.panelButton), 'i') })
      .first();
    await expect(backBtn, `"${target.panelButton}" screen should open with a Back button`).toBeAttached({
      timeout: 15_000,
    });
    await expect(heading, `"${target.panelButton}" heading should be visible`).toBeAttached({
      timeout: 10_000,
    });
    await waitForWorkSchedLoadersToClear(page, 12_000);
    return { method: 'panel', matched: target.panelButton };
  }

  const route = target.route || target.routeHints?.[0];
  if (!route) {
    throw new Error(`WorkSched module "${target.name}" has no route or panelButton configured.`);
  }

  await gotoWorkSchedRoute(page, route);
  if (target.key === 'dashboard') {
    return { method: 'landing', matched: page.url() };
  }
  return { method: 'route', matched: page.url() };
}

/** Leaves a dashboard panel screen (clicks "Back") so the next module starts from a clean state. */
async function leaveWorkSchedPanel(page: Page, target: WorkSchedModuleTarget): Promise<void> {
  if (!target.panelButton) return;
  const back = page
    .locator('flt-semantics[role="button"]')
    .filter({ hasText: /^\s*Back\s*$/i })
    .first();
  if ((await back.count()) > 0) {
    await back.click().catch(() => {});
    await page.waitForTimeout(500);
  }
}

/**
 * Verifies the current WorkSched screen rendered: still logged in, correct route/panel,
 * no fatal error text and no 5xx / uncaught JS errors.
 */
export async function verifyWorkSchedPageLoaded(
  page: Page,
  target: WorkSchedModuleTarget,
  monitor: WorkSchedErrorMonitor
): Promise<void> {
  await expect(page.locator('body')).toBeVisible({ timeout: 15_000 });

  const stillOnLogin = await isLoginFormVisible(page);
  expect(stillOnLogin, `Redirected back to login while opening WorkSched "${target.name}"`).toBe(false);

  if (!target.panelButton && target.route) {
    const expected = target.route.replace(/^#?\/?/, '');
    expect(
      page.url().toLowerCase(),
      `WorkSched "${target.name}" should be on route /${expected}`
    ).toContain(`#/${expected}`.toLowerCase());
  }

  const bodyText = (await page.locator('flt-semantics').allInnerTexts().catch(() => [])).join(' ');
  const hasCanvasShell = (await page.locator('flt-glass-pane, flutter-view, canvas').count()) > 0;
  expect(hasCanvasShell, `WorkSched page "${target.name}" rendered empty/blank screen at ${page.url()}`).toBe(true);

  for (const pattern of FATAL_BODY_PATTERNS) {
    expect(
      pattern.test(bodyText),
      `WorkSched page "${target.name}" displayed fatal error matching ${pattern}: "${bodyText.slice(0, 240)}"`
    ).toBe(false);
  }

  monitor.assertNoErrors(`WorkSched > ${target.name}`);
}

/**
 * Smoke runner for an individual WorkSched spec (`tests/WorkSched/WS-*.spec.ts`).
 * Runs inside the continuous shared tab (see `tests/fixtures/continuous.fixture.ts`):
 * no new browser, no re-login, no page reload between modules.
 */
export async function runWorkSchedModuleSmoke(
  page: Page,
  target: WorkSchedModuleTarget
): Promise<void> {
  const start = Date.now();
  const monitor = new WorkSchedErrorMonitor(page);
  monitor.start();

  try {
    await ensureWorkSchedAuthenticated(page);
    monitor.clear();

    const nav = await navigateToWorkSchedModule(page, target);
    await verifyWorkSchedPageLoaded(page, target, monitor);

    const runActions = process.env.WS_ACTIONS !== '0';
    let actionNote = '';
    if (runActions) {
      const summary = await runWorkSchedDynamicActions(page, target, monitor);
      if (summary.notes.length > 0) {
        actionNote = ` | ${summary.notes.join(' ; ')}`;
      }
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(
      `[WS PASS] WorkSched > ${target.name} (${elapsed}s via ${nav.method}: ${nav.matched})${actionNote}`
    );
  } finally {
    await leaveWorkSchedPanel(page, target).catch(() => {});
    monitor.stop();
  }
}
