import { Locator, Page, expect } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';
import { selectExtComboByInput } from '../../../utils/extjsHelpers';

export interface DepartmentData {
  code: string;
  name: string;
  departmentGroup?: boolean | string | RegExp;
  head?: boolean | string | RegExp;
  remarks?: string;
}

/**
 * Page Object for HRM > Master Files > Departments
 * Source: www/applications/packages/common/src/view/modules/human_resource_management/master_files/departments/form_departments.js
 */
export class DepartmentsPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'human_resource_management',
      navPath: ['Master Files', 'Departments'],
      subModuleId: 'departments',
    });
  }

  private async resolveComboInput(candidateNames: string[], labelPattern: RegExp): Promise<Locator> {
    const byName = this.moduleWindow
      .locator(candidateNames.map((n) => `input[name="${n}"]:visible`).join(', '))
      .last();
    if ((await byName.count()) > 0) {
      return byName;
    }

    return this.moduleWindow
      .locator('.x-form-item:visible')
      .filter({
        has: this.moduleWindow.locator('.x-form-item-label, label').filter({ hasText: labelPattern }),
      })
      .last()
      .locator('input:visible')
      .last();
  }

  async selectDepartmentGroup(optionText?: string | RegExp): Promise<string> {
    const input = await this.resolveComboInput(
      ['department_group_id', 'dept_group_id'],
      /Department\s*Group/i
    );
    return selectExtComboByInput(this.page, input, optionText);
  }

  async selectHead(optionText?: string | RegExp): Promise<string> {
    const input = await this.resolveComboInput(
      ['head_employee_id', 'head_id'],
      /^\s*Head\s*:?\s*$/i
    );
    return selectExtComboByInput(this.page, input, optionText);
  }

  async createDepartment(data: DepartmentData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    const descField = this.moduleWindow
      .locator('input[name="name"]:visible, input[name="description"]:visible')
      .last();
    await expect(descField).toBeVisible({ timeout: 10_000 });
    const descFieldName = (await descField.getAttribute('name')) || 'name';
    await this.fillField(descFieldName, data.name);
    if (data.departmentGroup) {
      await this.selectDepartmentGroup(
        typeof data.departmentGroup === 'boolean' ? undefined : data.departmentGroup
      );
    }
    if (data.head) {
      await this.selectHead(typeof data.head === 'boolean' ? undefined : data.head);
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
