import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface LeaveTypeData {
  code: string;
  name: string;
  sortNo?: string;
  remarks?: string;
}

/**
 * Page Object for HRM > Leave Management > Leave Types
 * Source: www/applications/packages/common/src/view/modules/human_resource_management/leave_management/leave_types/form_leave_types.js
 */
export class LeaveTypesPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'human_resource_management',
      navPath: ['Leave Management', 'Leave Types'],
      subModuleId: 'leave_types',
    });
  }

  async createLeaveType(data: LeaveTypeData): Promise<void> {
    await this.clickNew();
    await this.fillField('code', data.code);
    await this.fillField('name', data.name);
    if (data.sortNo !== undefined) {
      await this.fillField('sort_no', data.sortNo);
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
