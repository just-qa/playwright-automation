import { test, expect } from '../../fixtures/app.fixture';
import { ShiftSchedulesPage } from '../../pages/modules/time-management/ShiftSchedulesPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Time Management - Shift Schedules CRUD', () => {
  const data = createAutoTestData('SHIFT');

  test('loads list, creates, searches, and edits a Shift Schedule record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const shiftPage = new ShiftSchedulesPage(page);

    // 1. Load & verify list
    await shiftPage.open();
    serverMonitor.assertNoServerErrors('Shift Schedules list load');

    // 2. Create flow
    await shiftPage.createShiftSchedule({
      code: data.code,
      name: data.name,
      workingHours: '8',
      breakHours: '1',
      startTime: '8:00 AM',
      endTime: '5:00 PM',
      remarks: data.remarks,
    });
    await shiftPage.closeActiveFormTab();

    // 3. Search & Verify
    await shiftPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await shiftPage.openRecordFromList(data.name, data.name);
    await shiftPage.updateRemarks(data.updatedRemarks);
    await shiftPage.closeActiveFormTab();

    await shiftPage.openRecordFromList(data.name, data.name);
    expect(await shiftPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Shift Schedules CRUD flow');
  });
});
