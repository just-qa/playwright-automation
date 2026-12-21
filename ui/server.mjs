import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const INDEX_HTML_PATH = path.join(__dirname, 'index.html');
const PORT = Number(process.env.QA_UI_PORT || 4173);

const TEST_SUITES = [
  { id: 'continuous-all', group: 'Continuous Full Regression', name: 'NON-STOP ALL MODULES + AUTO-CRUD (Single Browser Session)', file: 'tests/regression/full-continuous-regression.spec.ts', noDeps: true },
  { id: 'setup', group: 'Authentication', name: 'Global Auth Setup (Login & Save Session)', file: 'tests/auth.setup.ts', isSetup: true },
  { id: 'smoke', group: 'Smoke', name: 'All 16 Core Modules Navigation & Error Check', file: 'tests/smoke/modules-navigation.spec.ts' },
  { id: 'hrm-departments', group: 'HRM', name: 'Departments (CRUD)', file: 'tests/hrm/departments.spec.ts' },
  { id: 'hrm-positions', group: 'HRM', name: 'Positions (CRUD)', file: 'tests/hrm/positions.spec.ts' },
  { id: 'hrm-leave-types', group: 'HRM', name: 'Leave Types (CRUD)', file: 'tests/hrm/leave-types.spec.ts' },
  { id: 'hrm-employees', group: 'HRM', name: 'Employees (CRUD)', file: 'tests/hrm/employees.spec.ts' },
  { id: 'tm-holidays', group: 'Time Management', name: 'Holidays (CRUD)', file: 'tests/time-management/holidays.spec.ts' },
  { id: 'tm-shifts', group: 'Time Management', name: 'Shift Schedules (CRUD)', file: 'tests/time-management/shift-schedules.spec.ts' },
  { id: 'pay-groups', group: 'Payroll', name: 'Pay Groups (PENBROTHERS Custom CRUD)', file: 'tests/payroll/pay-groups.spec.ts' },
  { id: 'pay-earnings', group: 'Payroll', name: 'Earnings (CRUD)', file: 'tests/payroll/earnings.spec.ts' },
  { id: 'pay-deductions', group: 'Payroll', name: 'Deductions (CRUD)', file: 'tests/payroll/deductions.spec.ts' },
  { id: 'pay-allowances', group: 'Payroll', name: 'Allowances (CRUD)', file: 'tests/payroll/allowances.spec.ts' },
  { id: 'pay-loans', group: 'Payroll', name: 'Loan Types (CRUD)', file: 'tests/payroll/loan-types.spec.ts' },
  { id: 'adm-branches', group: 'Administration', name: 'Branches (CRUD)', file: 'tests/administration/branches.spec.ts' },
  { id: 'adm-users', group: 'Administration', name: 'Users (CRUD)', file: 'tests/administration/users.spec.ts' },
  { id: 'adm-sftp', group: 'Administration', name: 'Bank Transfer SFTP Setup (PENBROTHERS Custom)', file: 'tests/administration/bank-transfer-sftp-setup.spec.ts' },
];

let activeProc = null;
const sseClients = new Set();

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    res.write(payload);
  }
}

function readEnvFile() {
  const result = {
    BASE_URL: 'http://192.168.8.21:37222',
    CLIENT_CODE: 'PENBROTHERS',
    TEST_USERNAME: '',
    TEST_PASSWORD: '',
    COMPANY_NAME: '',
    IGNORE_HTTPS_ERRORS: 'true',
  };
  if (!fs.existsSync(ENV_PATH)) return result;
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1);
    }
    if (key in result) result[key] = val;
  }
  return result;
}

function writeEnvFile(cfg) {
  const safePass = (cfg.TEST_PASSWORD || '').replace(/'/g, '');
  const managed = new Map([
    ['BASE_URL', (cfg.BASE_URL || '').trim()],
    ['CLIENT_CODE', (cfg.CLIENT_CODE || 'PENBROTHERS').trim()],
    ['TEST_USERNAME', (cfg.TEST_USERNAME || '').trim()],
    ['TEST_PASSWORD', `'${safePass}'`],
    ['IGNORE_HTTPS_ERRORS', cfg.IGNORE_HTTPS_ERRORS === 'false' ? 'false' : 'true'],
  ]);
  if (cfg.COMPANY_NAME && cfg.COMPANY_NAME.trim()) {
    managed.set('COMPANY_NAME', cfg.COMPANY_NAME.trim());
  }

  // Preserve any unmanaged keys (e.g., DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD)
  const existingLines = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/) : [];
  const seen = new Set();
  const out = [];
  for (const line of existingLines) {
    const trimmed = line.trim();
    const eq = trimmed.indexOf('=');
    if (!trimmed || trimmed.startsWith('#') || eq === -1) {
      if (trimmed) out.push(line);
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    if (managed.has(key)) {
      out.push(`${key}=${managed.get(key)}`);
      seen.add(key);
    } else if (key === 'COMPANY_NAME' && !(cfg.COMPANY_NAME && cfg.COMPANY_NAME.trim())) {
      // Omit cleared COMPANY_NAME
    } else {
      out.push(line);
    }
  }
  for (const [key, val] of managed) {
    if (!seen.has(key)) out.push(`${key}=${val}`);
  }
  fs.writeFileSync(ENV_PATH, out.join('\n') + '\n', 'utf8');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function runPlaywrightCommand(args, envOverrides = {}) {
  if (activeProc) {
    return { started: false, error: 'A Playwright test run is already in progress.' };
  }

  const isWin = process.platform === 'win32';
  const cmd = isWin ? 'npx.cmd' : 'npx';

  broadcast('run-start', { command: `npx ${args.join(' ')}`, timestamp: new Date().toISOString() });

  activeProc = spawn(cmd, args, {
    cwd: ROOT_DIR,
    shell: isWin,
    env: { ...process.env, FORCE_COLOR: '0', ...envOverrides },
  });

  activeProc.stdout.on('data', (chunk) => {
    broadcast('log', { stream: 'stdout', text: chunk.toString() });
  });

  activeProc.stderr.on('data', (chunk) => {
    broadcast('log', { stream: 'stderr', text: chunk.toString() });
  });

  activeProc.on('close', (code) => {
    broadcast('run-end', { code: code ?? 1, timestamp: new Date().toISOString() });
    activeProc = null;
  });

  activeProc.on('error', (err) => {
    broadcast('log', { stream: 'stderr', text: `Process error: ${err.message}\n` });
    broadcast('run-end', { code: 1, timestamp: new Date().toISOString() });
    activeProc = null;
  });

  return { started: true };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
    if (req.method === 'GET' && url.pathname === '/') {
      const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    if (req.method === 'GET' && url.pathname === '/api/state') {
      const env = readEnvFile();
      const authExists = fs.existsSync(path.join(ROOT_DIR, 'playwright/.auth/user.json'));
      const reportExists = fs.existsSync(path.join(ROOT_DIR, 'playwright-report/index.html'));
      return sendJson(res, 200, {
        running: !!activeProc,
        suites: TEST_SUITES,
        authExists,
        reportExists,
        env: {
          ...env,
          HAS_PASSWORD: Boolean(env.TEST_PASSWORD),
          TEST_PASSWORD: '', // never expose saved password to browser DOM
        },
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write(`event: connected\ndata: ${JSON.stringify({ running: !!activeProc })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/env') {
      const body = await readJsonBody(req);
      const existing = readEnvFile();
      writeEnvFile({
        BASE_URL: body.BASE_URL ?? existing.BASE_URL,
        CLIENT_CODE: body.CLIENT_CODE ?? existing.CLIENT_CODE,
        TEST_USERNAME: body.TEST_USERNAME ?? existing.TEST_USERNAME,
        TEST_PASSWORD: body.TEST_PASSWORD ? body.TEST_PASSWORD : existing.TEST_PASSWORD,
        COMPANY_NAME: body.COMPANY_NAME ?? existing.COMPANY_NAME,
        IGNORE_HTTPS_ERRORS: body.IGNORE_HTTPS_ERRORS ?? existing.IGNORE_HTTPS_ERRORS,
      });
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/ping') {
      const env = readEnvFile();
      const target = `${env.BASE_URL.replace(/\/+$/, '')}/erp/`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch(target, { signal: controller.signal });
        clearTimeout(timer);
        return sendJson(res, 200, { ok: resp.ok, status: resp.status, url: target });
      } catch (err) {
        return sendJson(res, 200, { ok: false, status: 0, url: target, error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/run') {
      const body = await readJsonBody(req);
      const selectedIds = Array.isArray(body.suiteIds) ? body.suiteIds : [];
      const headed = body.headed !== false;
      const slowMo = Math.max(0, Number.parseInt(String(body.slowMo ?? 300), 10) || 0);

      let args;
      if (body.mode === 'auth') {
        args = ['playwright', 'test', '--project=setup', '--workers=1', '--reporter=list'];
      } else if (body.mode === 'continuous') {
        args = [
          'playwright',
          'test',
          'tests/regression/full-continuous-regression.spec.ts',
          '--project=all-modules',
          '--workers=1',
          '--reporter=list',
        ];
      } else {
        const files = TEST_SUITES
          .filter((s) => !s.isSetup && (selectedIds.length === 0 || selectedIds.includes(s.id)))
          .map((s) => s.file);

        if (files.length === 0) {
          return sendJson(res, 400, { error: 'Please select at least one module test.' });
        }
        args = ['playwright', 'test', ...files, '--workers=1', '--reporter=list'];
      }

      if (headed) args.push('--headed');

      const result = runPlaywrightCommand(args, {
        SLOW_MO: String(slowMo),
        PW_HEADED: headed ? '1' : '0',
      });
      return sendJson(res, result.started ? 200 : 409, result);
    }

    if (req.method === 'POST' && url.pathname === '/api/stop') {
      if (activeProc) {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', String(activeProc.pid), '/f', '/t']);
        } else {
          activeProc.kill('SIGTERM');
        }
        broadcast('log', { stream: 'stderr', text: '\n[UI] Test run stopped by user.\n' });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/open-report') {
      const isWin = process.platform === 'win32';
      spawn(isWin ? 'npx.cmd' : 'npx', ['playwright', 'show-report'], {
        cwd: ROOT_DIR,
        shell: isWin,
        detached: true,
        stdio: 'ignore',
      }).unref();
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/open-pw-ui') {
      const isWin = process.platform === 'win32';
      spawn(isWin ? 'npx.cmd' : 'npx', ['playwright', 'test', '--ui'], {
        cwd: ROOT_DIR,
        shell: isWin,
        detached: true,
        stdio: 'ignore',
      }).unref();
      return sendJson(res, 200, { ok: true });
    }

    res.writeHead(404);
    res.end('Not Found');
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`PENBROTHERS HRIS QA Dashboard running at http://localhost:${PORT}`);
});
