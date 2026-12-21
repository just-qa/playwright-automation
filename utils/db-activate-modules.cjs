/**
 * Staging/Test DB helper: temporarily activate / revert modules in `tbl_modules`
 * (ONLY touches `tbl_modules.active`).
 *
 * SAFETY NOTE:
 *   This script mutates `tbl_modules.active` in MySQL and is strictly guarded to
 *   ONLY target local, private-LAN, or explicitly named test/staging/dev/QA
 *   databases. It refuses to run against public hosts or databases whose host or
 *   name looks like production/live unless `CONFIRM_TEST_DB=true` is explicitly set.
 *
 * CLI usage:
 *   node utils/db-activate-modules.cjs activate [--all]
 *     -> backs up original inactive IDs to data/<db>/inactive-modules-backup.json
 *     -> sets active=1 (safe scope: only inactive screens under ALREADY enabled desktop windows; pass --all to force)
 *     -> logs every activated module (id, name, path) so changes are auditable & reversible
 *   node utils/db-activate-modules.cjs revert
 *     -> restores active=0 for the backed-up IDs (backup file is preserved for audit)
 *   node utils/db-activate-modules.cjs status
 */
const fs = require('fs');
const path = require('path');
const { connect } = require('./db.cjs');

const PROD_NAME_RE = /(^|[._-])(prod|production|live)([._-]|$)/i;
const TEST_HOST_KEYWORD_RE = /(local|test|dev|staging|stage|qa|sandbox|uat)/i;

function isPrivateOrLocalHost(host) {
  const h = String(host || '').trim().toLowerCase();
  if (!h) return false;
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local')) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  const m172 = /^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(h);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return TEST_HOST_KEYWORD_RE.test(h);
}

/**
 * Safety guard: ensures DB mutations ONLY run against local/private/test/staging DBs.
 * Throws a descriptive Error if the target looks like a public or production database.
 */
function assertSafeTestDatabase(env) {
  const host = String(env.DB_HOST || '').trim();
  const dbName = String(env.DB_NAME || '').trim();
  const override = String(process.env.CONFIRM_TEST_DB || '').trim().toLowerCase() === 'true';

  if (!host || !dbName) {
    throw new Error(
      '[SAFETY GUARD] DB_HOST or DB_NAME is missing in .env; refusing to modify tbl_modules.'
    );
  }

  const looksLikeProd = PROD_NAME_RE.test(host) || PROD_NAME_RE.test(dbName);
  const isLocalOrPrivate = isPrivateOrLocalHost(host);

  if (looksLikeProd && !override) {
    throw new Error(
      `[SAFETY GUARD] Refusing to mutate tbl_modules on "${host}/${dbName}" because it looks like a production/live database.\n` +
      `This helper is intended ONLY for local/test/staging databases. ` +
      `If this really is an isolated test DB, re-run with CONFIRM_TEST_DB=true.`
    );
  }

  if (!isLocalOrPrivate && !override) {
    throw new Error(
      `[SAFETY GUARD] Refusing to mutate tbl_modules on non-local/non-private host "${host}" (DB: "${dbName}").\n` +
      `Only localhost, RFC1918 private LAN IPs (10.x / 172.16-31.x / 192.168.x), or test/staging/dev hostnames are allowed by default.\n` +
      `If "${host}" is a dedicated test DB, re-run with CONFIRM_TEST_DB=true.`
    );
  }

  if (override && (looksLikeProd || !isLocalOrPrivate)) {
    console.warn(`[SAFETY GUARD] Proceeding on "${host}/${dbName}" because CONFIRM_TEST_DB=true was explicitly set.`);
  }
}

function buildPathMap(allRows) {
  const byId = new Map(allRows.map((r) => [r.id, r]));
  const pathOf = (row) => {
    const parts = [];
    let cur = row;
    let guard = 0;
    while (cur && guard++ < 25) {
      parts.unshift(cur.caption || cur.name);
      cur = byId.get(cur.parent_id);
    }
    return parts.join(' > ');
  };
  return { byId, pathOf };
}

async function activateModules(options = {}) {
  const force = Boolean(options.all);
  const { conn: c, env, dataDir } = await connect();

  try {
    assertSafeTestDatabase(env);
    const backupFile = path.join(dataDir, 'inactive-modules-backup.json');

    const [inactiveRows] = await c.query(
      'SELECT id, name, module, level, module_id FROM tbl_modules WHERE active = 0'
    );
    if (!fs.existsSync(backupFile)) {
      // Never overwrite the first (true original) backup so revert always restores true baseline
      fs.writeFileSync(
        backupFile,
        JSON.stringify({ savedAt: new Date().toISOString(), db: env.DB_NAME, rows: inactiveRows }, null, 2)
      );
      console.log(`[db-activate:${env.DB_NAME}] Backup saved: ${backupFile} (${inactiveRows.length} originally inactive rows)`);
    } else {
      console.log(`[db-activate:${env.DB_NAME}] Backup already exists, preserving original baseline: ${backupFile}`);
    }

    // SAFE SCOPE (default): only activate inactive screens that live inside a desktop window which is ALREADY enabled.
    // Whole windows switched off on this install (e.g. Wizard, POS, Accounting) have no deployed JS/PHP code
    // (e.g. /erp/modules/wizard.js -> 404) and would white-screen the desktop. Pass `all: true` / `--all` to force.
    const [all] = await c.query(
      'SELECT id, name, caption, module, module_id AS parent_id, level, active FROM tbl_modules'
    );
    const { byId, pathOf } = buildPathMap(all);
    const rootOf = (r) => {
      let x = r;
      let g = 0;
      while (x.parent_id && byId.get(x.parent_id) && g++ < 30) x = byId.get(x.parent_id);
      return x;
    };

    const todoRows = all.filter(
      (r) => r.active == 0 && (force || (r.level > 1 && rootOf(r).active == 1))
    );
    const todoIds = todoRows.map((r) => r.id);
    const skipped = inactiveRows.length - todoIds.length;

    const [res] = todoIds.length
      ? await c.query('UPDATE tbl_modules SET active = 1 WHERE id IN (?)', [todoIds])
      : [{ affectedRows: 0 }];

    const activatedList = todoRows.map((r) => ({
      id: r.id,
      name: r.name,
      level: r.level,
      path: pathOf(r),
    }));

    console.log(
      `[db-activate:${env.DB_NAME}] Activated ${res.affectedRows} module(s)` +
        (force ? ' (--all)' : ` (left ${skipped} off: disabled top-level windows not deployed on this install)`)
    );

    if (activatedList.length > 0) {
      console.log(`[db-activate:${env.DB_NAME}] Activated modules (restore anytime via \`npm run revert:modules\`):`);
      for (const item of activatedList) {
        console.log(`  - [#${item.id}] ${item.path}`);
      }
    }

    const [[summary]] = await c.query(
      'SELECT SUM(active=1) active, SUM(active=0) inactive FROM tbl_modules'
    );
    console.log(
      `[db-activate:${env.DB_NAME}] tbl_modules now -> active: ${summary.active}, inactive: ${summary.inactive}`
    );

    return {
      dbName: env.DB_NAME,
      host: env.DB_HOST,
      backupFile,
      activatedCount: res.affectedRows,
      skippedCount: skipped,
      activatedModules: activatedList,
      activeTotal: Number(summary.active),
      inactiveTotal: Number(summary.inactive),
    };
  } finally {
    await c.end();
  }
}

async function revertModules() {
  const { conn: c, env, dataDir } = await connect();

  try {
    assertSafeTestDatabase(env);
    const backupFile = path.join(dataDir, 'inactive-modules-backup.json');

    let revertedCount = 0;
    if (!fs.existsSync(backupFile)) {
      console.log(`[db-activate:${env.DB_NAME}] No backup found at ${backupFile} - nothing to revert`);
    } else {
      const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
      const ids = (backup.rows || []).map((x) => x.id);
      const [res] = ids.length
        ? await c.query('UPDATE tbl_modules SET active = 0 WHERE id IN (?)', [ids])
        : [{ affectedRows: 0 }];
      revertedCount = res.affectedRows;
      console.log(`[db-activate:${env.DB_NAME}] Reverted ${revertedCount} module(s) back to inactive (active = 0)`);
    }

    const [[summary]] = await c.query(
      'SELECT SUM(active=1) active, SUM(active=0) inactive FROM tbl_modules'
    );
    console.log(
      `[db-activate:${env.DB_NAME}] tbl_modules now -> active: ${summary.active}, inactive: ${summary.inactive}`
    );

    return {
      dbName: env.DB_NAME,
      host: env.DB_HOST,
      revertedCount,
      activeTotal: Number(summary.active),
      inactiveTotal: Number(summary.inactive),
    };
  } finally {
    await c.end();
  }
}

async function getModuleStatus() {
  const { conn: c, env } = await connect();
  try {
    const [[summary]] = await c.query(
      'SELECT SUM(active=1) active, SUM(active=0) inactive FROM tbl_modules'
    );
    console.log(
      `[db-activate:${env.DB_NAME}] tbl_modules status (${env.DB_HOST}) -> active: ${summary.active}, inactive: ${summary.inactive}`
    );
    return {
      dbName: env.DB_NAME,
      host: env.DB_HOST,
      activeTotal: Number(summary.active),
      inactiveTotal: Number(summary.inactive),
    };
  } finally {
    await c.end();
  }
}

module.exports = {
  activateModules,
  revertModules,
  getModuleStatus,
  assertSafeTestDatabase,
  isPrivateOrLocalHost,
};

if (require.main === module) {
  (async () => {
    const mode = process.argv[2];
    const forceAll = process.argv.includes('--all');
    if (mode === 'activate') {
      await activateModules({ all: forceAll });
    } else if (mode === 'revert') {
      await revertModules();
    } else if (mode === 'status') {
      await getModuleStatus();
    } else {
      console.log('usage: node utils/db-activate-modules.cjs <activate [--all] | revert | status>');
      process.exitCode = 1;
    }
  })().catch((e) => {
    console.error('[db-activate] ERROR:', e.code || '', e.message);
    process.exit(1);
  });
}
