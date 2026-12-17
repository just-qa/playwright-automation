// Read-only: export tbl_modules tree + CRUD plan for the current client (.env DB_*).
//   node utils/db-export-modules.cjs
// Writes data/<db>/modules.json, hrm-modules.json, crud-plan.json, crud-plan.md
const fs = require('fs');
const path = require('path');
const { connect } = require('./db.cjs');

// Order used by the crawl: Administration first, then HRM, Time Management, Payroll, the rest.
const ROOT_ORDER = ['administration', 'human_resource_management', 'time_management', 'payroll', 'employee_self_service', 'bundy', 'ebir', 'settings'];

const PERM = new Set(['view','new','edit','open','print','reprint','xlsx','csv','pdf','export','import','export template','void','undo void','post','unpost','approve','disapprove','undo approve','undo disapprove','close','undo close','for approval','delete','spreadsheet','tabs','email','send']);
const isPerm = n => PERM.has(String(n).trim().toLowerCase());
const PROCESS_RE = /\b(process|generate|compute|recompute|upload|migrat\w*|backup|restore|reset|purge|recalculat\w*|sync\w*|import data|mass)\b/i;

// A "screen" = node whose children are permission rows (View/New/Edit/Open/Print...) or a leaf with its own js id.
function capabilities(kidRows) {
  const n = new Set(kidRows.map(k => k.name.trim().toLowerCase()));
  return {
    view: n.has('view') || n.has('open'), create: n.has('new'), edit: n.has('edit'), print: n.has('print') || n.has('reprint'),
    delete: n.has('delete'), void: n.has('void'), post: n.has('post'), approve: n.has('approve') || n.has('for approval'),
    exportable: n.has('export') || n.has('xlsx') || n.has('csv'), importable: n.has('import'),
  };
}

function classify(screen, caps) {
  const p = screen.path;
  const js = screen.js || '';
  if (/audit\s*trail|dashboard/i.test(p)) return ['VIEW', 'Audit trail / dashboard - load only'];
  if (/(^| > )Reports?( > |$)/i.test(p) || /^reports\./i.test(js) || (!caps.create && !caps.edit && caps.print)) return ['REPORT', 'Report - open & verify it loads, no data entry'];
  if (PROCESS_RE.test(screen.name)) return ['PROCESS', 'Batch/destructive process - load only (never auto-executed)'];
  if (caps.post || caps.approve) return ['TRANSACTION', caps.create ? 'Document - create draft > search > edit > verify (NO post/approve/void)' : 'Document without New - load only'];
  if (caps.create && caps.edit) return ['MASTER', 'Master/setup list - full Create > Search > Edit > Verify'];
  if (caps.create || caps.edit) return ['MASTER', 'Partial CRUD (' + (caps.create ? 'New' : 'Edit') + ' only)'];
  return ['LOAD', 'No New/Edit rights in DB - load & verify only'];
}
const rights = c => [c.view&&'V',c.create&&'N',c.edit&&'E',c.print&&'P',c.delete&&'D',c.void&&'X',c.post&&'S',c.approve&&'A'].filter(Boolean).join('');

(async () => {
  const { conn: c, env, dataDir } = await connect();
  const [rows] = await c.query('SELECT *, module_id AS parent_id FROM tbl_modules ORDER BY level, sort_index, id');
  const bkFile = path.join(dataDir, 'inactive-modules-backup.json');
  const wasInactive = new Set(fs.existsSync(bkFile) ? JSON.parse(fs.readFileSync(bkFile, 'utf8')).rows.map(r => r.id) : []);
  rows.forEach(r => { r.originally_inactive = wasInactive.has(r.id) || r.active != 1; });

  const byId = new Map(rows.map(r => [r.id, r]));
  const kids = new Map();
  rows.forEach(r => { if (!kids.has(r.parent_id)) kids.set(r.parent_id, []); kids.get(r.parent_id).push(r); });
  const pathOf = r => { const p = []; let x = r, g = 0; while (x && g++ < 20) { p.unshift(x.caption || x.name); x = byId.get(x.parent_id); } return p; };
  rows.forEach(r => { r.path = pathOf(r).join(' > '); });
  fs.writeFileSync(path.join(dataDir, 'modules.json'), JSON.stringify(rows, null, 2));

  // ---- CRUD plan: every leaf, grouped per desktop window, Administration first
  const rootKey = r => { let x = r, g = 0; while (x.parent_id && byId.get(x.parent_id) && g++ < 20) x = byId.get(x.parent_id); return x; };
  const roots = rows.filter(r => r.level === 1 && r.module && r.module.endsWith('-win'));
  const rank = r => { const i = ROOT_ORDER.indexOf(r.module.replace(/-win$/, '')); return i === -1 ? 999 : i; };
  roots.sort((a, b) => rank(a) - rank(b) || a.sort_index - b.sort_index);

  const plan = [];
  for (const root of roots) {
    const screens = [];
    const walk = id => (kids.get(id) || []).forEach(k => {
      const sub = kids.get(k.id) || [];
      const permKids = sub.filter(s => isPerm(s.name));
      if (permKids.some(s => ['view', 'new', 'edit', 'open', 'print'].includes(s.name.trim().toLowerCase()))) { screens.push({ node: k, caps: capabilities(permKids) }); return; }
      if (sub.length) return walk(k.id);
      if (!isPerm(k.name)) screens.push({ node: k, caps: capabilities([]) });
    });
    walk(root.id);
    plan.push({
      window: root.name, key: root.module.replace(/-win$/, ''), dbId: root.id, originally_inactive: root.originally_inactive,
      modules: screens.map(({ node: l, caps }) => { const [action, reason] = classify(l, caps); return { id: l.id, name: l.name, path: l.path, action, reason, capabilities: caps, js: l.js || null, originally_inactive: l.originally_inactive }; }),
    });
  }
  fs.writeFileSync(path.join(dataDir, 'crud-plan.json'), JSON.stringify(plan, null, 2));
  const tot = {}; plan.forEach(w => w.modules.forEach(m => { tot[m.action] = (tot[m.action] || 0) + 1; }));
  const md = [`# ${env.DB_NAME.toUpperCase()} - CRUD plan (generated from tbl_modules)`, '', `Generated ${new Date().toISOString()} | windows: ${plan.length} | leaf modules: ${plan.reduce((a, w) => a + w.modules.length, 0)}`, '',
    '| Action | Meaning |', '| :-- | :-- |', '| MASTER | full Create > Search > Edit > Verify |', '| TRANSACTION | create draft + search + edit (never post/approve/void) |', '| PROCESS | load only (batch/destructive) |', '| REPORT / VIEW / LOAD | load & verify only |', '', 'Capabilities column: V=view N=new E=edit P=print D=delete X=void S=post A=approve', '',
    `Totals: ${Object.entries(tot).map(([k, v]) => `${k}=${v}`).join(', ')}`, ''];
  for (const w of plan) {
    const cnt = {}; w.modules.forEach(m => { cnt[m.action] = (cnt[m.action] || 0) + 1; });
    md.push(`## ${w.window} (${Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(', ')})`, '', '| Screen | Action | Rights | Orig. inactive | Reason |', '| :-- | :-- | :-- | :-: | :-- |');
    w.modules.forEach(m => md.push(`| ${m.path.replace(/\|/g, '/')} | ${m.action} | ${rights(m.capabilities)} | ${m.originally_inactive ? 'yes' : ''} | ${m.reason} |`));
    md.push('');
  }
  fs.writeFileSync(path.join(dataDir, 'crud-plan.md'), md.join('\n'));

  // HRM-only convenience file (sections -> modules)
  const hrm = roots.find(r => r.module === 'human_resource_management-win');
  if (hrm) {
    const sub = (id, a = []) => { (kids.get(id) || []).forEach(k => { a.push(k); sub(k.id, a); }); return a; };
    const pick = r => ({ id: r.id, parent_id: r.parent_id, level: r.level, name: r.name, caption: r.caption, module: r.module, leaf: r.leaf == 1, active: r.active == 1, originally_inactive: r.originally_inactive, is_report: r.is_report == 1, path: r.path });
    fs.writeFileSync(path.join(dataDir, 'hrm-modules.json'), JSON.stringify({ generated: new Date().toISOString(), root: pick(hrm), sections: (kids.get(hrm.id) || []).map(s => ({ ...pick(s), modules: (kids.get(s.id) || []).map(pick) })), all: sub(hrm.id).map(pick) }, null, 2));
  }

  console.log(`[${env.DB_NAME}] exported ${rows.length} modules (active now ${rows.filter(r => r.active == 1).length}, originally inactive ${rows.filter(r => r.originally_inactive).length})`);
  console.log(`[${env.DB_NAME}] windows: ${plan.map(w => `${w.window}(${w.modules.length})`).join(', ')}`);
  console.log(`[${env.DB_NAME}] actions: ${JSON.stringify(tot)}`);
  console.log(`[${env.DB_NAME}] plan -> ${path.join(dataDir, 'crud-plan.md')}`);
  await c.end();
})().catch(e => { console.error('ERR', e.code, e.message); process.exit(1); });
