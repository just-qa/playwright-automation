/**
 * Shared multi-client environment & MySQL DB helper (used by both HRIS & WorkSched).
 *
 * Load precedence (lowest -> highest):
 *   1. `.env`
 *   2. `.env.<CLIENT>` (if `CLIENT` is set) or fallback `clients/<CLIENT>.env`
 *   3. `ENV_FILE` (if explicitly specified)
 *   4. Process environment overrides (`BASE_URL`, `WORKSCHED_URL`, `APP_HOST`,
 *      `ERP_HOST`, `ERP_PORT`, `WS_HOST`, `WS_PORT`, `DB_HOST`, `DB_PORT`,
 *      `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_PASSWORD`, etc.)
 *
 * Credentials stay in local `.env` / `.env.<client>` files and are never committed.
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

const ROOT = path.join(__dirname, '..');

function parseEnvFileIfExists(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return {};
  try {
    return dotenv.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

function normalizeUrl(rawUrl) {
  return String(rawUrl || '').trim().replace(/\/+$/, '');
}

/**
 * Applies optional host/port overrides to an HTTP(S) URL without mutating `.env`.
 */
function applyUrlOverrides(rawUrl, hostOverride, portOverride, fallbackHost) {
  const base = normalizeUrl(rawUrl);
  const host = String(hostOverride || '').trim();
  const port = String(portOverride || '').trim();

  if (!base) {
    const effectiveHost = host || String(fallbackHost || '').trim();
    if (!effectiveHost) return '';
    return port ? `http://${effectiveHost}:${port}` : `http://${effectiveHost}`;
  }

  if (!host && !port) return base;

  try {
    const parsed = new URL(base);
    if (host) parsed.hostname = host;
    if (port) parsed.port = port;
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return base;
  }
}

function resolveClientEnvFile(clientName) {
  const slug = String(clientName || '').trim().toLowerCase();
  if (!slug) return null;

  const dotEnvCandidate = path.join(ROOT, `.env.${slug}`);
  if (fs.existsSync(dotEnvCandidate)) return dotEnvCandidate;

  const clientsDirCandidate = path.join(ROOT, 'clients', `${slug}.env`);
  if (fs.existsSync(clientsDirCandidate)) return clientsDirCandidate;

  return null;
}

function loadEnv() {
  const baseDotEnvPath = path.join(ROOT, '.env');
  const baseFile = parseEnvFileIfExists(baseDotEnvPath);

  const requestedClient = String(process.env.CLIENT || baseFile.CLIENT || '').trim().toLowerCase();
  const clientEnvPath = resolveClientEnvFile(requestedClient);
  const clientFile = parseEnvFileIfExists(clientEnvPath);

  const explicitEnvPath = process.env.ENV_FILE ? path.resolve(ROOT, process.env.ENV_FILE) : null;
  const explicitFile = parseEnvFileIfExists(explicitEnvPath);

  // Merge file layers first: .env < .env.<client> (or clients/<client>.env) < ENV_FILE
  const fromFiles = {
    ...baseFile,
    ...clientFile,
    ...explicitFile,
  };

  // Overlay defined non-empty runtime process.env values for managed keys
  const merged = { ...fromFiles };
  const runtimeKeys = [
    'CLIENT',
    'CLIENT_CODE',
    'COMPANY_NAME',
    'TARGET_ENV',
    'BASE_URL',
    'DEV_BASE_URL',
    'PROD_BASE_URL',
    'WORKSCHED_URL',
    'DEV_WORKSCHED_URL',
    'PROD_WORKSCHED_URL',
    'APP_HOST',
    'ERP_HOST',
    'ERP_PORT',
    'WS_HOST',
    'WS_PORT',
    'DB_HOST',
    'DEV_DB_HOST',
    'PROD_DB_HOST',
    'DB_PORT',
    'DEV_DB_PORT',
    'PROD_DB_PORT',
    'DB_NAME',
    'DEV_DB_NAME',
    'PROD_DB_NAME',
    'DB_USER',
    'DEV_DB_USER',
    'PROD_DB_USER',
    'DB_PASS',
    'DB_PASSWORD',
    'DEV_DB_PASSWORD',
    'PROD_DB_PASSWORD',
    'DB_PASSWORD_HEX',
    'TEST_USERNAME',
    'LOGIN_USERNAME',
    'TEST_PASSWORD',
    'LOGIN_PASSWORD',
    'WORKSCHED_USERNAME',
    'WORKSCHED_PASSWORD',
    'IGNORE_HTTPS_ERRORS',
  ];

  for (const key of runtimeKeys) {
    if (process.env[key] !== undefined && String(process.env[key]).trim() !== '') {
      merged[key] = process.env[key];
    }
  }

  const target = String(merged.TARGET_ENV || 'prod').trim().toLowerCase() === 'dev' ? 'dev' : 'prod';
  const prefix = target === 'dev' ? 'DEV_' : 'PROD_';

  const rawBaseUrl = merged.BASE_URL || merged[`${prefix}BASE_URL`] || '';
  const rawWorkschedUrl = merged.WORKSCHED_URL || merged[`${prefix}WORKSCHED_URL`] || '';

  const erpHostOverride = merged.ERP_HOST || merged.APP_HOST || '';
  const wsHostOverride = merged.WS_HOST || merged.APP_HOST || '';

  const baseUrl = applyUrlOverrides(rawBaseUrl, erpHostOverride, merged.ERP_PORT, '');
  let derivedAppHost = '';
  if (baseUrl) {
    try {
      derivedAppHost = new URL(baseUrl).hostname;
    } catch {
      derivedAppHost = '';
    }
  }
  const workschedUrl = applyUrlOverrides(
    rawWorkschedUrl,
    wsHostOverride,
    merged.WS_PORT,
    merged.WS_PORT ? derivedAppHost : ''
  );

  const dbHost = String(merged.DB_HOST || merged[`${prefix}DB_HOST`] || '').trim();
  const dbPort = String(merged.DB_PORT || merged[`${prefix}DB_PORT`] || '3306').trim();
  const dbName = String(merged.DB_NAME || merged[`${prefix}DB_NAME`] || '').trim();
  const dbUser = String(merged.DB_USER || merged[`${prefix}DB_USER`] || '').trim();
  const dbPassRaw =
    merged.DB_PASS ||
    merged.DB_PASSWORD ||
    merged[`${prefix}DB_PASSWORD`] ||
    (merged.DB_PASSWORD_HEX ? Buffer.from(merged.DB_PASSWORD_HEX, 'hex').toString('utf8') : '');

  const resolvedClient = (
    requestedClient ||
    String(merged.CLIENT_CODE || dbName || 'default').trim()
  ).toLowerCase();

  return {
    ...merged,
    CLIENT: resolvedClient,
    CLIENT_CODE: String(merged.CLIENT_CODE || requestedClient || dbName || 'DEFAULT').trim(),
    ACTIVE_ENV_FILE: explicitEnvPath || clientEnvPath || (fs.existsSync(baseDotEnvPath) ? baseDotEnvPath : ''),
    BASE_URL: baseUrl,
    WORKSCHED_URL: workschedUrl,
    DB_HOST: dbHost,
    DB_PORT: dbPort,
    DB_NAME: dbName,
    DB_USER: dbUser,
    DB_PASS: dbPassRaw,
    DB_PASSWORD: dbPassRaw,
  };
}

async function connect() {
  const env = loadEnv();
  if (!env.DB_HOST || !env.DB_NAME) {
    throw new Error(
      'DB_HOST or DB_NAME is not configured. Set them in .env / .env.<client> or pass runtime overrides.'
    );
  }
  const conn = await mysql.createConnection({
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASS || env.DB_PASSWORD || '',
    database: env.DB_NAME,
    charset: 'utf8',
    connectTimeout: 10000,
  });
  const dataKey = String(env.DB_NAME || env.CLIENT || 'default').trim().toLowerCase();
  const dataDir = path.join(ROOT, 'data', dataKey);
  fs.mkdirSync(dataDir, { recursive: true });
  return { conn, env, dataDir, ROOT };
}

module.exports = {
  connect,
  loadEnv,
  resolveClientEnvFile,
  applyUrlOverrides,
  ROOT,
};
