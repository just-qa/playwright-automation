/**
 * Dynamic test data generator prefixed with AUTO_TEST_<timestamp>
 * to guarantee uniqueness and prevent DB duplicate-key constraint errors.
 */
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
}

export function createAutoTestData(entityPrefix = ''): AutoTestIds {
  const ts = String(Math.floor(Date.now() / 1000));
  const rand = String(Math.floor(100 + Math.random() * 899));
  const unique = `${ts}${rand}`;
  const shortTs = unique.slice(-7);
  const tag = entityPrefix ? `${entityPrefix.toUpperCase()}_` : '';

  return {
    timestamp: ts,
    shortTs,
    // Keep code compact (<= 20 chars) for DB varchar limits while retaining AUTO_TEST_ prefix
    code: `AUTO_TEST_${shortTs}`,
    name: `AUTO_TEST_${tag}${ts}_${rand}`,
    updatedName: `AUTO_TEST_${tag}${ts}_${rand}_EDITED`,
    remarks: `Automated E2E test record created at ${new Date().toISOString()}`,
    updatedRemarks: `AUTO_TEST_UPDATED_REMARKS_${ts}_${rand}`,
    email: `auto_test_${ts}_${rand}@penbrothers.test`,
    username: `auto_test_${shortTs}`,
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
 * Generates synthetic Philippine government IDs for PENBROTHERS Pay Group testing.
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
