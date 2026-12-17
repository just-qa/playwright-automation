import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { getEnvConfig } from './utils/env';

const { baseUrl: baseURL, ignoreHttpsErrors } = getEnvConfig(false);
const isHeaded = process.argv.includes('--headed');
const slowMo = Number.parseInt(process.env.SLOW_MO || '0', 10) || 0;
export const AUTH_FILE = path.resolve(__dirname, 'playwright/.auth/user.json');

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // ExtJS PHP sessions + DB records are safer run sequentially or with low workers
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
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
    ignoreHTTPSErrors: ignoreHttpsErrors,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: {
      slowMo,
    },
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    // DEFAULT: one continuous session over EVERY module from the DB (Administration first). No menu / folder choice.
    {
      name: 'all-modules',
      testMatch: /regression[\\/]full-continuous-regression\.spec\.ts/,
      // Headed: follow the REAL browser window (maximized) so moving/resizing never breaks the ExtJS layout.
      // Headless: fixed 1440x900 for stable, repeatable layout.
      use: isHeaded
        ? { ...devices['Desktop Chrome'], viewport: null, deviceScaleFactor: undefined, launchOptions: { slowMo, args: ['--start-maximized'] } }
        : { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    // Old per-folder CRUD / smoke specs (optional): npm run test:legacy
    {
      name: 'legacy',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
      testIgnore: [/auth\.setup\.ts/, /regression[\\/]/],
    },
  ],
});