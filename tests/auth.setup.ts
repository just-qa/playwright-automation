import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { AUTH_FILE } from '../playwright.config';
import { LoginPage } from '../pages/LoginPage';
import { getEnvConfig } from '../utils/env';
import { ServerErrorMonitor } from '../utils/extjsHelpers';

setup('authenticate and save storage state for HRIS', async ({ page }) => {
  const env = getEnvConfig(true, 'hris');
  const monitor = new ServerErrorMonitor(page);
  monitor.start();

  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(env.username, env.password, env.companyName);

  // Confirm Desktop booted (`#startAdvance` in Dashboard UI, `#MSDesktop` / shortcuts in Classic/Topaz UI)
  const desktopShell = page.locator(
    '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management'
  );
  await expect(desktopShell.first()).toBeVisible({ timeout: 25_000 });

  monitor.assertNoServerErrors(`Global HRIS authentication setup (${env.clientCode})`);
  monitor.stop();

  // Persist cookies (sessid) + localStorage (x-token) for all HRIS module tests
  await page.context().storageState({ path: AUTH_FILE });
});
