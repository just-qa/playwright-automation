import { test, expect } from '@playwright/test';
import { getEnvConfig } from '../../utils/env';
import {
  WorkSchedErrorMonitor,
  loginWorkSched,
  verifyWorkSchedPageLoaded,
} from '../../utils/worksched-helper';
import {
  DEFAULT_ESS_PASSWORD,
  createEmployeeAndProvisionWorkSched,
} from '../../utils/worksched-provisioner';

test.describe('E2E - HRIS Employee Creation -> Password Manager Reset ESS -> WorkSched Login', () => {
  test('creates an employee in HRIS, resets ESS password in Password Manager, and logs into WorkSched with passkey1234', async ({
    page,
    browser,
  }) => {
    test.setTimeout(180_000);

    // Ensure both HRIS and WorkSched URLs are configured for the active client
    const wsEnv = getEnvConfig(true, 'worksched');

    // Step 1 & 2: Create Employee in HRIS -> Administration > Security > Password Manager -> Reset ESS Password
    const provisioned = await createEmployeeAndProvisionWorkSched(page);

    expect(provisioned.username, 'Username should be captured from Password Manager').toBeTruthy();
    expect(provisioned.password).toBe(DEFAULT_ESS_PASSWORD);

    // Step 3: Open a clean browser context on WorkSched and log in with <Captured Username> + passkey1234
    const wsContext = await browser.newContext({
      ignoreHTTPSErrors: wsEnv.ignoreHttpsErrors,
      viewport: { width: 1440, height: 900 },
    });
    const wsPage = await wsContext.newPage();
    const monitor = new WorkSchedErrorMonitor(wsPage);
    monitor.start();

    try {
      await loginWorkSched(wsPage, {
        username: provisioned.username,
        password: provisioned.password,
      });

      await verifyWorkSchedPageLoaded(
        wsPage,
        { key: 'dashboard', name: 'Dashboard', menuPath: ['Dashboard'] },
        monitor
      );

      expect(wsPage.url(), 'WorkSched should leave /#/login after authenticating').not.toMatch(/#\/login\b/i);
      console.log(
        `[E2E PASS] HRIS Employee "${provisioned.fullName}" -> Password Manager Reset ESS ("${provisioned.username}") -> WorkSched Login OK (${wsPage.url()})`
      );
    } finally {
      monitor.stop();
      await wsContext.close();
    }
  });
});
