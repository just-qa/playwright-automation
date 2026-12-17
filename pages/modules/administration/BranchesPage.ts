import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface BranchData {
  code: string;
  name: string;
  remarks?: string;
}

/**
 * Page Object for Administration > Branches
 * Source: www/applications/packages/common/src/view/modules/administration/branches/form_branches.js
 */
export class BranchesPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'administration',
      navPath: ['Branches'],
      subModuleId: 'branches',
    });
  }

  async createBranch(data: BranchData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('name', data.name);

    // pcf_revolving_fund is only visible when Accounting module access is enabled
    const pcfField = this.moduleWindow.locator('input[name="pcf_revolving_fund"]').first();
    if (await pcfField.isVisible()) {
      await this.fillField('pcf_revolving_fund', '0');
    }

    if (data.remarks !== undefined) {
      await this.fillField('remarks', data.remarks);
    }

    await this.clickSave();
  }

  async updateRemarks(newRemarks: string): Promise<void> {
    await this.clickEdit();
    await this.fillField('remarks', newRemarks);
    await this.clickSave();
  }
}
