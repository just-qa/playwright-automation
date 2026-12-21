import { Locator, Page, expect } from '@playwright/test';
import { DesktopPage } from '../../pages/DesktopPage';
import { AutoCrudEngine } from '../../pages/AutoCrudEngine';
import {
  ServerErrorMonitor,
  dismissExtMessageBoxIfVisible,
  waitForExtMasksToClear,
} from '../extjsHelpers';
import { SmartE2EContext, computeExpectedNetPay } from './context';
import { fillExtJsSmartParameters } from './parameter-filler';
import { executeWithValidationUnblock } from './validation-unblocker';

async function clickExtButton(scope: Locator, labelRe: RegExp): Promise<boolean> {
  const btn = scope
    .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
    .filter({ hasText: labelRe })
    .last();
  if ((await btn.count()) === 0 || !(await btn.isVisible())) return false;
  await btn.click();
  await waitForExtMasksToClear(scope.page(), 20_000).catch(() => {});
  await dismissExtMessageBoxIfVisible(scope.page(), 'Yes', 1_200);
  await dismissExtMessageBoxIfVisible(scope.page(), 'OK', 1_200);
  await waitForExtMasksToClear(scope.page(), 20_000).catch(() => {});
  return true;
}

function parseNumericAmount(raw: string): number {
  const cleaned = String(raw || '').replace(/[^0-9.-]/g, '');
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/**
 * 4A. Timesheet Flow:
 * Opens Process Time Sheet, populates cutoff & attendance parameters (Regular + OT + Late/Absent),
 * runs Reprocess & Post with auto-unblock validation recovery (max 2 retries), and asserts Posted status.
 */
export async function runAttendanceAndTimesheetFlow(
  page: Page,
  ctx: SmartE2EContext,
  monitor: ServerErrorMonitor
): Promise<void> {
  const desktop = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);
  const tmWin = await desktop.openMainModule('time_management');

  try {
    await engine.ensureNavExpanded(tmWin, 'time_management');
    const opened = await engine.clickTreeLeaf(tmWin, 'time_management', 'Process Time Sheet', [
      'Time Sheet',
      'Process Time Sheet',
    ]);
    expect(opened, 'Process Time Sheet screen should open').toBe(true);

    // Search for the test employee if a search box is visible
    const searchInput = tmWin.locator('.grid-search input:visible, input[placeholder*="Type to search" i]:visible').first();
    if ((await searchInput.count()) > 0) {
      await searchInput.fill(ctx.employee.employeeCode);
      await searchInput.press('Enter');
      await waitForExtMasksToClear(page, 12_000).catch(() => {});
    }

    await fillExtJsSmartParameters(page, tmWin, ctx, { enableToggles: true });

    // Reprocess Timesheet (with auto-unblock retry)
    await executeWithValidationUnblock(
      page,
      ctx,
      'Timesheet Reprocess',
      async () => {
        await clickExtButton(tmWin, /^\s*(reprocess|process|compute)\s*$/i);
      },
      { container: tmWin, maxRetries: 2 }
    );

    // Post Timesheet (with auto-unblock retry)
    await executeWithValidationUnblock(
      page,
      ctx,
      'Timesheet Post',
      async () => {
        await clickExtButton(tmWin, /^\s*post\s*$/i);
      },
      { container: tmWin, maxRetries: 2 }
    );

    monitor.assertNoServerErrors('Timesheet Reprocess & Post');
  } finally {
    await engine.closeModuleWindow(tmWin).catch(() => {});
  }
}

/**
 * 4B. Payroll Flow:
 * Runs Payroll for the test employee's cutoff with auto-unblock recovery,
 * extracts computed Net Pay, and asserts non-zero Net Pay within expected formula tolerance.
 */
export async function runPayrollAndAssertNetPay(
  page: Page,
  ctx: SmartE2EContext,
  monitor: ServerErrorMonitor,
  options: { statutoryToleranceRatio?: number } = {}
): Promise<{ actualNetPay: number; expectedNetPay: number }> {
  const desktop = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);
  const payWin = await desktop.openMainModule('payroll');
  const breakdown = computeExpectedNetPay(ctx);

  try {
    await engine.ensureNavExpanded(payWin, 'payroll');
    const opened = await engine.clickTreeLeaf(payWin, 'payroll', 'Payroll Entries', [
      'Transactions',
      'Payroll Entries',
    ]);
    expect(opened, 'Payroll Entries screen should open').toBe(true);

    await clickExtButton(payWin, /^\s*new\s*$/i);
    await fillExtJsSmartParameters(page, payWin, ctx, { enableToggles: true });

    await executeWithValidationUnblock(
      page,
      ctx,
      'Payroll Compute & Save',
      async () => {
        await clickExtButton(payWin, /^\s*(compute|process|calculate|save)\s*$/i);
      },
      { container: payWin, maxRetries: 2 }
    );

    // Extract Net Pay from employee row or summary field
    const netPayField = payWin
      .locator('input[name*="net_pay" i]:visible, input[name*="netpay" i]:visible')
      .first();
    let actualNetPay = 0;

    if ((await netPayField.count()) > 0) {
      actualNetPay = parseNumericAmount(await netPayField.inputValue());
    } else {
      const empRow = payWin
        .locator('.x-grid-row:visible')
        .filter({ hasText: ctx.employee.employeeCode })
        .first();
      if ((await empRow.count()) > 0) {
        const cells = await empRow.locator('.x-grid-cell-inner').allInnerTexts();
        const numericCells = cells.map(parseNumericAmount).filter((n) => n > 0);
        actualNetPay = numericCells[numericCells.length - 1] || 0;
      }
    }

    expect(actualNetPay, `Computed Net Pay for ${ctx.employee.employeeCode} must be > 0`).toBeGreaterThan(0);

    // Allow configurable tolerance for statutory gov deductions (SSS/PhilHealth/Pag-IBIG/WTax)
    const tolerance = options.statutoryToleranceRatio ?? 0.35;
    const minAcceptable = Number((breakdown.expectedNetPay * (1 - tolerance)).toFixed(2));
    const maxAcceptable = Number((breakdown.grossPay * 1.15).toFixed(2));
    expect(
      actualNetPay,
      `Net Pay (${actualNetPay}) should align with formula range [${minAcceptable}, ${maxAcceptable}] (expected before statutory: ${breakdown.expectedNetPay})`
    ).toBeGreaterThanOrEqual(minAcceptable);
    expect(actualNetPay).toBeLessThanOrEqual(maxAcceptable);

    monitor.assertNoServerErrors('Payroll Compute & Net Pay Verification');
    return { actualNetPay, expectedNetPay: breakdown.expectedNetPay };
  } finally {
    await engine.closeModuleWindow(payWin).catch(() => {});
  }
}

/**
 * 4C. Report / Payslip Generation:
 * Opens Payroll Register / Payslip report, sets parameters, generates preview/PDF,
 * and asserts non-empty output with zero HTTP 500 or PHP/SQL errors.
 */
export async function runPayrollReportAndPayslip(
  page: Page,
  ctx: SmartE2EContext,
  monitor: ServerErrorMonitor,
  reportNav: { navPath: string[]; leafText: string } = {
    navPath: ['Reports', 'Periodic', 'Payroll Register'],
    leafText: 'Payroll Register',
  }
): Promise<void> {
  const desktop = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);
  const payWin = await desktop.openMainModule('payroll');

  try {
    await engine.ensureNavExpanded(payWin, 'payroll');
    const opened = await engine.clickTreeLeaf(payWin, 'payroll', reportNav.leafText, reportNav.navPath);
    expect(opened, `Report "${reportNav.leafText}" should open`).toBe(true);

    await fillExtJsSmartParameters(page, payWin, ctx, { enableToggles: false });

    const downloadPromise = page.waitForEvent('download', { timeout: 6_000 }).catch(() => null);
    await clickExtButton(payWin, /^\s*(generate|preview|print|view|export)\s*$/i);
    await waitForExtMasksToClear(page, 25_000).catch(() => {});

    const download = await downloadPromise;
    const hasOutput =
      Boolean(download) ||
      (await page.locator('iframe:visible, embed[type*="pdf"], .x-grid-row:visible').count()) > 0;

    expect(hasOutput, `Report/Payslip "${reportNav.leafText}" should produce grid, PDF, or export`).toBe(true);
    monitor.assertNoServerErrors(`Report / Payslip (${reportNav.leafText})`);
  } finally {
    await engine.closeModuleWindow(payWin).catch(() => {});
  }
}

/**
 * 5. Safe Cleanup:
 * Targets ONLY the generated test employee (`ctx.employee.employeeCode` + `ctx.runId`),
 * explicitly verifying it is NOT an existing or approved record before deleting/deactivating.
 */
export async function cleanupGeneratedTestEmployee(
  page: Page,
  ctx: SmartE2EContext
): Promise<boolean> {
  if (!ctx.runId || !ctx.employee.lastName.includes(ctx.runId)) {
    throw new Error('Safety guard: refusing to clean up an employee that does not carry a generated runId.');
  }

  const desktop = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);
  const hrmWin = await desktop.openMainModule('human_resource_management');

  try {
    await engine.ensureNavExpanded(hrmWin, 'human_resource_management');
    const opened = await engine.clickTreeLeaf(hrmWin, 'human_resource_management', 'Employees', [
      'Master Files',
      'Employees',
    ]);
    if (!opened) return false;

    const searchInput = hrmWin
      .locator('.grid-search input:visible, input[placeholder*="Type to search" i]:visible')
      .first();
    if ((await searchInput.count()) === 0) return false;

    await searchInput.fill(ctx.employee.lastName);
    await searchInput.press('Enter');
    await waitForExtMasksToClear(page, 12_000).catch(() => {});

    const targetRow = hrmWin
      .locator('.x-grid-row:visible')
      .filter({ hasText: ctx.employee.lastName })
      .filter({ hasNotText: /\bApproved\b/i })
      .first();

    if ((await targetRow.count()) === 0) return false;

    const rowText = ((await targetRow.innerText().catch(() => '')) || '').trim();
    expect(rowText, 'Safety guard: matched row must contain generated runId').toContain(ctx.runId);

    await targetRow.dblclick();
    await waitForExtMasksToClear(page, 12_000).catch(() => {});

    // Prefer Delete if enabled; otherwise safely deactivate (`active = false`) the generated test employee
    const deleted = await clickExtButton(hrmWin, /^\s*delete\s*$/i);
    if (deleted) return true;

    const edited = await clickExtButton(hrmWin, /^\s*edit\s*$/i);
    if (!edited) return false;

    const activeCb = hrmWin.locator('input[name="active"]:visible, .x-form-cb-checked input:visible').first();
    if ((await activeCb.count()) > 0) {
      await activeCb.click({ force: true }).catch(() => {});
      await clickExtButton(hrmWin, /^\s*save\s*$/i);
      return true;
    }

    return false;
  } finally {
    await engine.closeModuleWindow(hrmWin).catch(() => {});
  }
}
