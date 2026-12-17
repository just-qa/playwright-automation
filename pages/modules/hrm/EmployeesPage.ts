import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface EmployeeData {
  code: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  remarks?: string;
}

/**
 * Page Object for HRM > Master Files > Employees
 * Source: www/applications/packages/common/src/view/modules/human_resource_management/master_files/employees/form_employees.js
 */
export class EmployeesPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'human_resource_management',
      navPath: ['Master Files', 'Employees'],
      subModuleId: 'employees',
    });
  }

  async createEmployee(data: EmployeeData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('last_name', data.lastName);
    await this.fillField('first_name', data.firstName);
    if (data.middleName !== undefined) {
      await this.fillField('middle_name', data.middleName);
    }
    if (data.remarks !== undefined) {
      await this.fillField('remarks', data.remarks);
    }

    // Ensure required sub-tab dropdowns have values if HRM defaultValues are empty
    const compTab = this.moduleWindow
      .locator('.x-tab-bar .x-tab:visible')
      .filter({ hasText: /Compensation/i })
      .first();
    if (await compTab.isVisible()) {
      await compTab.click();
      const payoutInput = this.moduleWindow.locator('input[name="payout_type_id"]:visible').last();
      if ((await payoutInput.count()) > 0 && !(await payoutInput.inputValue()).trim()) {
        await this.selectCombo('payout_type_id');
      }
    }

    const taxTab = this.moduleWindow
      .locator('.x-tab-bar .x-tab:visible')
      .filter({ hasText: /Tax Information/i })
      .first();
    if (await taxTab.isVisible()) {
      await taxTab.click();
      const taxExInput = this.moduleWindow.locator('input[name="tax_exemption_id"]:visible').last();
      if ((await taxExInput.count()) > 0 && !(await taxExInput.inputValue()).trim()) {
        await this.selectCombo('tax_exemption_id');
      }
      const regionInput = this.moduleWindow.locator('input[name="region_id"]:visible').last();
      if ((await regionInput.count()) > 0 && !(await regionInput.inputValue()).trim()) {
        await this.selectCombo('region_id');
      }
    }

    await this.clickSave();
  }

  async updateRemarks(newRemarks: string): Promise<void> {
    await this.clickEdit();
    await this.fillField('remarks', newRemarks);
    await this.clickSave();
  }
}
