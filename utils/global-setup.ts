import fs from 'fs';
import path from 'path';

interface DbActivateResult {
  dbName: string;
  host: string;
  backupFile: string;
  activatedCount: number;
  skippedCount: number;
  activatedModules: Array<{ id: number; name: string; level: number; path: string }>;
  activeTotal: number;
  inactiveTotal: number;
}

interface DbActivateModule {
  activateModules: (options?: { all?: boolean }) => Promise<DbActivateResult>;
}

interface DbHelperModule {
  loadEnv: () => Record<string, string>;
}

export const DB_ACTIVATION_STATE_FILE = path.resolve(
  __dirname,
  '../playwright/.auth/db-activated-by-run.json'
);

/**
 * Playwright globalSetup:
 * Safely activates inactive sub-modules inside enabled desktop windows in the
 * local/staging test DB before tests run (backed up first to
 * `data/<db>/inactive-modules-backup.json`).
 *
 * Opt-out / controls:
 *   SKIP_DB_ACTIVATE=1     skip DB activation completely (set automatically by `utils/run-all.cjs`)
 *   KEEP_MODULES_ACTIVE=1  do not auto-revert in globalTeardown (restore manually with `npm run revert:modules`)
 *   ACTIVATE_ALL_WINDOWS=1 pass `--all` (only for full ERP installs where every window is deployed)
 *   REQUIRE_DB_ACTIVATE=1  fail the run if DB activation cannot connect
 */
export default async function globalSetup(): Promise<void> {
  if (process.env.SKIP_DB_ACTIVATE === '1' || process.env.SKIP_DB_ACTIVATE === 'true') {
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { loadEnv } = require('./db.cjs') as DbHelperModule;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { activateModules } = require('./db-activate-modules.cjs') as DbActivateModule;

  let env: Record<string, string>;
  try {
    env = loadEnv();
  } catch {
    console.log('[globalSetup] .env not found — skipping pre-run DB module activation.');
    return;
  }

  if (!env.DB_HOST || !env.DB_NAME) {
    console.log('[globalSetup] DB_HOST / DB_NAME not configured — skipping pre-run DB module activation.');
    return;
  }

  // Clean any stale state file from an interrupted previous run
  if (fs.existsSync(DB_ACTIVATION_STATE_FILE)) {
    fs.rmSync(DB_ACTIVATION_STATE_FILE, { force: true });
  }

  try {
    const forceAll = process.env.ACTIVATE_ALL_WINDOWS === '1';
    const result = await activateModules({ all: forceAll });

    if (result.activatedCount > 0) {
      fs.mkdirSync(path.dirname(DB_ACTIVATION_STATE_FILE), { recursive: true });
      fs.writeFileSync(
        DB_ACTIVATION_STATE_FILE,
        JSON.stringify(
          {
            activatedAt: new Date().toISOString(),
            dbName: result.dbName,
            host: result.host,
            activatedCount: result.activatedCount,
            activatedModules: result.activatedModules,
          },
          null,
          2
        ),
        'utf8'
      );
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('[SAFETY GUARD]')) {
      console.error(`\n${msg}\n[globalSetup] Skipping DB activation for safety.\n`);
      if (process.env.REQUIRE_DB_ACTIVATE === '1') {
        throw err;
      }
      return;
    }

    console.warn(`[globalSetup] WARNING: Could not activate inactive modules in DB (${msg}). Continuing with current DB state.`);
    if (process.env.REQUIRE_DB_ACTIVATE === '1') {
      throw err;
    }
  }
}
