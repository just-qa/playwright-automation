import fs from 'fs';
import path from 'path';
import { Page, expect } from '@playwright/test';
import { DesktopPage } from '../pages/DesktopPage';
import { LoginPage } from '../pages/LoginPage';
import { AutoCrudEngine } from '../pages/AutoCrudEngine';
import { getEnvConfig } from './env';
import {
  dismissExtMessageBoxIfVisible,
  waitForExtMasksToClear,
} from './extjsHelpers';

export const DEFAULT_ESS_PASSWORD = (process.env.WORKSCHED_DEFAULT_PASSWORD || 'passkey1234').trim();

export interface ProvisionedWorkSchedCreds {
  client: string;
  username: string;
  password: string;
  fullName: string;
  employeeCode: string;
  provisionedAt: string;
  essModCount?: number;
  totalEssModules?: number;
}

export interface ExistingWorkSchedEmployeeInfo {
  client: string;
  dbName: string;
  userId: number;
  username: string;
  fullName: string;
  empCode: string;
  userType: string;
  essModCount: number;
  totalEssModules: number;
}

export function getProvisionedCredsPath(): string {
  const env = getEnvConfig(false);
  const slug = (env.client || 'default').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
  return path.resolve(__dirname, `../playwright/.auth/${slug}-worksched-creds.json`);
}

export function getExistingWorkSchedCredsPath(): string {
  const env = getEnvConfig(false);
  const slug = (env.client || 'default').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
  return path.resolve(__dirname, `../playwright/.auth/${slug}-worksched-existing.json`);
}

export function saveProvisionedWorkSchedCreds(creds: ProvisionedWorkSchedCreds): string {
  const filePath = getProvisionedCredsPath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(creds, null, 2), 'utf8');
  return filePath;
}

export function saveExistingWorkSchedCreds(creds: ProvisionedWorkSchedCreds): string {
  const filePath = getExistingWorkSchedCredsPath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(creds, null, 2), 'utf8');
  return filePath;
}

function readCredsFile(filePath: string): ProvisionedWorkSchedCreds | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<ProvisionedWorkSchedCreds>;
    if (!parsed.username || !parsed.password) return null;
    return {
      client: parsed.client || getEnvConfig(false).client,
      username: parsed.username,
      password: parsed.password,
      fullName: parsed.fullName || '',
      employeeCode: parsed.employeeCode || parsed.username,
      provisionedAt: parsed.provisionedAt || '',
      essModCount: parsed.essModCount,
      totalEssModules: parsed.totalEssModules,
    };
  } catch {
    return null;
  }
}

export function loadProvisionedWorkSchedCreds(): ProvisionedWorkSchedCreds | null {
  return readCredsFile(getProvisionedCredsPath());
}

export function loadExistingWorkSchedCreds(): ProvisionedWorkSchedCreds | null {
  return readCredsFile(getExistingWorkSchedCredsPath());
}

/**
 * Discovers an existing active employee in the active client's MySQL DB who
 * already has Administrator / maximum ESS (WorkSched) module permissions.
 */
export async function findExistingFullAccessWorkSchedEmployee(): Promise<ExistingWorkSchedEmployeeInfo | null> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { findBestFullAccessWorkSchedEmployee } = require('./db-worksched-user.cjs') as {
    findBestFullAccessWorkSchedEmployee: () => Promise<ExistingWorkSchedEmployeeInfo | null>;
  };
  return findBestFullAccessWorkSchedEmployee();
}

async function ensureHrisDesktop(page: Page): Promise<DesktopPage> {
  const env = getEnvConfig(true, 'hris');
  const desktopPage = new DesktopPage(page);

  // If already on /erp/ and desktop shell is visible, reuse the open session
  const desktopMarker = page.locator(
    '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management'
  );
  if (page.url().includes('/erp/') && (await desktopMarker.first().isVisible().catch(() => false))) {
    return desktopPage;
  }

  await page.goto(env.erpUrl, { waitUntil: 'domcontentloaded' });
  const readyMarker = page.locator(
    '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management, .erp_login'
  );
  await expect(readyMarker.first()).toBeVisible({ timeout: 30_000 });

  if (await page.locator('.erp_login:visible').isVisible()) {
    const loginPage = new LoginPage(page);
    await loginPage.login(env.username, env.password, env.companyName);
  }

  await dismissExtMessageBoxIfVisible(page, 'OK', 2_000);
  await waitForExtMasksToClear(page, 20_000).catch(() => {});
  return desktopPage;
}

/**
 * Opens `Administration > Security > Password Manager` in HRIS, searches for the
 * newly created employee, extracts their exact `Username` column value, clicks
 * `Reset ESS Password`, confirms the dialog (setting password to `passkey1234`),
 * and persists the credentials for WorkSched automation.
 */
export async function resetEssPasswordInPasswordManager(
  page: Page,
  searchTerms: string | string[],
  password = DEFAULT_ESS_PASSWORD,
  saveTarget: 'provisioned' | 'existing' = 'provisioned'
): Promise<ProvisionedWorkSchedCreds> {
  const env = getEnvConfig(true, 'hris');
  const desktopPage = await ensureHrisDesktop(page);

  const terms = (Array.isArray(searchTerms) ? searchTerms : [searchTerms])
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  if (terms.length === 0) {
    throw new Error('resetEssPasswordInPasswordManager requires at least one employee search term (code or name).');
  }

  const adminWin = await desktopPage.openMainModule('administration');

  try {
    // Expand Security -> click Password Manager inside #administration-navigation
    const navTree = adminWin.locator('#administration-navigation');
    if (!(await navTree.isVisible())) {
      const placeholder = adminWin
        .locator('[id="administration-navigation-placeholder"], .x-region-collapsed-placeholder:visible')
        .first();
      if ((await placeholder.count()) > 0 && (await placeholder.isVisible())) {
        await placeholder.click();
      }
    }
    await expect(navTree).toBeVisible({ timeout: 15_000 });

    const pmNode = navTree
      .locator('.x-tree-node-text')
      .filter({ hasText: /^\s*Password Manager\s*$/i })
      .first();

    if ((await pmNode.count()) === 0 || !(await pmNode.isVisible())) {
      const securityNode = navTree
        .locator('.x-tree-node-text')
        .filter({ hasText: /^\s*Security\s*$/i })
        .first();
      await expect(securityNode, 'Administration > Security node should be visible').toBeVisible({ timeout: 15_000 });
      await securityNode.click();
      await page.waitForTimeout(450);
    }

    await expect(pmNode, 'Administration > Security > Password Manager node should be visible').toBeVisible({
      timeout: 15_000,
    });
    await pmNode.click();
    await page.waitForTimeout(600);
    await waitForExtMasksToClear(page, 20_000).catch(() => {});

    // Wait for Password Manager toolbar ("Reset ESS Password") and grid to load
    const resetEssBtn = adminWin
      .locator('.x-btn:visible')
      .filter({ hasText: /^\s*Reset ESS Password\s*$/i })
      .first();
    await expect(resetEssBtn, 'Reset ESS Password button should be visible in Password Manager').toBeVisible({
      timeout: 20_000,
    });

    const searchInput = adminWin
      .locator('.grid-search input:visible, input[placeholder*="Type to search" i]:visible')
      .first();
    await expect(searchInput, 'Password Manager search input should be visible').toBeVisible({ timeout: 15_000 });

    // Determine exact column indices from ExtJS headers
    const headers = (await adminWin.locator('.x-column-header:visible').allInnerTexts()).map((h) =>
      h.replace(/\s+/g, ' ').trim().toLowerCase()
    );
    const usernameColIdx = headers.findIndex((h) => h === 'username');
    const fullNameColIdx = headers.findIndex((h) => h === 'full name');

    let matchedRow = adminWin.locator('.x-grid-row:visible').first();
    let matchedTerm = '';
    let found = false;

    for (const term of terms) {
      await searchInput.click();
      await searchInput.fill('');
      await searchInput.fill(term);
      await searchInput.press('Enter');
      await page.waitForTimeout(700);
      await waitForExtMasksToClear(page, 15_000).catch(() => {});

      const candidate = adminWin
        .locator('.x-grid-view:visible tr.x-grid-row, .x-grid-view:visible table.x-grid-item')
        .filter({ hasText: term })
        .first();

      if (await candidate.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false)) {
        matchedRow = candidate;
        matchedTerm = term;
        found = true;
        break;
      }
    }

    if (!found) {
      throw new Error(
        `Could not find newly created employee in Administration > Security > Password Manager using search term(s): ${terms.join(', ')}`
      );
    }

    const cells = (await matchedRow.locator('.x-grid-cell-inner').allInnerTexts()).map((c) =>
      c.replace(/\u00a0/g, ' ').trim()
    );

    const extractedUsername =
      (usernameColIdx >= 0 ? cells[usernameColIdx] : cells[1]) ||
      cells.find((c) => c.length > 0 && !/^(yes|no|limited|administrator|not yet sent)$/i.test(c)) ||
      '';
    const extractedFullName = (fullNameColIdx >= 0 ? cells[fullNameColIdx] : cells[2]) || matchedTerm;

    if (!extractedUsername) {
      throw new Error(
        `Matched employee row in Password Manager for "${matchedTerm}", but could not extract Username from cells: ${JSON.stringify(cells)}`
      );
    }

    // Select the employee row checkbox before clicking Reset ESS Password
    const checker = matchedRow.locator('.x-grid-row-checker').first();
    if ((await checker.count()) > 0 && (await checker.isVisible())) {
      await checker.click();
    } else {
      await matchedRow.click();
    }
    await page.waitForTimeout(300);

    // Click Reset ESS Password and confirm dialog(s)
    await resetEssBtn.click();
    await page.waitForTimeout(600);

    let confirmed = false;
    for (let guard = 0; guard < 4; guard++) {
      const msgBox = page.locator('.x-message-box:visible').last();
      if ((await msgBox.count()) === 0) break;

      const boxText = ((await msgBox.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
      const actionBtn = msgBox
        .locator('.x-btn:visible .x-btn-inner')
        .filter({ hasText: /^\s*(Yes|OK|Confirm)\s*$/i })
        .first();

      if ((await actionBtn.count()) === 0) break;
      await actionBtn.click();
      confirmed = true;
      console.log(`[ESS PROVISION] Password Manager dialog handled: "${boxText.slice(0, 140)}"`);
      await page.waitForTimeout(900);
      await waitForExtMasksToClear(page, 15_000).catch(() => {});
    }

    if (!confirmed) {
      await dismissExtMessageBoxIfVisible(page, 'Yes', 1_500);
      await dismissExtMessageBoxIfVisible(page, 'OK', 1_500);
    }

    const creds: ProvisionedWorkSchedCreds = {
      client: env.client,
      username: extractedUsername,
      password,
      fullName: extractedFullName,
      employeeCode: terms[0],
      provisionedAt: new Date().toISOString(),
    };

    const savedPath =
      saveTarget === 'existing'
        ? saveExistingWorkSchedCreds(creds)
        : saveProvisionedWorkSchedCreds(creds);
    console.log(
      `[ESS PROVISION] Reset ESS Password complete -> Username: "${creds.username}" | Password: "${creds.password}" | Full Name: "${creds.fullName}" (saved to ${path.relative(process.cwd(), savedPath)})`
    );

    return creds;
  } finally {
    // Close Administration window cleanly so subsequent tests start on a clean desktop
    const closeBtn = adminWin.locator('> .x-window-header .x-tool-close:visible, .x-window-header .x-tool-close:visible').first();
    if ((await closeBtn.count()) > 0 && (await closeBtn.isVisible())) {
      await closeBtn.click().catch(() => {});
      await dismissExtMessageBoxIfVisible(page, 'Yes', 600);
      await page.waitForTimeout(300);
    }
  }
}

/**
 * End-to-end HRIS -> WorkSched employee provisioning:
 *   1. Creates a new active employee in HRIS (`HRM > Master Files > Employees`)
 *      using the multi-client `AutoCrudEngine` (fills all required fields/tabs dynamically per client)
 *   2. Opens `Administration > Security > Password Manager`
 *   3. Searches for the newly created employee, clicks `Reset ESS Password`, and extracts their `Username`
 *   4. Saves `{ username, password: 'passkey1234' }` so WorkSched tests automatically log in as this employee
 */
export async function createEmployeeAndProvisionWorkSched(
  page: Page
): Promise<ProvisionedWorkSchedCreds> {
  const desktopPage = await ensureHrisDesktop(page);
  const engine = new AutoCrudEngine(page);

  console.log('[ESS PROVISION] Opening HRM > Master Files > Employees to create a new active employee...');
  const hrmWin = await desktopPage.openMainModule('human_resource_management');

  let createdCode = '';
  let createdToken = '';

  try {
    const navTree = await engine.ensureNavExpanded(hrmWin, 'human_resource_management');
    await navTree
      .locator('.x-tree-node-text')
      .first()
      .waitFor({ state: 'visible', timeout: 15_000 })
      .catch(() => {});

    const clicked = await engine.clickTreeLeaf(hrmWin, 'human_resource_management', 'Employees', [
      'Master Files',
      'Employees',
    ]);
    if (!clicked) {
      throw new Error('Could not open HRM > Master Files > Employees in navigation tree.');
    }

    const crudRes = await engine.runAutoCrudOnCurrentTab(hrmWin, 'Employees');
    if (crudRes.status !== 'PASS') {
      throw new Error(`Failed to create employee in HRM > Master Files > Employees: ${crudRes.note}`);
    }

    createdCode = (crudRes.createdCode || '').trim();
    createdToken = (crudRes.createdToken || '').trim();
    console.log(
      `[ESS PROVISION] Created HRIS Employee -> code: "${createdCode || '(auto)'}", searchToken: "${createdToken}"`
    );
  } finally {
    await engine.closeModuleWindow(hrmWin).catch(() => {});
  }

  // Go to Administration > Security > Password Manager -> Reset ESS Password -> capture username + passkey1234
  const searchTerms = [createdCode, createdToken].filter(Boolean);
  return resetEssPasswordInPasswordManager(page, searchTerms, DEFAULT_ESS_PASSWORD);
}
