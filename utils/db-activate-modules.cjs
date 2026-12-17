// Staging DB helper: activate / revert modules in tbl_modules (ONLY touches tbl_modules.active).
//   node utils/db-activate-modules.cjs activate  -> backs up inactive ids to data/<db>/inactive-modules-backup.json, sets active=1
//   node utils/db-activate-modules.cjs revert    -> restores active=0 for the backed-up ids (backup file kept for audit)
//   node utils/db-activate-modules.cjs status
const fs = require('fs');
const path = require('path');
const { connect } = require('./db.cjs');

(async () => {
  const mode = process.argv[2];
  const { conn: c, env, dataDir } = await connect();
  const BACKUP = path.join(dataDir, 'inactive-modules-backup.json');

  if (mode === 'activate') {
    const [rows] = await c.query('SELECT id, name, module, level, module_id FROM tbl_modules WHERE active = 0');
    if (!fs.existsSync(BACKUP)) { // never overwrite the first (true original) backup
      fs.writeFileSync(BACKUP, JSON.stringify({ savedAt: new Date().toISOString(), db: env.DB_NAME, rows }, null, 2));
      console.log(`[${env.DB_NAME}] backup saved: ${BACKUP} (${rows.length} rows)`);
    } else console.log(`[${env.DB_NAME}] backup already exists, keeping original: ${BACKUP}`);
    // SAFE SCOPE (default): only activate inactive screens that live inside a desktop window which is ALREADY enabled.
    // Whole windows that are switched off on this install (e.g. Wizard, POS, Accounting) have no deployed code
    // (e.g. /erp/modules/wizard.js -> 404) and would white-screen the desktop. Use `activate --all` to force everything.
    const [all] = await c.query('SELECT id, module_id AS parent_id, level, active FROM tbl_modules');
    const byId = new Map(all.map(r => [r.id, r]));
    const rootOf = r => { let x = r, g = 0; while (x.parent_id && byId.get(x.parent_id) && g++ < 30) x = byId.get(x.parent_id); return x; };
    const force = process.argv.includes('--all');
    const todo = all.filter(r => r.active == 0 && (force || (r.level > 1 && rootOf(r).active == 1))).map(r => r.id);
    const skipped = rows.length - todo.length;
    const [r] = todo.length ? await c.query('UPDATE tbl_modules SET active = 1 WHERE id IN (?)', [todo]) : [{ affectedRows: 0 }];
    console.log(`[${env.DB_NAME}] activated rows: ${r.affectedRows}` + (force ? ' (--all)' : ` (left ${skipped} off: whole windows that are disabled on this install)`));  } else if (mode === 'revert') {
    if (!fs.existsSync(BACKUP)) { console.log(`[${env.DB_NAME}] no backup found - nothing to revert`); }
    else {
      const b = JSON.parse(fs.readFileSync(BACKUP, 'utf8'));
      const ids = b.rows.map(x => x.id);
      const [r] = ids.length ? await c.query('UPDATE tbl_modules SET active = 0 WHERE id IN (?)', [ids]) : [{ affectedRows: 0 }];
      console.log(`[${env.DB_NAME}] reverted rows:`, r.affectedRows);
    }
  } else if (mode !== 'status') { console.log('usage: activate | revert | status'); }

  const [[s]] = await c.query('SELECT SUM(active=1) active, SUM(active=0) inactive FROM tbl_modules');
  console.log(`[${env.DB_NAME}] tbl_modules now -> active: ${s.active}, inactive: ${s.inactive}`);
  await c.end();
})().catch(e => { console.error('ERR', e.code, e.message); process.exit(1); });
