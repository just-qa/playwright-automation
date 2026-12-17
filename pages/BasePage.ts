import { Locator, Page, expect } from '@playwright/test';
import {
  assertNoExtErrorDialog,
  dismissExtMessageBoxIfVisible,
  waitForExtMasksToClear,
} from '../utils/extjsHelpers';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await waitForExtMasksToClear(this.page);
    await assertNoExtErrorDialog(this.page);
  }

  /**
   * Asserts the rendered page contains no raw PHP or SQL error banners.
   */
  async assertNoPhpOrSqlErrors(): Promise<void> {
    await assertNoExtErrorDialog(this.page);

    const bodyText = await this.page.locator('body').innerText();
    const forbiddenPatterns = [
      /Fatal error:/i,
      /Parse error:/i,
      /Uncaught Error:/i,
      /SQLSTATE\[/i,
      /PDOException/i,
      /404 Not Found/i,
    ];

    for (const pattern of forbiddenPatterns) {
      expect(
        bodyText,
        `Unexpected server error matching ${pattern} found in page DOM`
      ).not.toMatch(pattern);
    }
  }

  /**
   * Clicks an ExtJS toolbar/panel button by exact visible text within a container.
   */
  async clickExtButton(scope: Locator, text: string): Promise<void> {
    const exactRegex = new RegExp(`^\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');

    // Prioritize ExtJS toolbar button inner text (`.x-btn-inner`) on visible, non-disabled buttons
    const toolbarBtn = scope
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: exactRegex })
      .first();
    if ((await toolbarBtn.count()) > 0 && (await toolbarBtn.isVisible())) {
      await toolbarBtn.click();
      return;
    }

    // Fallback to accessible role button
    const roleBtn = scope.getByRole('button', { name: exactRegex }).first();
    await expect(roleBtn).toBeVisible({ timeout: 10_000 });
    await roleBtn.click();
  }

  async dismissLicenseOrInfoDialog(): Promise<void> {
    await dismissExtMessageBoxIfVisible(this.page, 'OK', 1_500);
  }
}
