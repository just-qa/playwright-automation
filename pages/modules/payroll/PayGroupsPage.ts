import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface PayGroupData {
  code: string;
  name: string;
  companyName: string;
  companyAddress: string;
  tin: string;
  sssNo: string;
  philhealthNo: string;
  pagIbigNo: string;
  remarks?: string;
}

/**
 * Page Object for Payroll > Master Files > Pay Groups
 * Includes PENBROTHERS custom overrides!
 * Source: www/applications/customs/penbrothers/applications/modules/payroll/pay_groups/form_pay_groups.js
 */
export class PayGroupsPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'payroll',
      navPath: ['Master Files', 'Pay Groups'],
      subModuleId: 'pay_groups',
    });
  }

  async createPayGroup(data: PayGroupData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('name', data.name);
    if (data.remarks !== undefined) {
      await this.fillField('remarks', data.remarks);
    }

    // PENBROTHERS custom required fields (visible when penbrothers custom override is loaded)
    const companyNameInput = this.moduleWindow.locator('input[name="company_name"]').first();
    if (await companyNameInput.isVisible()) {
      await this.fillField('company_name', data.companyName);
      await this.fillField('company_address', data.companyAddress);
      await this.fillField('tin', data.tin);
      await this.fillField('sss_no', data.sssNo);
      await this.fillField('philhealth_no', data.philhealthNo);
      await this.fillField('pag_ibig_no', data.pagIbigNo);
    }

    // Required comboboxes inside Payroll Settings tab
    await this.selectCombo('pay_cycle_id');
    await this.selectCombo('payroll_factor_id');
    await this.selectCombo('payroll_rate_id');
    await this.selectCombo('nth_month_pay_rule_id');

    await this.clickSave();
  }

  async updateRemarks(newRemarks: string): Promise<void> {
    await this.clickEdit();
    await this.fillField('remarks', newRemarks);
    await this.clickSave();
  }
}
