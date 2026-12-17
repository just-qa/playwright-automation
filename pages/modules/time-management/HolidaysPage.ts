import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface HolidayData {
  date: string; // MM/DD/YYYY
  name: string;
  holidayType?: string | RegExp;
  remarks?: string;
}

/**
 * Page Object for Time Management > Master Files > Holidays
 * Source: www/applications/packages/common/src/view/modules/time_management/master_files/holidays/form_holidays.js
 */
export class HolidaysPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'time_management',
      navPath: ['Master Files', 'Holidays'],
      subModuleId: 'holidays',
    });
  }

  async createHoliday(data: HolidayData): Promise<void> {
    await this.clickNew();
    await this.fillField('date', data.date);
    await this.fillField('name', data.name);
    await this.selectCombo('holiday_type_id', data.holidayType);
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
