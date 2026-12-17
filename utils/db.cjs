// Shared DB helper (read .env -> connection, per-client data dir). Credentials never leave .env.
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

const ROOT = path.join(__dirname, '..');

function loadEnv() {
  const envPath = process.env.ENV_FILE ? path.resolve(ROOT, process.env.ENV_FILE) : path.join(ROOT, '.env');
  const raw = dotenv.parse(fs.readFileSync(envPath, 'utf8'));
  const target = (process.env.TARGET_ENV || raw.TARGET_ENV || 'prod').trim().toLowerCase() === 'dev' ? 'dev' : 'prod';
  const prefix = target === 'dev' ? 'DEV_' : 'PROD_';

  return {
    ...raw,
    BASE_URL: (raw.BASE_URL || raw[`${prefix}BASE_URL`] || '').trim().replace(/\/+$/, ''),
    DB_HOST: (raw.DB_HOST || raw[`${prefix}DB_HOST`] || '').trim(),
    DB_PORT: (raw.DB_PORT || raw[`${prefix}DB_PORT`] || '').trim(),
    DB_NAME: (raw.DB_NAME || raw[`${prefix}DB_NAME`] || '').trim(),
    DB_USER: (raw.DB_USER || raw[`${prefix}DB_USER`] || '').trim(),
    DB_PASSWORD: raw.DB_PASSWORD || raw[`${prefix}DB_PASSWORD`] || '',
  };
}

async function connect() {
  const env = loadEnv();
  const password = env.DB_PASSWORD || (env.DB_PASSWORD_HEX ? Buffer.from(env.DB_PASSWORD_HEX, 'hex').toString('utf8') : '');
  const conn = await mysql.createConnection({
    host: env.DB_HOST, port: +env.DB_PORT, user: env.DB_USER,
    password,
    database: env.DB_NAME, charset: 'utf8', connectTimeout: 10000,
  });
  const dataDir = path.join(ROOT, 'data', String(env.DB_NAME).toLowerCase());
  fs.mkdirSync(dataDir, { recursive: true });
  return { conn, env, dataDir, ROOT };
}

module.exports = { connect, loadEnv, ROOT };
