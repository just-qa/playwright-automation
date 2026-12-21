import { test as setup } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { WORKSCHED_AUTH_FILE } from '../playwright.config';
import { getEnvConfig } from '../utils/env';
import {
  WorkSchedErrorMonitor,
  loginWorkSched,
  resolveWorkSchedCredentials,
} from '../utils/worksched-helper';
import {
  DEFAULT_ESS_PASSWORD,
  createEmployeeAndProvisionWorkSched,
  findExistingFullAccessWorkSchedEmployee,
  resetEssPasswordInPasswordManager,
  saveExistingWorkSchedCreds,
} from '../utils/worksched-provisioner';

setup('authenticate and save storage state for WorkSched', async ({ page }) => {
  setup.setTimeout(180_000);

  const env = getEnvConfig(true, 'worksched');
  fs.mkdirSync(path.dirname(WORKSCHED_AUTH_FILE), { recursive: true });

  const useNewEmployee =
    process.env.PROVISION_NEW_WORKSCHED_USER === '1' ||
    process.env.USE_PROVISIONED_WORKSCHED_USER === '1';

  let creds = resolveWorkSchedCredentials();

  // Mode A: Explicit request to provision/use a newly created HRIS employee
  if (useNewEmployee && (process.env.PROVISION_NEW_WORKSCHED_USER === '1' || creds.source === 'fallback')) {
    console.log(
      '[worksched-setup] Provisioning new HRIS employee -> Password Manager -> Reset ESS Password (default: passkey1234)...'
    );
    const provisioned = await createEmployeeAndProvisionWorkSched(page);
    creds = { username: provisioned.username, password: provisioned.password, source: 'provisioned' };
  }

  // Mode B (Default for standalone WorkSched runs):
  // Pick an existing active employee with full/maximum ESS module access from the client DB.
  if (!useNewEmployee && creds.source === 'fallback') {
    const best = await findExistingFullAccessWorkSchedEmployee().catch(() => null);
    if (best) {
      console.log(
        `[worksched-setup] Selected existing full-access WorkSched employee from DB: "${best.username}" (${best.fullName}, ${best.userType}, ESS modules: ${best.essModCount}/${best.totalEssModules})`
      );
      creds = { username: best.username, password: DEFAULT_ESS_PASSWORD, source: 'existing' };
    } else {
      console.log(
        '[worksched-setup] No existing active employee found in DB — provisioning one via HRIS...'
      );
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
        // Existing full-access employee hasn't had their ESS password reset to `passkey1234` yet ->
        // reset via HRIS Administration > Security > Password Manager -> Reset ESS Password!
        console.log(
          `[worksched-setup] Existing employee "${creds.username}" password is not yet "${DEFAULT_ESS_PASSWORD}". Resetting ESS password via HRIS Password Manager...`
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
          `[worksched-setup] Cached WorkSched employee "${creds.username}" was rejected (${errMsg}). Re-provisioning fresh employee via HRIS...`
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

    monitor.assertNoErrors(`Global WorkSched authentication setup (${env.clientCode}, user: ${creds.username})`);
    console.log(`[worksched-setup] Authenticated WorkSched as "${creds.username}" (source: ${creds.source})`);
  } finally {
    monitor.stop();
  }

  await page.context().storageState({ path: WORKSCHED_AUTH_FILE });
});
