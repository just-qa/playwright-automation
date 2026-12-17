import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface PositionData {
  code: string;
  name: string;
  level: string;
  remarks?: string;
}

/**
 * Page Object for HRM > Master Files > Positions
 * Source: www/applications/packages/common/src/view/modules/human_resource_management/master_files/positions/form_positions.js
 */
export class PositionsPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'human_resource_management',
      navPath: ['Master Files', 'Positions'],
      subModuleId: 'positions',
    });
  }

  async createPosition(data: PositionData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('name', data.name);
    await this.fillField('level', data.level);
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
