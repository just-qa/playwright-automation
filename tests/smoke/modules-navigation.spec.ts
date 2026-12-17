import { test, expect } from '../../fixtures/app.fixture';
import { MainModuleKey } from '../../pages/DesktopPage';

interface SmokeTarget {
  label: string;
  moduleKey: MainModuleKey;
  navPath: string[];
  subModuleId: string;
}

const SMOKE_TARGETS: SmokeTarget[] = [
  // Human Resource Management
  { label: 'HRM > Departments', moduleKey: 'human_resource_management', navPath: ['Master Files', 'Departments'], subModuleId: 'departments' },
  { label: 'HRM > Positions', moduleKey: 'human_resource_management', navPath: ['Master Files', 'Positions'], subModuleId: 'positions' },
  { label: 'HRM > Employees', moduleKey: 'human_resource_management', navPath: ['Master Files', 'Employees'], subModuleId: 'employees' },
  { label: 'HRM > Leave Types', moduleKey: 'human_resource_management', navPath: ['Leave Management', 'Leave Types'], subModuleId: 'leave_types' },
  // Time Management
  { label: 'Time Management > Holidays', moduleKey: 'time_management', navPath: ['Master Files', 'Holidays'], subModuleId: 'holidays' },
  { label: 'Time Management > Shift Schedules', moduleKey: 'time_management', navPath: ['Master Files', 'Shift Schedules'], subModuleId: 'shift_schedules' },
  { label: 'Time Management > Daily Time Records', moduleKey: 'time_management', navPath: ['Time Log Entries', 'Daily Time Records'], subModuleId: 'daily_time_records' },
  // Payroll
  { label: 'Payroll > Pay Groups (PENBROTHERS Custom)', moduleKey: 'payroll', navPath: ['Master Files', 'Pay Groups'], subModuleId: 'pay_groups' },
  { label: 'Payroll > Earnings', moduleKey: 'payroll', navPath: ['Master Files', 'Earnings'], subModuleId: 'earnings' },
  { label: 'Payroll > Deductions', moduleKey: 'payroll', navPath: ['Master Files', 'Deductions'], subModuleId: 'deductions' },
  { label: 'Payroll > Allowances', moduleKey: 'payroll', navPath: ['Master Files', 'Allowances'], subModuleId: 'allowances' },
  { label: 'Payroll > Loan Types', moduleKey: 'payroll', navPath: ['Loan Management', 'Loan Types'], subModuleId: 'loan_types' },
  { label: 'Payroll > Payroll Entries', moduleKey: 'payroll', navPath: ['Transactions', 'Payroll Entries'], subModuleId: 'payroll_entries' },
  // Administration
  { label: 'Administration > Branches', moduleKey: 'administration', navPath: ['Branches'], subModuleId: 'branches' },
  { label: 'Administration > Users', moduleKey: 'administration', navPath: ['Security', 'Users'], subModuleId: 'users' },
  { label: 'Administration > Bank Transfer SFTP Setup (PENBROTHERS Custom)', moduleKey: 'administration', navPath: ['Security', 'Bank Transfer SFTP Setup'], subModuleId: 'bank_transfer_sftp_setup' },
];

test.describe('Smoke Suite - All Core HRIS/Payroll Modules Load Cleanly', () => {
  for (const target of SMOKE_TARGETS) {
    test(`loads ${target.label} with no PHP/SQL or 404 errors`, async ({ desktopPage, serverMonitor }) => {
      const { tabPanel } = await desktopPage.openSubModule(
        target.moduleKey,
        target.navPath,
        target.subModuleId
      );

      await expect(tabPanel).toBeVisible();
      await desktopPage.assertNoPhpOrSqlErrors();
      serverMonitor.assertNoServerErrors(target.label);
    });
  }
});
