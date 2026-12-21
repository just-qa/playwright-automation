// One-shot runner: activate ALL modules -> refresh plan -> full regression -> ALWAYS restore original state.
//   node utils/run-all.cjs [--no-activate] [--headed] [extra playwright args...]
const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const noActivate = args.includes('--no-activate');
const rest = args.filter(a => a !== '--no-activate');
const sh = (cmd, a, extraEnv = {}) =>
  spawnSync(cmd, a, { cwd: ROOT, stdio: 'inherit', shell: true, env: { ...process.env, ...extraEnv } });

let reverted = false;
const revert = () => {
  if (noActivate || reverted) return;
  reverted = true;
  console.log('\n[4/4] Restoring modules to their ORIGINAL active/inactive state...');
  sh('node', ['utils/db-activate-modules.cjs', 'revert']);
};
process.on('SIGINT', () => { revert(); process.exit(130); });
process.on('SIGTERM', () => { revert(); process.exit(143); });

let code = 1;
try {
  if (!noActivate) {
    console.log('[1/4] Activating all modules in staging DB (original state is backed up first)...');
    if (sh('node', ['utils/db-activate-modules.cjs', 'activate']).status !== 0) console.log('[WARN] activation failed - continuing with current module state');
  }
  console.log('[2/4] Refreshing module list + CRUD plan from DB...');
  if (sh('node', ['utils/db-export-modules.cjs']).status !== 0) console.log('[WARN] DB refresh failed - using existing data');
  console.log('[3/4] Running full regression (one login, Administration first)...');
  const isHeaded = rest.includes('--headed') || rest.includes('--debug');
  code = sh(
    'npx',
    ['playwright', 'test', '--project=all-modules', '--workers=1', '--reporter=list', ...rest],
    {
      SKIP_DB_ACTIVATE: '1',
      ...(isHeaded ? { PW_HEADED: '1' } : {}),
    }
  ).status ?? 1;
} finally {
  revert();
}
console.log('\nSummary  : playwright-report/regression-summary.md');
console.log('CRUD plan: data/<client>/crud-plan.md');
process.exit(code);
