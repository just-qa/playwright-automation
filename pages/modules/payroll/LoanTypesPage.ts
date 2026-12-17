import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface LoanTypeData {
  code: string;
  name: string;
  sortIndex: string;
  remarks?: string;
}

/**
 * Page Object for Payroll > Loan Management > Loan Types
 * Source: www/applications/packages/common/src/view/modules/payroll/loan_management/loan_types/form_loan_types.js
 */
export class LoanTypesPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'payroll',
      navPath: ['Loan Management', 'Loan Types'],
      subModuleId: 'loan_types',
    });
  }

  async createLoanType(data: LoanTypeData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('name', data.name);
    await this.selectCombo('pay_item_group_id');
    await this.fillField('sort_index', data.sortIndex);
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
