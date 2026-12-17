import { Page, expect } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';
import { waitForExtMasksToClear } from '../../../utils/extjsHelpers';

/**
 * Page Object for PENBROTHERS Custom Module:
 * Administration > Security > Bank Transfer SFTP Setup
 *
 * Source:
 *   www/applications/customs/penbrothers/applications/modules/administration/bank_transfer_sftp_setup/form_sftp_setup.js
 *
 * Note: This module extends `MSBase.FormManualBase` (singleton configuration form in `view` mode with `Edit`/`Save`).
 * Exact fields: `server`, `port`, `sftp_username`, `sftp_password`, `upload_directory`.
 */
export class BankTransferSftpSetupPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'administration',
      navPath: ['Security', 'Bank Transfer SFTP Setup'],
      subModuleId: 'bank_transfer_sftp_setup',
    });
  }

  override async verifyListLoaded(): Promise<void> {
    await expect(this.listTab).toBeVisible({ timeout: 20_000 });
    await expect(this.listTab.locator('input[name="server"]').first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.listTab.locator('input[name="port"]').first()).toBeVisible();
    await expect(this.listTab.locator('input[name="sftp_username"]').first()).toBeVisible();
    await expect(this.listTab.locator('input[name="sftp_password"]').first()).toBeVisible();
    await expect(this.listTab.locator('input[name="upload_directory"]').first()).toBeVisible();
    await waitForExtMasksToClear(this.page);
    await this.assertNoPhpOrSqlErrors();
  }

  async readCurrentConfig() {
    return {
      server: await this.getFieldValue('server'),
      port: await this.getFieldValue('port'),
      username: await this.getFieldValue('sftp_username'),
      uploadDirectory: await this.getFieldValue('upload_directory'),
    };
  }
}
