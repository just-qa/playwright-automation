import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { getModuleTitle } from '../utils/modules';
import {
  assertNoExtErrorDialog,
  dismissExtMessageBoxIfVisible,
  waitForExtMasksToClear,
} from '../utils/extjsHelpers';

export type MainModuleKey = string; // any DB-driven module key, e.g. 'human_resource_management'

/**
 * Page Object for the NBS ExtJS Desktop shell (`view.Desktop`, `#MSDesktop`).
 *
 * Supports all 3 UI modes found in `merpDesktop.Desktop`:
 *  1. Classic Desktop (`div.ux-desktop-shortcut` + Start button)
 *  2. Topaz New Desktop (`#<module_key>` icon tiles)
 *  3. Dashboard UI (`#dashboardMainPanel`, `#startButton`, `#mainModules` dataview)
 */
export class DesktopPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigates to `/erp/` using the persisted storageState session and verifies
   * the Desktop shell boots without redirecting back to the Login form.
   */
  async gotoAuthenticatedDesktop(): Promise<void> {
    await this.page.goto('/erp/', { waitUntil: 'domcontentloaded' });

    // Wait for ExtJS Application boot (2s deferred loader + initial auth check)
    const desktopMarker = this.page.locator(
      '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut, #human_resource_management, .erp_login'
    );
    await expect(desktopMarker.first()).toBeVisible({ timeout: 30_000 });

    if (await this.page.locator('.erp_login:visible').isVisible()) {
      throw new Error(
        'Session expired or not authenticated: LoginForm is visible instead of Desktop. ' +
        'Re-run `npm run test:auth` to refresh playwright/.auth/user.json.'
      );
    }

    await dismissExtMessageBoxIfVisible(this.page, 'OK', 2_000);
    await waitForExtMasksToClear(this.page);
    await this.assertNoPhpOrSqlErrors();
  }

  /**
   * Opens a top-level ERP module window (e.g. `#human_resource_management-win`,
   * `#payroll-win`, `#time_management-win`, `#administration-win`).
   */
  async openMainModule(moduleKey: MainModuleKey): Promise<Locator> {
    const winLocator = this.page.locator(`#${moduleKey}-win`);
    const displayName = getModuleTitle(moduleKey);

    // If the window is already open & visible, return it directly
    if (await winLocator.isVisible()) {
      return winLocator;
    }

    // Strategy 1: Dashboard UI hamburger icon (`#startAdvance` -> `<h3>` heading inside `#mainModules`)
    const dashboardHamburger = this.page.locator('#startAdvance:visible');

    // Strategy 2: Classic Desktop shortcut (`div.ux-desktop-shortcut`)
    const classicShortcut = this.page
      .locator('div.ux-desktop-shortcut:visible')
      .filter({ hasText: new RegExp(displayName, 'i') });

    // Strategy 3: Topaz New Desktop panel (`#<moduleKey>`)
    const topazTile = this.page.locator(`#${moduleKey}:visible`);

    if ((await dashboardHamburger.count()) > 0) {
      await dashboardHamburger.first().hover();
      await dashboardHamburger.first().scrollIntoViewIfNeeded();
      await dashboardHamburger.first().click();

      const dashHeading = this.page
        .getByRole('heading', { name: new RegExp(`^\\s*${displayName}\\s*$`, 'i') })
        .or(
          this.page
            .locator('#mainModules div.dataview-multisort-item:visible')
            .filter({ hasText: new RegExp(displayName, 'i') })
        )
        .first();
      await expect(dashHeading).toBeVisible({ timeout: 10_000 });
      await dashHeading.click();
    } else if ((await classicShortcut.count()) > 0) {
      await classicShortcut.first().click();
    } else if ((await topazTile.count()) > 0) {
      await topazTile.first().click();
    } else {
      // Fallback: Classic Start menu button on taskbar
      const startBtn = this.page.locator('.x-btn:visible').filter({ hasText: /^Start\b/i }).first();
      await expect(startBtn).toBeVisible({ timeout: 10_000 });
      await startBtn.click();
      const menuItem = this.page
        .locator('.x-menu-item:visible')
        .filter({ hasText: new RegExp(displayName, 'i') })
        .first();
      await expect(menuItem).toBeVisible({ timeout: 10_000 });
      await menuItem.click();
    }

    await expect(winLocator).toBeVisible({ timeout: 25_000 });
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);

    return winLocator;
  }

  /**
   * Navigates the module window's left `TreeNavigation` (`#<moduleKey>-navigation`)
   * along a folder path (e.g., `['Master Files', 'Departments']`) and returns
   * the opened sub-module center tab panel (`#<subModuleId>`).
   */
  async openSubModule(
    moduleKey: MainModuleKey,
    navPath: string[],
    subModuleId: string
  ): Promise<{ moduleWindow: Locator; tabPanel: Locator }> {
    const moduleWindow = await this.openMainModule(moduleKey);
    const tabPanel = moduleWindow.locator(`#${subModuleId}`);

    // If tab is already open, activate its tab header and return
    if (await tabPanel.isVisible()) {
      return { moduleWindow, tabPanel };
    }

    const navTree = moduleWindow.locator(`#${moduleKey}-navigation`);

    // If the west TreeNavigation panel was auto-collapsed after a previous click, expand it
    if (!(await navTree.isVisible())) {
      const expandPlaceholder = moduleWindow
        .locator('.x-panel-collapsed, .x-region-collapsed-placeholder, [id*="navigation-placeholder"]')
        .first();
      if (await expandPlaceholder.isVisible()) {
        await expandPlaceholder.click();
        await expect(navTree).toBeVisible({ timeout: 10_000 });
      }
    }

    await expect(navTree).toBeVisible({ timeout: 15_000 });

    // Walk down each tree folder node until the leaf item using `.x-tree-node-text`
    for (let i = 0; i < navPath.length; i++) {
      const label = navPath[i];
      const isLeaf = i === navPath.length - 1;
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      const exactNodeText = navTree
        .locator('.x-tree-node-text')
        .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') })
        .first();

      const targetText =
        (await exactNodeText.count()) > 0
          ? exactNodeText
          : navTree
              .locator('.x-tree-node-text')
              .filter({ hasText: new RegExp(escaped, 'i') })
              .first();

      await targetText.scrollIntoViewIfNeeded();
      await expect(targetText).toBeVisible({ timeout: 15_000 });

      if (!isLeaf) {
        const parentRow = targetText.locator('xpath=ancestor::tr[1]');
        const isExpanded = (await parentRow.locator('.x-grid-tree-node-expanded').count()) > 0;
        if (!isExpanded) {
          await targetText.click();
          await this.page.waitForTimeout(300);
        }
      } else {
        await targetText.click();
      }
    }

    await expect(tabPanel).toBeVisible({ timeout: 25_000 });
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);
    await this.assertNoPhpOrSqlErrors();

    return { moduleWindow, tabPanel };
  }
}
