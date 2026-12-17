import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { DesktopPage, MainModuleKey } from './DesktopPage';
import {
  assertNoExtErrorDialog,
  dismissExtMessageBoxIfVisible,
  fillExtField,
  getExtFieldValue,
  selectExtComboOption,
  waitForExtMasksToClear,
} from '../utils/extjsHelpers';

export interface ModuleRouteSpec {
  moduleKey: MainModuleKey;
  navPath: string[];
  subModuleId: string;
  /** Exact ExtJS form xtype/class name, e.g., 'form_departments' */
  formTitleHint?: string;
}

/**
 * Reusable Page Object for every standard NBS `MSBase.ListBase` + `MSBase.FormBase` CRUD module.
 *
 * Verified directly from:
 *  - `MSBase.ListBase` (New, Open, Batch Edit toolbar buttons)
 *  - `merpComponents.grid.features.Searching` (`.grid-search` input, `emptyText: 'Type to search'`)
 *  - `MSBase.FormBase` / `FormBaseController` (Save, Cancel, New, Edit, Delete toolbar buttons)
 */
export class ModuleCrudPage extends BasePage {
  protected moduleWindow!: Locator;
  protected listTab!: Locator;
  protected readonly desktop: DesktopPage;

  constructor(
    page: Page,
    public readonly route: ModuleRouteSpec
  ) {
    super(page);
    this.desktop = new DesktopPage(page);
  }

  /**
   * Opens the module from the Desktop and verifies the list grid loads cleanly.
   */
  async open(): Promise<void> {
    const { moduleWindow, tabPanel } = await this.desktop.openSubModule(
      this.route.moduleKey,
      this.route.navPath,
      this.route.subModuleId
    );
    this.moduleWindow = moduleWindow;
    this.listTab = tabPanel;
    await this.verifyListLoaded();
  }

  /**
   * Verifies the ListBase grid view & toolbar rendered without PHP/SQL/ExtJS errors.
   */
  async verifyListLoaded(): Promise<void> {
    await expect(this.listTab).toBeVisible({ timeout: 20_000 });
    const gridView = this.listTab.locator('.x-grid-view, .x-grid-body').first();
    await expect(gridView).toBeVisible({ timeout: 20_000 });
    await waitForExtMasksToClear(this.page);
    await this.assertNoPhpOrSqlErrors();
  }

  /**
   * Returns the currently visible active FormBase panel inside the module window's center tabpanel.
   */
  getActiveForm(): Locator {
    return this.moduleWindow
      .locator('.x-panel-body .x-form-item')
      .locator('xpath=ancestor::div[contains(@class,"x-panel")][.//a[contains(@class,"x-btn") and (.//span[text()="Save"] or .//span[text()="Edit"])]][1]')
      .first();
  }

  /**
   * Returns the main center TabPanel's tab bar inside the module window
   * (first `.x-tab-bar` avoids matching nested sub-tabs inside forms/dashboards).
   */
  protected getMainTabBar(): Locator {
    return this.moduleWindow.locator('.x-tab-bar').first();
  }

  /**
   * Switches back to the module's List tab inside the module window tab bar.
   */
  async switchToListTab(): Promise<void> {
    if (await this.listTab.isVisible()) {
      return;
    }

    const leafTitle = this.route.navPath[this.route.navPath.length - 1];
    const escaped = leafTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tabBar = this.getMainTabBar();

    const exactInner = tabBar
      .locator('.x-tab:visible .x-tab-inner')
      .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') })
      .first();

    if ((await exactInner.count()) > 0 && (await exactInner.isVisible())) {
      await exactInner.click();
    } else {
      const fallbackTab = tabBar
        .locator('.x-tab:visible')
        .filter({ hasText: new RegExp(escaped, 'i') })
        .first();
      await expect(fallbackTab).toBeVisible({ timeout: 10_000 });
      await fallbackTab.click();
    }

    await expect(this.listTab).toBeVisible({ timeout: 15_000 });
    await waitForExtMasksToClear(this.page);
  }

  /**
   * Clicks the `New` toolbar button on the ListBase grid to open a new FormBase tab.
   */
  async clickNew(): Promise<Locator> {
    await this.switchToListTab();
    await this.clickExtButton(this.listTab, 'New');
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);

    // Wait for the Save button of the newly opened FormBase tab to appear
    const saveBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Save\s*$/i })
      .last();
    await expect(saveBtn).toBeVisible({ timeout: 15_000 });

    return this.getActiveForm();
  }

  /**
   * Searches the ListBase grid using the real `merpComponents.grid.features.Searching` input
   * (`.grid-search input`, `placeholder="Type to search"`) and presses Enter.
   */
  async searchInList(query: string): Promise<void> {
    await this.switchToListTab();

    const searchInput = this.listTab
      .locator('.grid-search input, input[placeholder="Type to search"]')
      .first();
    await expect(searchInput).toBeVisible({ timeout: 15_000 });
    await searchInput.click();
    await searchInput.fill('');
    await searchInput.fill(query);
    await searchInput.press('Enter');

    await this.page.waitForTimeout(400);
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);
  }

  /**
   * Returns a locator matching a grid row containing the specified text.
   */
  getGridRow(text: string): Locator {
    return this.listTab
      .locator('.x-grid-view table.x-grid-item, .x-grid-view tr.x-grid-row')
      .filter({ hasText: text })
      .first();
  }

  /**
   * Asserts that a record matching `text` appears in the ListBase grid after searching.
   */
  async expectRecordInList(query: string, expectedRowText?: string): Promise<Locator> {
    await this.searchInList(query);
    const row = this.getGridRow(expectedRowText || query);
    await expect(row).toBeVisible({ timeout: 15_000 });
    return row;
  }

  /**
   * Opens an existing record from the ListBase grid (double-click row -> opens FormBase in view mode).
   */
  async openRecordFromList(query: string, expectedRowText?: string): Promise<Locator> {
    const row = await this.expectRecordInList(query, expectedRowText);
    await row.dblclick();
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);

    // Wait for Edit button on opened FormBase
    const editBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Edit\s*$/i })
      .last();
    await expect(editBtn).toBeVisible({ timeout: 15_000 });
    return this.getActiveForm();
  }

  /**
   * Clicks `Edit` on the currently active FormBase toolbar to switch from `view` to `edit` mode.
   */
  async clickEdit(): Promise<void> {
    const editBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Edit\s*$/i })
      .last();
    await expect(editBtn).toBeVisible({ timeout: 10_000 });
    await editBtn.click();
    await waitForExtMasksToClear(this.page);

    const saveBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Save\s*$/i })
      .last();
    await expect(saveBtn).toBeVisible({ timeout: 10_000 });
  }

  /**
   * Clicks `Save` on the active FormBase toolbar, waits for `route.php` `doSave` response,
   * asserts no validation/server error occurred, and waits until the form returns to `view` mode.
   */
  async clickSave(): Promise<void> {
    const saveBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Save\s*$/i })
      .last();
    await expect(saveBtn).toBeVisible({ timeout: 10_000 });

    const validationAlert = this.page.locator('.x-message-box:visible').filter({
      hasText: /Required field\/s is empty|Warning|Error|Invalid/i,
    });

    const saveRespPromise = this.page.waitForResponse(
      (res) =>
        res.url().includes('route.php') &&
        (res.request().postData()?.includes('doSave') || res.request().method() === 'POST'),
      { timeout: 25_000 }
    );

    await saveBtn.click();

    const outcome = await Promise.race([
      saveRespPromise.then((res) => ({ kind: 'response' as const, res })),
      validationAlert.first().waitFor({ state: 'visible', timeout: 25_000 }).then(() => ({ kind: 'alert' as const })),
    ]);

    if (outcome.kind === 'alert') {
      saveRespPromise.catch(() => {});
      const msg = await validationAlert.first().innerText();
      throw new Error(`Form save blocked by validation dialog:\n${msg}`);
    }

    const saveResponse = outcome.res;

    expect(
      saveResponse.status(),
      `Save request returned HTTP ${saveResponse.status()}`
    ).toBeLessThan(400);

    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);

    // Check if an ExtJS validation or duplicate-key alert popped up
    const alertBox = this.page.locator('.x-message-box:visible').filter({
      hasText: /Warning|Error|Duplicate|Invalid|Required|already exist/i,
    });
    if ((await alertBox.count()) > 0) {
      const msg = await alertBox.first().innerText();
      throw new Error(`Form save rejected by validation/server alert:\n${msg}`);
    }

    // Dismiss any success/info confirmation message box if shown
    await dismissExtMessageBoxIfVisible(this.page, 'OK', 1_500);

    // After onSuccessSaving(), FormBaseController.setMode('view') re-enables/shows Edit
    const editBtn = this.moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Edit\s*$/i })
      .last();
    await expect(editBtn).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Closes the active Form tab in the module's main center tab bar so subsequent searches/opens start cleanly.
   */
  async closeActiveFormTab(): Promise<void> {
    // Only close if the list tab is NOT currently visible (i.e. a form tab is active)
    if (await this.listTab.isVisible()) {
      return;
    }

    const activeTabClose = this.getMainTabBar()
      .locator('.x-tab-active .x-tab-close-btn:visible')
      .first();

    if ((await activeTabClose.count()) > 0 && (await activeTabClose.isVisible())) {
      await activeTabClose.click();
      // If form prompts "Are you sure you want to exit?", confirm Yes
      await dismissExtMessageBoxIfVisible(this.page, 'Yes', 1_000);
      await this.page.waitForTimeout(250);
    }
  }

  /**
   * Helper to fill a text/number/date/textarea field on the active form.
   */
  async fillField(fieldName: string, value: string): Promise<void> {
    await fillExtField(this.moduleWindow, fieldName, value);
  }

  /**
   * Fills a `seriesField` (like `code`) only if editable and not already auto-populated by Series.
   */
  async fillCodeIfManual(code: string): Promise<void> {
    const codeField = this.moduleWindow.locator('input[name="code"]:visible').last();
    await expect(codeField).toBeVisible({ timeout: 10_000 });
    if ((await codeField.isEditable()) && (await codeField.inputValue()).trim() === '') {
      await this.fillField('code', code);
    }
  }

  /**
   * Helper to read a field value from the active form.
   */
  async getFieldValue(fieldName: string): Promise<string> {
    return getExtFieldValue(this.moduleWindow, fieldName);
  }

  /**
   * Helper to pick an option from a combobox on the active form.
   */
  async selectCombo(fieldName: string, optionText?: string | RegExp): Promise<string> {
    return selectExtComboOption(this.page, this.moduleWindow, fieldName, optionText);
  }

  /**
   * Helper to click a sub-tab inside a FormBase (e.g., 'Options', 'Payroll Settings').
   */
  async openFormSubTab(tabTitle: string): Promise<void> {
    const escaped = tabTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const subTab = this.moduleWindow
      .locator('.x-tab-bar .x-tab:visible')
      .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') })
      .last();
    await expect(subTab).toBeVisible({ timeout: 10_000 });
    await subTab.click();
    await this.page.waitForTimeout(200);
  }
}
