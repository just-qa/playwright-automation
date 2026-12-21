import { Locator, Page, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DesktopPage, MainModuleKey } from '../../pages/DesktopPage';
import { AutoCrudEngine, SubModuleReport } from '../../pages/AutoCrudEngine';
import { getEnvConfig } from '../../utils/env';
import {
  ServerErrorMonitor,
  dismissExtMessageBoxIfVisible,
  waitForExtMasksToClear,
} from '../../utils/extjsHelpers';
import { PlanAction, getPlanScreen } from '../../utils/modules';
import { resetEssPasswordInPasswordManager } from '../../utils/worksched-provisioner';

export interface ModuleSmokeTarget {
  id: number;
  windowKey: MainModuleKey;
  windowTitle: string;
  moduleName: string;
  navPath: string[];
  fullPath: string;
  action: PlanAction;
  reason?: string;
  originallyInactive?: boolean;
}

export interface CrudDecision {
  run: boolean;
  tag: string;
  why: string;
}

export interface CrudRunOptions {
  crudScope?: string;
  allowAllCrud?: boolean;
}

export function resolveCrudOptions(): Required<CrudRunOptions> {
  const crudScope = (process.env.CRUD_SCOPE || '').trim().toLowerCase();
  return {
    crudScope,
    allowAllCrud: crudScope === 'all',
  };
}

/**
 * Shared DB-plan + safety-list CRUD decision logic used by both individual
 * `tests/SmokeTesting/` specs and the continuous regression runner.
 */
export function decideModuleCrud(
  windowTitle: string,
  navPath: string[],
  engine: AutoCrudEngine,
  options: CrudRunOptions = resolveCrudOptions()
): CrudDecision {
  const crudScope = (options.crudScope ?? '').toLowerCase();
  const allowAllCrud = options.allowAllCrud ?? crudScope === 'all';
  const plan = getPlanScreen(windowTitle, navPath);

  if (!plan) {
    return {
      run: engine.shouldRunCrud(navPath, allowAllCrud),
      tag: 'UNPLANNED',
      why: 'not in DB plan - default rules',
    };
  }

  const guard = engine.shouldRunCrud(navPath, allowAllCrud);
  if (plan.action === 'MASTER' && plan.capabilities.create) {
    return {
      run: guard,
      tag: 'MASTER',
      why: guard ? plan.reason : 'sensitive module - skipped by safety list',
    };
  }

  if (
    plan.action === 'TRANSACTION' &&
    plan.capabilities.create &&
    (allowAllCrud || crudScope === 'transactions')
  ) {
    return {
      run: guard,
      tag: 'TRANSACTION',
      why: guard ? plan.reason : 'sensitive module - skipped by safety list',
    };
  }

  return {
    run: false,
    tag: plan.action,
    why: plan.reason,
  };
}

async function engineSafeClearDialogs(page: Page): Promise<void> {
  await dismissExtMessageBoxIfVisible(page, 'OK', 400).catch(() => {});
  await waitForExtMasksToClear(page, 5_000).catch(() => {});
}

/**
 * Loads the authenticated ExtJS Desktop using saved `storageState`, falling back
 * to a fresh login automatically if the PHP session expired or wasn't initialized.
 */
export async function ensureAuthenticatedDesktop(page: Page): Promise<DesktopPage> {
  const desktopPage = new DesktopPage(page);

  // CONTINUOUS SESSION: if the ExtJS desktop is already open and logged in, reuse it as-is.
  // (No page.goto / reload / re-login between modules.)
  const desktopShell = page.locator(
    '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management'
  );
  if (
    page.url().includes('/erp') &&
    (await desktopShell.first().isVisible().catch(() => false)) &&
    !(await page.locator('.erp_login:visible').isVisible().catch(() => false))
  ) {
    await engineSafeClearDialogs(page);
    return desktopPage;
  }

  await page.goto('/erp/', { waitUntil: 'domcontentloaded' });

  const marker = page.locator(
    '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management, .erp_login'
  );
  await expect(marker.first()).toBeVisible({ timeout: 30_000 });

  if (await page.locator('.erp_login:visible').isVisible()) {
    const env = getEnvConfig(true);
    const loginPage = new LoginPage(page);
    await loginPage.login(env.username, env.password, env.companyName);
  }

  await dismissExtMessageBoxIfVisible(page, 'OK', 2_000);
  await waitForExtMasksToClear(page, 20_000).catch(() => {});

  return desktopPage;
}

/**
 * Ensures the module's left navigation tree is expanded and its async ExtJS
 * store has finished populating visible nodes before clicking a target leaf.
 */
export async function waitForNavTreeReady(
  moduleWindow: Locator,
  moduleKey: MainModuleKey,
  engine: AutoCrudEngine
): Promise<void> {
  const navTree = await engine.ensureNavExpanded(moduleWindow, moduleKey);
  await navTree
    .locator('.x-tree-node-text')
    .first()
    .waitFor({ state: 'visible', timeout: 15_000 })
    .catch(() => {});
  await waitForExtMasksToClear(moduleWindow.page(), 10_000).catch(() => {});
}

export interface RunLeafParams {
  moduleWindow: Locator;
  windowKey: MainModuleKey;
  windowTitle: string;
  leafText: string;
  navPath: string[];
  engine: AutoCrudEngine;
  monitor: ServerErrorMonitor;
  crudOptions?: CrudRunOptions;
}

/**
 * Executes load verification + optional Auto-CRUD for a single leaf screen
 * inside an already-open desktop module window.
 */
export async function runModuleLeafInWindow(
  params: RunLeafParams
): Promise<{
  report: SubModuleReport;
  decision: CrudDecision;
  createdToken?: string;
  createdCode?: string;
}> {
  const {
    moduleWindow,
    windowKey,
    windowTitle,
    leafText,
    navPath,
    engine,
    monitor,
    crudOptions,
  } = params;

  const fullPath = navPath.join(' > ');
  const start = Date.now();
  monitor.clear();

  let loadStatus: 'PASS' | 'FAIL' = 'PASS';
  let crudStatus: 'PASS' | 'FAIL' | 'SKIPPED' = 'SKIPPED';
  let notes = 'Loaded cleanly';
  let createdToken: string | undefined;
  let createdCode: string | undefined;
  const decision = decideModuleCrud(windowTitle, navPath, engine, crudOptions);

  try {
    const clicked = await engine.clickTreeLeaf(moduleWindow, windowKey, leafText, navPath);
    if (!clicked) {
      loadStatus = 'FAIL';
      notes =
        'Tree node not found/clickable in navigation panel (verify module is active in DB and user has View access)';
    } else {
      const extErr = await engine.captureAndCloseAnyErrorDialog();
      if (extErr) {
        loadStatus = 'FAIL';
        notes = `App Error: ${extErr}`;
      } else if (monitor.errors.length > 0) {
        loadStatus = 'FAIL';
        notes = `Server Error: ${monitor.errors.map((e) => `[${e.status}] ${e.snippet}`).join(' ; ')}`;
      } else if (decision.run) {
        const crudRes = await engine.runAutoCrudOnCurrentTab(moduleWindow, leafText);
        crudStatus = crudRes.status;
        createdToken = crudRes.createdToken;
        createdCode = crudRes.createdCode;
        if (monitor.errors.length > 0) {
          crudStatus = 'FAIL';
          notes = `[${decision.tag}] Server Error during CRUD: ${monitor.errors
            .map((e) => `[${e.status}] ${e.snippet}`)
            .join(' ; ')}`;
        } else {
          notes = `[${decision.tag}] ${crudRes.note}`;
        }
      } else {
        notes = `Loaded cleanly [${decision.tag}] ${decision.why}`;
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (loadStatus === 'PASS' && crudStatus === 'SKIPPED') crudStatus = 'FAIL';
    notes = `Exception: ${msg.slice(0, 240)}`;
    await engine.captureAndCloseAnyErrorDialog().catch(() => {});
    await engine.clearStrayDialogs().catch(() => {});
  }

  await engine.closeClosableCenterTabs(moduleWindow).catch(() => {});

  const durationMs = Date.now() - start;
  return {
    decision,
    createdToken,
    createdCode,
    report: {
      mainModule: windowTitle,
      navPath,
      label: fullPath,
      loadStatus,
      crudStatus,
      notes,
      durationMs,
    },
  };
}

/**
 * End-to-end runner for an individual generated module spec inside `tests/SmokeTesting/`.
 * Opens the desktop window, navigates to the screen, checks PHP/SQL/ExtJS errors,
 * runs Auto-CRUD when eligible, closes cleanly, and asserts pass/fail for the test runner.
 */
export async function runStandaloneModuleSmoke(
  page: Page,
  target: ModuleSmokeTarget
): Promise<SubModuleReport> {
  const monitor = new ServerErrorMonitor(page);
  monitor.start();
  const engine = new AutoCrudEngine(page);
  let moduleWindow: Locator | null = null;

  try {
    const desktopPage = await ensureAuthenticatedDesktop(page);
    monitor.clear();

    try {
      moduleWindow = await desktopPage.openMainModule(target.windowKey);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      await engine.captureAndCloseAnyErrorDialog().catch(() => {});
      await engine.clearStrayDialogs().catch(() => {});
      throw new Error(
        `Could not open desktop window "${target.windowTitle}" (${target.windowKey}) for "${target.fullPath}": ${msg}`
      );
    }

    await waitForNavTreeReady(moduleWindow, target.windowKey, engine);

    const { report, createdToken, createdCode } = await runModuleLeafInWindow({
      moduleWindow,
      windowKey: target.windowKey,
      windowTitle: target.windowTitle,
      leafText: target.moduleName,
      navPath: target.navPath,
      engine,
      monitor,
    });

    // Post-hook for HRM > Master Files > Employees:
    // Automatically open Administration > Security > Password Manager, click Reset ESS Password,
    // capture the created employee's Username, and save `<username> / passkey1234` for WorkSched!
    if (
      target.windowKey === 'human_resource_management' &&
      target.moduleName.trim().toLowerCase() === 'employees' &&
      report.loadStatus === 'PASS' &&
      report.crudStatus === 'PASS' &&
      (createdCode || createdToken)
    ) {
      await engine.closeModuleWindow(moduleWindow).catch(() => {});
      moduleWindow = null;

      const searchTerms = [createdCode, createdToken].filter((v): v is string => Boolean(v));
      const creds = await resetEssPasswordInPasswordManager(page, searchTerms);
      report.notes += ` | ESS Password Reset OK (WorkSched user: "${creds.username}", default pass: "${creds.password}")`;
    }

    const badge =
      report.loadStatus === 'FAIL'
        ? '[LOAD FAIL]'
        : report.crudStatus === 'PASS'
          ? '[CRUD PASS]'
          : report.crudStatus === 'FAIL'
            ? '[CRUD FAIL]'
            : '[LOAD OK]  ';

    console.log(
      `${badge} ${target.fullPath} (${(report.durationMs / 1000).toFixed(1)}s) -> ${report.notes}`
    );

    expect(
      report.loadStatus,
      `Failed to load "${target.fullPath}": ${report.notes}`
    ).toBe('PASS');

    expect(
      report.crudStatus,
      `Auto-CRUD failed for "${target.fullPath}": ${report.notes}`
    ).not.toBe('FAIL');

    return report;
  } finally {
    // Leave the shared browser tab clean (desktop only) for the NEXT module - never log out / reload.
    await engine.clearStrayDialogs().catch(() => {});
    if (moduleWindow) {
      await engine.closeModuleWindow(moduleWindow).catch(() => {});
    }
    await engine.clearStrayDialogs().catch(() => {});
    monitor.stop();
  }
}
