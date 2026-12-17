import { test as base, expect } from '@playwright/test';
import { DesktopPage } from '../pages/DesktopPage';
import { LoginPage } from '../pages/LoginPage';
import { ServerErrorMonitor } from '../utils/extjsHelpers';

export interface AppFixtures {
  loginPage: LoginPage;
  desktopPage: DesktopPage;
  serverMonitor: ServerErrorMonitor;
}

export const test = base.extend<AppFixtures>({
  serverMonitor: async ({ page }, use) => {
    const monitor = new ServerErrorMonitor(page);
    monitor.start();
    await use(monitor);
    monitor.stop();
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  desktopPage: async ({ page, serverMonitor }, use) => {
    const desktop = new DesktopPage(page);
    await desktop.gotoAuthenticatedDesktop();
    serverMonitor.assertNoServerErrors('Loading authenticated desktop');
    await use(desktop);
  },
});

export { expect };
