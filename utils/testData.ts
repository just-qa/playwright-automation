/**
 * Realistic HRIS / Payroll test data generator.
 * Uses real-looking Filipino employee profiles and meaningful HRIS/Payroll names
 * with a short numeric suffix to avoid DB duplicate-key collisions.
 */
export interface RealisticPerson {
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  email: string;
  username: string;
  mobile: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  birthDate: string;
  hireDate: string;
  monthlySalary: string;
  dailyRate: string;
}

export interface AutoTestIds {
  timestamp: string;
  shortTs: string;
  code: string;
  name: string;
  updatedName: string;
  remarks: string;
  updatedRemarks: string;
  email: string;
  username: string;
  person: RealisticPerson;
}

const PERSON_POOL: Array<{
  firstName: string;
  middleName: string;
  lastName: string;
  city: string;
  street: string;
  zip: string;
  birthDate: string;
}> = [
  { firstName: 'Juan Miguel', middleName: 'Reyes', lastName: 'Dela Cruz', city: 'Makati City', street: '124 Ayala Avenue, Bel-Air', zip: '1209', birthDate: '05/14/1994' },
  { firstName: 'Maria Clara', middleName: 'Navarro', lastName: 'Santos', city: 'Taguig City', street: '32nd Street, Bonifacio Global City', zip: '1634', birthDate: '08/22/1995' },
  { firstName: 'Jose Antonio', middleName: 'Castro', lastName: 'Reyes', city: 'Quezon City', street: '45 Katipunan Avenue, Loyola Heights', zip: '1108', birthDate: '03/11/1992' },
  { firstName: 'Angela Mae', middleName: 'Salazar', lastName: 'Mendoza', city: 'Pasig City', street: '18 Emerald Avenue, Ortigas Center', zip: '1605', birthDate: '11/03/1996' },
  { firstName: 'Carlo Raphael', middleName: 'Ocampo', lastName: 'Bautista', city: 'Mandaluyong City', street: '77 Shaw Boulevard, Wack-Wack', zip: '1555', birthDate: '07/19/1993' },
  { firstName: 'Patricia Anne', middleName: 'Lim', lastName: 'Villanueva', city: 'Makati City', street: '88 Paseo de Roxas, Salcedo Village', zip: '1227', birthDate: '01/27/1997' },
  { firstName: 'Mark Anthony', middleName: 'Soriano', lastName: 'Garcia', city: 'Paranaque City', street: '12 Aguirre Avenue, BF Homes', zip: '1720', birthDate: '09/09/1991' },
  { firstName: 'Kristine Joy', middleName: 'Aquino', lastName: 'Ramos', city: 'Alabang, Muntinlupa', street: '501 Filinvest Avenue, Corporate City', zip: '1781', birthDate: '04/16/1996' },
  { firstName: 'Paolo Gabriel', middleName: 'Dizon', lastName: 'Torres', city: 'San Juan City', street: '29 Ortigas Avenue, Greenhills', zip: '1502', birthDate: '12/05/1993' },
  { firstName: 'Camille Rose', middleName: 'Magsaysay', lastName: 'Flores', city: 'Pasay City', street: '15 Macapagal Boulevard, Bay Area', zip: '1300', birthDate: '06/30/1995' },
];

const MODULE_LABELS: Array<{ match: RegExp; prefix: string; names: string[] }> = [
  { match: /department/i, prefix: 'DEPT', names: ['Operations Support', 'Finance & Accounting', 'People & Culture', 'Client Success'] },
  { match: /position/i, prefix: 'POS', names: ['Payroll Specialist', 'HR Operations Analyst', 'Senior Accountant', 'Operations Coordinator'] },
  { match: /division/i, prefix: 'DIV', names: ['Corporate Services', 'Shared Services', 'Client Operations'] },
  { match: /section/i, prefix: 'SEC', names: ['Payroll Processing', 'Benefits Administration', 'Timekeeping Unit'] },
  { match: /branch/i, prefix: 'BR', names: ['Makati Central Office', 'BGC Taguig Hub', 'Ortigas Satellite Branch', 'Cebu IT Park Office'] },
  { match: /shift/i, prefix: 'SHF', names: ['Regular Day Shift 8AM-5PM', 'Mid Shift 1PM-10PM', 'Morning Shift 7AM-4PM'] },
  { match: /holiday/i, prefix: 'HOL', names: ['Special Company Holiday', 'Local Charter Day', 'Anniversary Special Day'] },
  { match: /leave/i, prefix: 'LV', names: ['Bereavement Leave', 'Emergency Personal Leave', 'Wellness Leave'] },
  { match: /earning/i, prefix: 'ERN', names: ['Performance Bonus', 'Project Completion Incentive', 'Night Differential Adjustment'] },
  { match: /deduction/i, prefix: 'DED', names: ['HMO Dependent Share', 'Parking Fee Deduction', 'Company Uniform Deduction'] },
  { match: /allowance/i, prefix: 'ALW', names: ['Rice Subsidy Allowance', 'Transportation Allowance', 'Communication Allowance'] },
  { match: /loan/i, prefix: 'LN', names: ['Company Emergency Loan', 'Equipment Assistance Loan', 'Educational Assistance Loan'] },
  { match: /pay\s*group/i, prefix: 'PG', names: ['Semi-Monthly Regular Staff', 'Monthly Managerial Group', 'Operations Support Group'] },
  { match: /suspension/i, prefix: 'WS', names: ['Typhoon Signal Work Suspension', 'Building Maintenance Suspension'] },
  { match: /access\s*group|role/i, prefix: 'AG', names: ['HR Payroll Reviewers', 'Timekeeping Coordinators', 'Operations Approvers'] },
];

let poolCounter = Math.floor(Math.random() * PERSON_POOL.length);

export function createRealisticPerson(uniqueSuffix?: string): RealisticPerson {
  const pick = PERSON_POOL[poolCounter++ % PERSON_POOL.length];
  const suffix = uniqueSuffix || String(Math.floor(100 + Math.random() * 899));
  const slugFirst = pick.firstName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6);
  const slugLast = pick.lastName.toLowerCase().replace(/[^a-z]/g, '');
  const rand4 = String(Math.floor(1000 + Math.random() * 8999));

  return {
    firstName: pick.firstName,
    middleName: pick.middleName,
    lastName: `${pick.lastName} ${suffix}`,
    fullName: `${pick.firstName} ${pick.lastName} ${suffix}`,
    email: `${slugFirst}.${slugLast}${suffix}@penbrothers.ph`,
    username: `${slugFirst.slice(0, 1)}${slugLast}${suffix}`.slice(0, 18),
    mobile: `0917${suffix}${rand4}`,
    phone: `(02) 8${suffix}-${rand4}`,
    address: `${pick.street}, ${pick.city}, Metro Manila`,
    city: pick.city,
    zipCode: pick.zip,
    birthDate: pick.birthDate,
    hireDate: '01/15/2025',
    monthlySalary: '35000',
    dailyRate: '1600',
  };
}

export function createAutoTestData(entityPrefix = ''): AutoTestIds {
  const ts = String(Math.floor(Date.now() / 1000));
  const rand = String(Math.floor(100 + Math.random() * 899));
  const unique = `${ts}${rand}`;
  const shortTs = unique.slice(-4);
  const person = createRealisticPerson(shortTs);

  const matched = MODULE_LABELS.find((m) => m.match.test(entityPrefix));
  const codePrefix = matched
    ? matched.prefix
    : (entityPrefix.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'QA');
  const baseLabel = matched
    ? matched.names[poolCounter % matched.names.length]
    : (entityPrefix.trim() ? `${entityPrefix.trim()} Record` : 'Standard HRIS Record');

  const name = `${baseLabel} ${shortTs}`;

  return {
    timestamp: ts,
    shortTs,
    code: `${codePrefix}-${shortTs}`,
    name,
    updatedName: `${baseLabel} ${shortTs} (Verified)`,
    remarks: `Verified QA entry for ${baseLabel} (${shortTs})`,
    updatedRemarks: `Updated QA entry for ${baseLabel} (${shortTs}) - confirmed`,
    email: person.email,
    username: person.username,
    person,
  };
}

/**
 * Generates a unique future date in MM/DD/YYYY format (ExtJS default datefield format)
 * to avoid duplicate holiday date constraints.
 */
export function generateFutureHolidayDate(): string {
  const randomOffsetDays = 365 + Math.floor(Math.random() * 1400);
  const future = new Date(Date.now() + randomOffsetDays * 24 * 60 * 60 * 1000);
  const mm = String(future.getMonth() + 1).padStart(2, '0');
  const dd = String(future.getDate()).padStart(2, '0');
  const yyyy = future.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

/**
 * Generates synthetic Philippine government IDs for PENBROTHERS Pay Group / Employee testing.
 */
export function generateSyntheticGovIds() {
  const digits = (n: number) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
  return {
    tin: `${digits(3)}-${digits(3)}-${digits(3)}-000`,
    sss: `${digits(2)}-${digits(7)}-${digits(1)}`,
    philhealth: `${digits(2)}-${digits(9)}-${digits(1)}`,
    pagibig: `${digits(4)}-${digits(4)}-${digits(4)}`,
  };
}
