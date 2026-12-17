import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface ShiftScheduleData {
  code: string;
  name: string;
  workingHours?: string;
  breakHours?: string;
  startTime?: string;
  endTime?: string;
  remarks?: string;
}

/**
 * Page Object for Time Management > Master Files > Shift Schedules
 * Source: www/applications/packages/common/src/view/modules/time_management/master_files/shift_schedules/form_shift_schedules.js
 */
export class ShiftSchedulesPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'time_management',
      navPath: ['Master Files', 'Shift Schedules'],
      subModuleId: 'shift_schedules',
    });
  }

  async createShiftSchedule(data: ShiftScheduleData): Promise<void> {
    await this.clickNew();

    // Select Fixed shift type first so Time In (`start_time`) & Time Out (`end_time`) become visible
    await this.selectCombo('shift_schedule_type_id', /Fixed/i);
    await this.page.waitForTimeout(300);

    if (data.workingHours) {
      await this.fillField('working_hours', data.workingHours);
    }
    if (data.breakHours !== undefined) {
      await this.fillField('break_hours', data.breakHours);
    }
    if (data.startTime) {
      await this.fillField('start_time', data.startTime);
    }
    if (data.endTime) {
      await this.fillField('end_time', data.endTime);
    }

    await this.fillField('code', data.code);
    await this.fillField('name', data.name);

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
