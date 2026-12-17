import { test, expect } from '../../fixtures/app.fixture';
import { HolidaysPage } from '../../pages/modules/time-management/HolidaysPage';
import { createAutoTestData, generateFutureHolidayDate } from '../../utils/testData';

test.describe.serial('Time Management - Holidays CRUD', () => {
  const data = createAutoTestData('HOL');
  const holidayDate = generateFutureHolidayDate();

  test('loads list, creates, searches, and edits a Holiday record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const holidaysPage = new HolidaysPage(page);

    // 1. Load & verify list
    await holidaysPage.open();
    serverMonitor.assertNoServerErrors('Holidays list load');

    // 2. Create flow
    await holidaysPage.createHoliday({
      date: holidayDate,
      name: data.name,
      remarks: data.remarks,
    });
    await holidaysPage.closeActiveFormTab();

    // 3. Search & Verify
    await holidaysPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await holidaysPage.openRecordFromList(data.name, data.name);
    await holidaysPage.updateRemarks(data.updatedRemarks);
    await holidaysPage.closeActiveFormTab();

    await holidaysPage.openRecordFromList(data.name, data.name);
    expect(await holidaysPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Holidays CRUD flow');
  });
});
