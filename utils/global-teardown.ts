import fs from 'fs';
import { DB_ACTIVATION_STATE_FILE } from './global-setup';

interface DbActivateModule {
  revertModules: () => Promise<{
    dbName: string;
    host: string;
    revertedCount: number;
    activeTotal: number;
    inactiveTotal: number;
  }>;
}

/**
 * Playwright globalTeardown:
 * Restores `tbl_modules.active` to its original baseline if `globalSetup`
 * temporarily activated inactive modules for this run.
 */
export default async function globalTeardown(): Promise<void> {
  if (!fs.existsSync(DB_ACTIVATION_STATE_FILE)) {
    return;
  }

  if (process.env.KEEP_MODULES_ACTIVE === '1' || process.env.KEEP_MODULES_ACTIVE === 'true') {
    console.log(
      '[globalTeardown] KEEP_MODULES_ACTIVE=1 is set — leaving modules active. Run `npm run revert:modules` to restore.'
    );
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { revertModules } = require('./db-activate-modules.cjs') as DbActivateModule;

  try {
    await revertModules();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(
      `[globalTeardown] WARNING: Failed to revert modules automatically (${msg}). Run \`npm run revert:modules\` manually.`
    );
  } finally {
    fs.rmSync(DB_ACTIVATION_STATE_FILE, { force: true });
  }
}
