import { MainModuleKey } from '../../pages/DesktopPage';

export type SmartActionType =
  | 'load'
  | 'refresh'
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'reprocess'
  | 'post'
  | 'report';

export interface WorkSchedModuleConfig {
  key: string;
  name: string;
  route?: string;
  panelButton?: string;
  defaultCreateView?: 'My Filings';
  approvalView?: 'For Approvals';
  actions: SmartActionType[];
  safetyRule: string;
}

export interface HrisModuleConfig {
  key: string;
  windowKey: MainModuleKey;
  navPath: string[];
  leafText: string;
  actions: SmartActionType[];
  safetyRule: string;
}

export const WORKSCHED_MODULE_MATRIX: WorkSchedModuleConfig[] = [
  { key: 'dashboard', name: 'Dashboard', route: '/dashboard', actions: ['load', 'refresh'], safetyRule: 'Read-only on real accounts' },
  { key: 'time-sheet', name: 'Time Sheet', route: '/time_sheet', actions: ['load', 'refresh', 'reprocess'], safetyRule: 'Never alter existing approved periods' },
  { key: 'daily-time-record', name: 'Daily Time Record', route: '/my_daily_time_record', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'leave-ledger', name: 'Leave Ledger', route: '/my_leave_ledger', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'loan-ledger', name: 'Loan Ledger', route: '/my_loan_ledger', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'performance-evaluation', name: 'Performance Evaluation', route: '/performance_evaluation', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'on-boarding', name: 'On Boarding', route: '/on_boarding', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'faqs', name: 'FAQs', route: '/faqs', actions: ['load', 'refresh'], safetyRule: 'Read-only' },
  { key: 'accountability-scanner', name: 'Accountability Scanner', route: '/accountability_scanner', actions: ['load'], safetyRule: 'Read-only (ignore HTTP camera block)' },
  { key: 'reports', name: 'Reports', route: '/reports', actions: ['report'], safetyRule: 'Read-only report verification' },
  { key: 'personnel-action-notice-report', name: 'Personnel Action Notice Report', route: '/custom_module_pan_report', actions: ['report'], safetyRule: 'Read-only report verification' },
  { key: 'pto-filing', name: 'PTO Filing', panelButton: 'PTO Filing', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
  { key: 'time-logs', name: 'Time Logs', panelButton: 'Time Logs', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
  { key: 'change-shifts', name: 'Change Shifts', panelButton: 'Change Shifts', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
  { key: 'change-day-types', name: 'Change Day Types', panelButton: 'Change Day Types', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
  { key: 'official-business', name: 'Official Business', panelButton: 'Official Business', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
  { key: 'leaves', name: 'Leaves', panelButton: 'Leaves', defaultCreateView: 'My Filings', approvalView: 'For Approvals', actions: ['create', 'refresh', 'update', 'delete'], safetyRule: 'Target current run Tx No only; skip Approved rows' },
];

export const HRIS_E2E_MODULE_MATRIX: HrisModuleConfig[] = [
  { key: 'employees', windowKey: 'human_resource_management', navPath: ['Master Files', 'Employees'], leafText: 'Employees', actions: ['create', 'update', 'delete'], safetyRule: 'Cleanup runId-tagged test employee only' },
  { key: 'password-manager', windowKey: 'administration', navPath: ['Security', 'Password Manager'], leafText: 'Password Manager', actions: ['update'], safetyRule: 'Reset ESS Password on current run employee only' },
  { key: 'process-timesheet', windowKey: 'time_management', navPath: ['Time Sheet', 'Process Time Sheet'], leafText: 'Process Time Sheet', actions: ['reprocess', 'post'], safetyRule: 'Scope to current run employee & cutoff only' },
  { key: 'payroll-entries', windowKey: 'payroll', navPath: ['Transactions', 'Payroll Entries'], leafText: 'Payroll Entries', actions: ['create', 'reprocess'], safetyRule: 'Draft/test employee only; assert Net Pay formula' },
  { key: 'payroll-register', windowKey: 'payroll', navPath: ['Reports', 'Periodic', 'Payroll Register'], leafText: 'Payroll Register', actions: ['report'], safetyRule: 'Read-only report verification' },
];

export function getWorkSchedModuleConfig(keyOrName: string): WorkSchedModuleConfig | undefined {
  const norm = keyOrName.trim().toLowerCase();
  return WORKSCHED_MODULE_MATRIX.find(
    (m) => m.key.toLowerCase() === norm || m.name.toLowerCase() === norm
  );
}
