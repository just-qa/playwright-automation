import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export interface TestEnvConfig {
  baseUrl: string;
  erpUrl: string;
  clientCode: string;
  companyName?: string;
  username: string;
  password: string;
  ignoreHttpsErrors: boolean;
}

export function getEnvConfig(requireCredentials = false): TestEnvConfig {
  const target = (process.env.TARGET_ENV || 'prod').trim().toLowerCase() === 'dev' ? 'dev' : 'prod';
  const rawBaseUrl =
    process.env.BASE_URL || (target === 'dev' ? process.env.DEV_BASE_URL : process.env.PROD_BASE_URL);
  const baseUrl = (rawBaseUrl || 'http://localhost:10521').trim().replace(/\/+$/, '');
  const dbName = (
    process.env.DB_NAME ||
    (target === 'dev' ? process.env.DEV_DB_NAME : process.env.PROD_DB_NAME) ||
    ''
  ).trim();
  const clientCode = (process.env.CLIENT_CODE || dbName || 'PENBROTHERS').trim();
  const companyName = process.env.COMPANY_NAME?.trim() || undefined;
  const username = (process.env.TEST_USERNAME || process.env.LOGIN_USERNAME || '').trim();
  const password = process.env.TEST_PASSWORD || process.env.LOGIN_PASSWORD || '';
  const ignoreHttpsErrors = process.env.IGNORE_HTTPS_ERRORS !== 'false';

  if (requireCredentials) {
    const missing: string[] = [];
    if (!rawBaseUrl) missing.push(target === 'dev' ? 'BASE_URL / DEV_BASE_URL' : 'BASE_URL / PROD_BASE_URL');
    if (!username) missing.push('TEST_USERNAME / LOGIN_USERNAME');
    if (!password) missing.push('TEST_PASSWORD / LOGIN_PASSWORD');

    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variable(s) in .env: ${missing.join(', ')}.\n` +
        `Please update your .env file with your target BASE_URL, username, and password.`
      );
    }
  }

  return {
    baseUrl,
    erpUrl: `${baseUrl}/erp/`,
    clientCode,
    companyName,
    username,
    password,
    ignoreHttpsErrors,
  };
}
