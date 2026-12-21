import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { getEnvConfig } from './utils/env';

const envConfig = getEnvConfig(false);
const baseURL = envConfig.baseUrl || undefined;
const workschedBaseURL = envConfig.workschedUrl || baseURL;
const clientSlug = (envConfig.client || 'default').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();

// Propagate headed detection via process.env so Playwright worker child processes
// (whose process.argv does NOT include --headed) also receive viewport: null.
if (
  process.argv.includes('--headed') ||
  process.argv.includes('--debug') ||
  process.env.PWDEBUG === '1' ||
  process.env.HEADED === '1'
) {
  process.env.PW_HEADED = '1';
}
const isHeaded = process.env.PW_HEADED === '1';
const slowMo = Number.parseInt(process.env.SLOW_MO || '0', 10) || 0;

// Per-client storageState paths so switching clients never leaks sessions across environments
export const AUTH_FILE = path.resolve(__dirname, `playwright/.auth/${clientSlug}-hris.json`);
export const WORKSCHED_AUTH_FILE = path.resolve(__dirname, `playwright/.auth/${clientSlug}-worksched.json`);

const { viewport: _v, deviceScaleFactor: _d, ...desktopChromeNoViewport } = devices['Desktop Chrome'];
const browserUse = isHeaded
  ? {
      ...desktopChromeNoViewport,
      viewport: null as null,
      launchOptions: {
        slowMo,
        args: ['--start-maximized'],
      },
    }
  : {
      ...devices['Desktop Chrome'],
      viewport: { width: 1440, height: 900 },
      launchOptions: {
        slowMo,
      },
    };

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // Sequential execution: safe for ExtJS/PHP sessions + clear VS Code Testing sidebar status
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Strictly 1 worker so each module clearly shows spinner / pass / fail in VS Code
  globalSetup: require.resolve('./utils/global-setup'),
  globalTeardown: require.resolve('./utils/global-teardown'),
  timeout: 90_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL,
    ignoreHTTPSErrors: envConfig.ignoreHttpsErrors,
    viewport: isHeaded ? null : { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: isHeaded
      ? { slowMo, args: ['--start-maximized'] }
      : { slowMo },
  },
  projects: [
    // 1. HRIS authentication setup (logs in once per client and saves storageState)
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: {
        ...browserUse,
        baseURL,
      },
    },
    // 2. HRIS auto-generated per-module smoke/CRUD specs (`tests/SmokeTesting/<Category>/<Prefix>-<Module>.spec.ts`)
    // CONTINUOUS: uses the worker-scoped `hrisPage` fixture (ONE browser, ONE login, same tab for all modules),
    // so it does NOT depend on the separate `setup` project (which would open an extra browser window).
    {
      name: 'hris',
      testMatch: /SmokeTesting[\\/].*\.spec\.ts/,
      timeout: 180_000,
      use: {
        ...browserUse,
        baseURL,
      },
    },
    // 3. WorkSched authentication setup (logs in once per client and saves storageState)
    {
      name: 'worksched-setup',
      testMatch: /worksched\.setup\.ts/,
      use: {
        ...browserUse,
        baseURL: workschedBaseURL,
      },
    },
    // 4. WorkSched module specs (`tests/WorkSched/WS-*.spec.ts`) — independently runnable from HRIS
    // CONTINUOUS: uses the worker-scoped `wsPage` fixture (ONE browser, ONE login, same Flutter tab for all modules).
    {
      name: 'worksched',
      testMatch: /WorkSched[\\/].*\.spec\.ts/,
      timeout: 120_000,
      use: {
        ...browserUse,
        baseURL: workschedBaseURL,
      },
    },
    // 5. Multi-step E2E flows (`tests/E2ETesting/`)
    {
      name: 'e2e',
      testMatch: /E2ETesting[\\/].*\.spec\.ts/,
      timeout: 180_000,
      use: {
        ...browserUse,
        baseURL,
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
    // 6. Client-specific custom overrides (`tests/custom/<client>/`)
    {
      name: 'custom',
      testMatch: /custom[\\/].*\.spec\.ts/,
      timeout: 180_000,
      use: {
        ...browserUse,
        baseURL,
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
    },
    // 7. Continuous single-session regression over EVERY HRIS module (`tests/regression/`)
    {
      name: 'all-modules',
      testMatch: /regression[\\/]full-continuous-regression\.spec\.ts/,
      use: {
        ...browserUse,
        baseURL,
      },
    },
    // 8. Existing manual/custom specs (kept separate from SmokeTesting / WorkSched / E2ETesting / custom)
    {
      name: 'legacy',
      use: {
        ...browserUse,
        baseURL,
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
      testIgnore: [
        /auth\.setup\.ts/,
        /worksched\.setup\.ts/,
        /regression[\\/]/,
        /SmokeTesting[\\/]/,
        /WorkSched[\\/]/,
        /E2ETesting[\\/]/,
        /custom[\\/]/,
      ],
    },
  ],
});
