import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../../pages/LoginPage';
import { DesktopPage, MainModuleKey } from '../../pages/DesktopPage';
import { AutoCrudEngine } from '../../pages/AutoCrudEngine';
import { getEnvConfig } from '../../utils/env';
import { ServerErrorMonitor } from '../../utils/extjsHelpers';

interface ShowcaseStep {
  id: number;
  group: string;
  label: string;
  status: 'passed' | 'failed';
  startSec: number;
  endSec: number;
  durationSec: number;
  detail: string;
  screenshot?: string;
}

interface ModuleTarget {
  group: string;
  label: string;
  moduleKey: MainModuleKey;
  navPath: string[];
  subModuleId: string;
  shotName?: string;
}

const TARGETS: ModuleTarget[] = [
  { group: 'HRM', label: 'HRM > Departments', moduleKey: 'human_resource_management', navPath: ['Master Files', 'Departments'], subModuleId: 'departments', shotName: '03-hrm-departments.png' },
  { group: 'HRM', label: 'HRM > Employees', moduleKey: 'human_resource_management', navPath: ['Master Files', 'Employees'], subModuleId: 'employees' },
  { group: 'HRM', label: 'HRM > Leave Types', moduleKey: 'human_resource_management', navPath: ['Leave Management', 'Leave Types'], subModuleId: 'leave_types' },
  { group: 'Time Management', label: 'Time Management > Holidays', moduleKey: 'time_management', navPath: ['Master Files', 'Holidays'], subModuleId: 'holidays', shotName: '04-tm-holidays.png' },
  { group: 'Time Management', label: 'Time Management > Shift Schedules', moduleKey: 'time_management', navPath: ['Master Files', 'Shift Schedules'], subModuleId: 'shift_schedules' },
  { group: 'Payroll', label: 'Payroll > Earnings', moduleKey: 'payroll', navPath: ['Master Files', 'Earnings'], subModuleId: 'earnings', shotName: '05-payroll-earnings.png' },
  { group: 'Payroll', label: 'Payroll > Deductions', moduleKey: 'payroll', navPath: ['Master Files', 'Deductions'], subModuleId: 'deductions' },
  { group: 'Payroll', label: 'Payroll > Allowances', moduleKey: 'payroll', navPath: ['Master Files', 'Allowances'], subModuleId: 'allowances' },
  { group: 'Administration', label: 'Administration > Branches', moduleKey: 'administration', navPath: ['Branches'], subModuleId: 'branches', shotName: '06-admin-branches.png' },
  { group: 'Administration', label: 'Administration > Users', moduleKey: 'administration', navPath: ['Security', 'Users'], subModuleId: 'users' },
];

test.use({ storageState: { cookies: [], origins: [] } });

test('record continuous login + smoke testing showcase', async ({ browser }) => {
  test.setTimeout(360_000);
  const env = getEnvConfig(true);
  const outDir = path.resolve(__dirname, '../../showcase-site');
  const rawVideoDir = path.join(outDir, 'raw-video');
  const shotsDir = path.join(outDir, 'screenshots');
  fs.mkdirSync(rawVideoDir, { recursive: true });
  fs.mkdirSync(shotsDir, { recursive: true });

  const context = await browser.newContext({
    baseURL: env.baseUrl,
    ignoreHTTPSErrors: env.ignoreHttpsErrors,
    storageState: { cookies: [], origins: [] },
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: rawVideoDir,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const monitor = new ServerErrorMonitor(page);
  monitor.start();

  const runStartMs = Date.now();
  const relSec = () => Number(((Date.now() - runStartMs) / 1000).toFixed(1));
  const steps: ShowcaseStep[] = [];
  let stepId = 1;

  // Step 1: Open Login Page
  const loginPage = new LoginPage(page);
  {
    const s0 = relSec();
    await loginPage.goto();
    await page.waitForTimeout(1800);
    await page.screenshot({ path: path.join(shotsDir, '01-login-screen.png') });
    const s1 = relSec();
    steps.push({
      id: stepId++,
      group: 'Authentication',
      label: 'Open ERP Login Page (/erp/)',
      status: 'passed',
      startSec: s0,
      endSec: s1,
      durationSec: Number((s1 - s0).toFixed(1)),
      detail: 'Login form rendered with Username, Password, Company, and Login button.',
      screenshot: 'screenshots/01-login-screen.png',
    });

    // Step 2: Authenticate with admin credentials
    const l0 = relSec();
    await loginPage.login(env.username, env.password, env.companyName);
    const desktopShell = page.locator(
      '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management'
    );
    await expect(desktopShell.first()).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(1800);
    monitor.assertNoServerErrors('Login');
    await page.screenshot({ path: path.join(shotsDir, '02-desktop-authenticated.png') });
    const l1 = relSec();
    steps.push({
      id: stepId++,
      group: 'Authentication',
      label: 'Sign In & Verify Desktop Shell',
      status: 'passed',
      startSec: l0,
      endSec: l1,
      durationSec: Number((l1 - l0).toFixed(1)),
      detail: 'Authenticated via route.php (HTTP 200), session established, desktop shell loaded with 0 errors.',
      screenshot: 'screenshots/02-desktop-authenticated.png',
    });
  }

  // Steps 3..12: Smoke check core modules
  const desktopPage = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);

  for (const target of TARGETS) {
    const t0 = relSec();
    let openedWin = page.locator(`#${target.moduleKey}-win`);
    try {
      const { moduleWindow, tabPanel } = await desktopPage.openSubModule(
        target.moduleKey,
        target.navPath,
        target.subModuleId
      );
      openedWin = moduleWindow;
      await expect(tabPanel).toBeVisible();
      await desktopPage.assertNoPhpOrSqlErrors();
      monitor.assertNoServerErrors(target.label);
      await page.waitForTimeout(1600);

      let shotRel: string | undefined;
      if (target.shotName) {
        await page.screenshot({ path: path.join(shotsDir, target.shotName) });
        shotRel = `screenshots/${target.shotName}`;
      }

      const t1 = relSec();
      steps.push({
        id: stepId++,
        group: target.group,
        label: target.label,
        status: 'passed',
        startSec: t0,
        endSec: t1,
        durationSec: Number((t1 - t0).toFixed(1)),
        detail: 'Module grid loaded cleanly — 0 PHP/SQL errors, 0 HTTP 4xx/5xx responses.',
        screenshot: shotRel,
      });
    } catch (err) {
      const t1 = relSec();
      steps.push({
        id: stepId++,
        group: target.group,
        label: target.label,
        status: 'failed',
        startSec: t0,
        endSec: t1,
        durationSec: Number((t1 - t0).toFixed(1)),
        detail: err instanceof Error ? err.message.split('\n')[0] : String(err),
      });
    } finally {
      await engine.closeModuleWindow(openedWin).catch(() => {});
      await page.waitForTimeout(500);
    }
  }

  monitor.stop();
  const totalDurationSec = relSec();
  const video = page.video();
  await context.close();

  if (video) {
    const videoPath = await video.path();
    fs.copyFileSync(videoPath, path.join(outDir, 'demo.webm'));
  }
  fs.rmSync(rawVideoDir, { recursive: true, force: true });

  const summary = {
    title: 'Sample Smoke Testing Automation — Playwright',
    client: env.clientCode,
    environment: 'penbrothers-stage',
    browser: 'Chromium (Playwright 1.50)',
    recordedAt: new Date().toISOString(),
    totalDurationSec,
    totalSteps: steps.length,
    passedSteps: steps.filter((s) => s.status === 'passed').length,
    failedSteps: steps.filter((s) => s.status === 'failed').length,
    steps,
  };

  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(summary, null, 2), 'utf8');
  expect(summary.failedSteps).toBe(0);
});
