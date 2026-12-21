import { createRealisticPerson, generateSyntheticGovIds } from '../testData';

export interface SmartEmployeeProfile {
  employeeCode: string;
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  email: string;
  mobile: string;
  birthDate: string;
  hireDate: string;
  sssNo: string;
  philhealthNo: string;
  pagibigNo: string;
  tinNo: string;
}

export interface SmartAttendanceInput {
  regularDays: number;
  overtimeHours: number;
  lateMinutes: number;
  absentDays: number;
}

export interface SmartPayrollInput {
  monthlySalary: number;
  dailyRate: number;
  hourlyRate: number;
  overtimeMultiplier: number;
  allowanceName: string;
  allowanceAmount: number;
  deductionName: string;
  deductionAmount: number;
  sssDeduction: number;
  philhealthDeduction: number;
  pagibigDeduction: number;
  loanDeduction: number;
}

export interface SmartCutoffPeriod {
  cutoffStartIso: string;
  cutoffEndIso: string;
  cutoffStartUs: string;
  cutoffEndUs: string;
  payDateIso: string;
  payDateUs: string;
}

export interface SmartE2EContext {
  runId: string;
  timestamp: string;
  employee: SmartEmployeeProfile;
  attendance: SmartAttendanceInput;
  payroll: SmartPayrollInput;
  cutoff: SmartCutoffPeriod;
  workschedUsername?: string;
  workschedPassword: string;
  createdTransactions: Record<string, string>;
  createdRecords: Array<{ module: string; identifier: string }>;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function buildCutoffPeriod(now = new Date()): SmartCutoffPeriod {
  const year = now.getFullYear();
  const month = now.getMonth();
  const isFirstHalf = now.getDate() <= 15;
  const start = new Date(year, month, isFirstHalf ? 1 : 16);
  const end = isFirstHalf ? new Date(year, month, 15) : new Date(year, month + 1, 0);
  const pay = new Date(end.getFullYear(), end.getMonth(), Math.min(end.getDate() + 1, 28));

  const toIso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const toUs = (d: Date) => `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${d.getFullYear()}`;

  return {
    cutoffStartIso: toIso(start),
    cutoffEndIso: toIso(end),
    cutoffStartUs: toUs(start),
    cutoffEndUs: toUs(end),
    payDateIso: toIso(pay),
    payDateUs: toUs(pay),
  };
}

/**
 * Generates a fresh, unique E2E context per run (employee, ID, email, salary,
 * deductions, attendance, and cutoff) to be reused across HRIS, WorkSched,
 * Timesheet, Payroll, and Cleanup.
 */
export function createSmartE2EContext(prefix = 'E2E'): SmartE2EContext {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = `${Date.now().toString().slice(-5)}${rand}`;
  const runId = `${prefix}_${ts}`;
  const person = createRealisticPerson(ts.slice(-4));
  const gov = generateSyntheticGovIds();

  const monthlySalary = 26_000 + (rand % 15) * 1_000;
  const dailyRate = Number((monthlySalary / 22).toFixed(2));
  const hourlyRate = Number((dailyRate / 8).toFixed(2));

  return {
    runId,
    timestamp: ts,
    employee: {
      employeeCode: `${prefix}-${ts.slice(-6)}`,
      firstName: person.firstName,
      middleName: person.middleName,
      lastName: `${person.lastName.split(' ')[0]}_${runId}`,
      fullName: `${person.firstName} ${person.lastName.split(' ')[0]}_${runId}`,
      email: `qa.${ts}@e2e.local`,
      mobile: person.mobile,
      birthDate: person.birthDate,
      hireDate: person.hireDate,
      sssNo: gov.sss,
      philhealthNo: gov.philhealth,
      pagibigNo: gov.pagibig,
      tinNo: gov.tin,
    },
    attendance: {
      regularDays: 10,
      overtimeHours: 2,
      lateMinutes: 30,
      absentDays: 1,
    },
    payroll: {
      monthlySalary,
      dailyRate,
      hourlyRate,
      overtimeMultiplier: 1.25,
      allowanceName: `QA_ALW_${ts.slice(-5)}`,
      allowanceAmount: 1_500,
      deductionName: `QA_DED_${ts.slice(-5)}`,
      deductionAmount: 500,
      sssDeduction: 450,
      philhealthDeduction: 300,
      pagibigDeduction: 100,
      loanDeduction: 500,
    },
    cutoff: buildCutoffPeriod(),
    workschedPassword: (process.env.WORKSCHED_DEFAULT_PASSWORD || 'passkey1234').trim(),
    createdTransactions: {},
    createdRecords: [],
  };
}

export interface NetPayBreakdown {
  basicPay: number;
  overtimePay: number;
  allowancePay: number;
  lateDeduction: number;
  absentDeduction: number;
  otherDeductions: number;
  grossPay: number;
  expectedNetPay: number;
}

/**
 * Computes expected Net Pay from the shared context's attendance + payroll inputs.
 */
export function computeExpectedNetPay(ctx: SmartE2EContext): NetPayBreakdown {
  const {
    dailyRate,
    hourlyRate,
    overtimeMultiplier,
    allowanceAmount,
    deductionAmount,
    sssDeduction,
    philhealthDeduction,
    pagibigDeduction,
    loanDeduction,
  } = ctx.payroll;
  const { regularDays, overtimeHours, lateMinutes, absentDays } = ctx.attendance;

  const basicPay = Number((regularDays * dailyRate).toFixed(2));
  const overtimePay = Number((overtimeHours * hourlyRate * overtimeMultiplier).toFixed(2));
  const allowancePay = Number(allowanceAmount.toFixed(2));
  const lateDeduction = Number(((lateMinutes / 60) * hourlyRate).toFixed(2));
  const absentDeduction = Number((absentDays * dailyRate).toFixed(2));
  const otherDeductions = Number(
    (deductionAmount + sssDeduction + philhealthDeduction + pagibigDeduction + loanDeduction).toFixed(2)
  );

  const grossPay = Number((basicPay + overtimePay + allowancePay - lateDeduction - absentDeduction).toFixed(2));
  const expectedNetPay = Number((grossPay - otherDeductions).toFixed(2));

  return {
    basicPay,
    overtimePay,
    allowancePay,
    lateDeduction,
    absentDeduction,
    otherDeductions,
    grossPay,
    expectedNetPay,
  };
}
