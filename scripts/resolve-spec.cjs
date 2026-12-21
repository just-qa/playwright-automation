#!/usr/bin/env node
/**
 * Small helper used by `run-regression.bat` to:
 *   1. Print the resolved runtime client config (`--print-env`)
 *   2. Resolve a partial or full `.spec.ts` query to `<relativePath>|<playwrightProject>`
 */
const fs = require('fs');
const path = require('path');
const { loadEnv, ROOT } = require('../utils/db.cjs');

const arg = process.argv[2] || '';

if (arg === '--print-env') {
  const e = loadEnv();
  const relEnv = e.ACTIVE_ENV_FILE ? path.relative(ROOT, e.ACTIVE_ENV_FILE) : '(none)';
  console.log(`  Client        : ${e.CLIENT}`);
  console.log(`  Env File      : ${relEnv}`);
  console.log(`  HRIS URL      : ${e.BASE_URL || '(unset)'}`);
  console.log(`  WorkSched URL : ${e.WORKSCHED_URL || '(unset)'}`);
  console.log(`  Shared MySQL  : ${e.DB_HOST || '(unset)'}:${e.DB_PORT || '3306'}/${e.DB_NAME || '(unset)'}`);
  process.exit(0);
}

const query = arg.trim().replace(/\\/g, '/');
if (!query) process.exit(0);

const testsDir = path.join(ROOT, 'tests');
const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.spec.ts')) {
      out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
    }
  }
  return out;
};

const all = walk(testsDir);
const ql = query.toLowerCase();
const hit =
  all.find((f) => f.toLowerCase() === ql) ||
  all.find((f) => path.basename(f).toLowerCase() === ql) ||
  all.find((f) => path.basename(f).toLowerCase() === `${ql}.spec.ts`) ||
  all.find((f) => f.toLowerCase().includes(ql));

if (!hit) process.exit(0);

let project = 'legacy';
if (/^tests\/SmokeTesting\//i.test(hit)) project = 'hris';
else if (/^tests\/WorkSched\//i.test(hit)) project = 'worksched';
else if (/^tests\/E2ETesting\//i.test(hit)) project = 'e2e';
else if (/^tests\/custom\//i.test(hit)) project = 'custom';
else if (/^tests\/regression\//i.test(hit)) project = 'all-modules';

console.log(`${hit}|${project}`);
