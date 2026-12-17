import { test, expect } from '../../fixtures/app.fixture';
import { BankTransferSftpSetupPage } from '../../pages/modules/administration/BankTransferSftpSetupPage';

test.describe('Administration - Bank Transfer SFTP Setup (PENBROTHERS Custom)', () => {
  test('loads singleton SFTP setup form cleanly and verifies all custom fields are accessible', async ({
    page,
    desktopPage,
    serverMonitor,
  }) => {
    // Check whether the custom SFTP module is enabled in this environment's Security menu
    const adminWin = await desktopPage.openMainModule('administration');
    const navTree = adminWin.locator('#administration-navigation');
    const securityNode = navTree.locator('.x-tree-node-text').filter({ hasText: /^\s*Security\s*$/i }).first();
    await expect(securityNode).toBeVisible({ timeout: 15_000 });
    const secRow = securityNode.locator('xpath=ancestor::tr[1]');
    if ((await secRow.locator('.x-grid-tree-node-expanded').count()) === 0) {
      await securityNode.click();
      await page.waitForTimeout(400);
    }

    const sftpNode = navTree.locator('.x-tree-node-text').filter({ hasText: /Bank Transfer SFTP Setup/i });
    test.skip(
      (await sftpNode.count()) === 0,
      'PENBROTHERS custom module "Bank Transfer SFTP Setup" is not enabled in Administration > Security on this staging DB.'
    );

    const sftpPage = new BankTransferSftpSetupPage(page);

    // 1. Load PENBROTHERS custom FormManualBase module
    await sftpPage.open();

    // 2. Verify fields load cleanly without PHP/SQL errors
    const config = await sftpPage.readCurrentConfig();
    expect(typeof config.server).toBe('string');
    expect(typeof config.port).toBe('string');
    expect(typeof config.username).toBe('string');
    expect(typeof config.uploadDirectory).toBe('string');

    serverMonitor.assertNoServerErrors('Bank Transfer SFTP Setup');
  });
});
