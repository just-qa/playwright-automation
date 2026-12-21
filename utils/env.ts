export interface DbConfig {
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
}

export interface TestEnvConfig {
  client: string;
  clientCode: string;
  activeEnvFile: string;
  baseUrl: string;
  erpUrl: string;
  workschedUrl: string;
  companyName?: string;
  username: string;
  password: string;
  workschedUsername: string;
  workschedPassword: string;
  db: DbConfig;
  ignoreHttpsErrors: boolean;
}

interface RawLoadedEnv {
  CLIENT: string;
  CLIENT_CODE: string;
  ACTIVE_ENV_FILE: string;
  BASE_URL: string;
  WORKSCHED_URL: string;
  COMPANY_NAME?: string;
  TEST_USERNAME?: string;
  LOGIN_USERNAME?: string;
  TEST_PASSWORD?: string;
  LOGIN_PASSWORD?: string;
  WORKSCHED_USERNAME?: string;
  WORKSCHED_PASSWORD?: string;
  DB_HOST: string;
  DB_PORT: string;
  DB_NAME: string;
  DB_USER: string;
  DB_PASS: string;
  DB_PASSWORD: string;
  IGNORE_HTTPS_ERRORS?: string;
}

interface DbCjsModule {
  loadEnv: () => RawLoadedEnv;
}

function loadRawEnv(): RawLoadedEnv {
  // Reuse the single source of truth in utils/db.cjs so TS specs, Playwright config,
  // DB helpers, and the spec generator always resolve the exact same client & overrides.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { loadEnv } = require('./db.cjs') as DbCjsModule;
  return loadEnv();
}

export function getEnvConfig(
  requireCredentials = false,
  targetApp: 'hris' | 'worksched' = 'hris'
): TestEnvConfig {
  const raw = loadRawEnv();

  const client = (raw.CLIENT || raw.DB_NAME || raw.CLIENT_CODE || 'default').trim().toLowerCase();
  const clientCode = (raw.CLIENT_CODE || client || 'DEFAULT').trim();
  const baseUrl = (raw.BASE_URL || '').trim().replace(/\/+$/, '');
  const workschedUrl = (raw.WORKSCHED_URL || '').trim().replace(/\/+$/, '');
  const companyName = raw.COMPANY_NAME?.trim() || undefined;

  const username = (raw.TEST_USERNAME || raw.LOGIN_USERNAME || '').trim();
  const password = raw.TEST_PASSWORD || raw.LOGIN_PASSWORD || '';
  const workschedUsername = (raw.WORKSCHED_USERNAME || username).trim();
  const workschedPassword = raw.WORKSCHED_PASSWORD || password;
  const ignoreHttpsErrors = raw.IGNORE_HTTPS_ERRORS !== 'false';

  if (requireCredentials) {
    const missing: string[] = [];
    if (targetApp === 'worksched') {
      if (!workschedUrl) missing.push('WORKSCHED_URL (or WS_PORT + BASE_URL/APP_HOST)');
      if (!workschedUsername) missing.push('WORKSCHED_USERNAME / TEST_USERNAME');
      if (!workschedPassword) missing.push('WORKSCHED_PASSWORD / TEST_PASSWORD');
    } else {
      if (!baseUrl) missing.push('BASE_URL (or ERP_PORT + APP_HOST)');
      if (!username) missing.push('TEST_USERNAME / LOGIN_USERNAME');
      if (!password) missing.push('TEST_PASSWORD / LOGIN_PASSWORD');
    }

    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variable(s) for client "${client}" (${raw.ACTIVE_ENV_FILE || '.env'}): ${missing.join(', ')}.\n` +
          `Update .env / .env.${client} or launch via run-regression.bat.`
      );
    }
  }

  return {
    client,
    clientCode,
    activeEnvFile: raw.ACTIVE_ENV_FILE || '',
    baseUrl,
    erpUrl: baseUrl ? `${baseUrl}/erp/` : '/erp/',
    workschedUrl,
    companyName,
    username,
    password,
    workschedUsername,
    workschedPassword,
    db: {
      host: raw.DB_HOST || '',
      port: Number.parseInt(raw.DB_PORT || '3306', 10) || 3306,
      name: raw.DB_NAME || '',
      user: raw.DB_USER || '',
      password: raw.DB_PASS || raw.DB_PASSWORD || '',
    },
    ignoreHttpsErrors,
  };
}
