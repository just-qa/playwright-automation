import { Browser, Page } from '@playwright/test';
import { getEnvConfig } from '../env';
import { ServerErrorMonitor } from '../extjsHelpers';
import {
  WorkSchedErrorMonitor,
  loginWorkSched,
  navigateToWorkSchedModule,
  verifyWorkSchedPageLoaded,
} from '../worksched-helper';
import { runWorkSchedDynamicActions } from '../worksched-actions';
import { createEmployeeAndProvisionWorkSched } from '../worksched-provisioner';
import { SmartE2EContext, createSmartE2EContext } from './context';
import { WORKSCHED_MODULE_MATRIX, WorkSchedModuleConfig } from './module-matrix.config';
import {
  cleanupGeneratedTestEmployee,
  runAttendanceAndTimesheetFlow,
  runPayrollAndAssertNetPay,
  runPayrollReportAndPayslip,
} from './timesheet-payroll-flow';

export interface AutonomousRunOptions {
  workschedModuleKeys?: string[];
  runPayrollFlow?: boolean;
  cleanupAfterRun?: boolean;
}

export interface AutonomousRunReport {
  context: SmartE2EContext;
  workschedPassed: string[];
  netPay?: { actualNetPay: number; expectedNetPay: number };
  cleanedUp: boolean;
}

/**
 * Single config-driven Autonomous Smart QA Runner:
 *   1. Dynamic Data Factory (fresh unique employee, salary, gov/loan deductions, cutoff)
 *   2. HRIS Employee Setup -> Password Manager Reset ESS Password (`passkey1234`)
 *   3. WorkSched configured modules (Context/Tab Switcher -> Smart Param Fill -> CRUD/Refresh/Reprocess/Report)
 *   4. HRIS Timesheet (Reprocess & Post, auto-unblock max 2 retries) -> Payroll Run (Net Pay formula check) -> Reports/Payslip
 *   5. Safe Cleanup of ONLY the current run's generated test employee
 */
export async function runAutonomousSmartE2E(
  hrisPage: Page,
  browser: Browser,
  options: AutonomousRunOptions = {}
): Promise<AutonomousRunReport> {
  const ctx = createSmartE2EContext('E2E');
  const hrisMonitor = new ServerErrorMonitor(hrisPage);
  hrisMonitor.start();

  const report: AutonomousRunReport = {
    context: ctx,
    workschedPassed: [],
    cleanedUp: false,
  };

  try {
    // 1. HRIS Employee creation + ESS password reset (`passkey1234`)
    const provisioned = await createEmployeeAndProvisionWorkSched(hrisPage);
    ctx.employee.employeeCode = provisioned.employeeCode || provisioned.username;
    ctx.workschedUsername = provisioned.username;
    ctx.workschedPassword = provisioned.password;
    ctx.createdRecords.push({ module: 'Employees', identifier: ctx.employee.employeeCode });

    // 2. WorkSched configured modules in ONE continuous browser context
    const wsEnv = getEnvConfig(true, 'worksched');
    const selectedConfigs: WorkSchedModuleConfig[] = options.workschedModuleKeys?.length
      ? WORKSCHED_MODULE_MATRIX.filter((m) => options.workschedModuleKeys!.includes(m.key))
      : WORKSCHED_MODULE_MATRIX.filter((m) =>
          ['dashboard', 'time-sheet', 'daily-time-record', 'reports'].includes(m.key)
        );

    const wsContext = await browser.newContext({
      baseURL: wsEnv.workschedUrl,
      ignoreHTTPSErrors: wsEnv.ignoreHttpsErrors,
      viewport: { width: 1440, height: 900 },
    });
    const wsPage = await wsContext.newPage();
    const wsMonitor = new WorkSchedErrorMonitor(wsPage);
    wsMonitor.start();

    try {
      await loginWorkSched(wsPage, {
        username: ctx.workschedUsername,
        password: ctx.workschedPassword,
      });

      for (const mod of selectedConfigs) {
        wsMonitor.clear();
        const target = {
          key: mod.key,
          name: mod.name,
          menuPath: [mod.name],
          route: mod.route,
          panelButton: mod.panelButton,
        };
        await navigateToWorkSchedModule(wsPage, target);
        await verifyWorkSchedPageLoaded(wsPage, target, wsMonitor);
        await runWorkSchedDynamicActions(wsPage, target, wsMonitor);
        report.workschedPassed.push(mod.key);
      }
    } finally {
      wsMonitor.stop();
      await wsContext.close();
    }

    // 3. HRIS Timesheet -> Payroll -> Report/Payslip (with auto-unblock max 2 retries)
    if (options.runPayrollFlow !== false) {
      await runAttendanceAndTimesheetFlow(hrisPage, ctx, hrisMonitor);
      report.netPay = await runPayrollAndAssertNetPay(hrisPage, ctx, hrisMonitor);
      await runPayrollReportAndPayslip(hrisPage, ctx, hrisMonitor);
    }

    return report;
  } finally {
    if (options.cleanupAfterRun !== false) {
      report.cleanedUp = await cleanupGeneratedTestEmployee(hrisPage, ctx).catch(() => false);
    }
    hrisMonitor.stop();
  }
}
