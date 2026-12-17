import { test, expect } from '../../fixtures/app.fixture';
import { LeaveTypesPage } from '../../pages/modules/hrm/LeaveTypesPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('HRM - Leave Types CRUD', () => {
  const data = createAutoTestData('LVTYPE');

  test('loads list, creates, searches, and edits a Leave Type record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const leaveTypesPage = new LeaveTypesPage(page);

    // 1. Load & verify list
    await leaveTypesPage.open();
    serverMonitor.assertNoServerErrors('Leave Types list load');

    // 2. Create flow
    await leaveTypesPage.createLeaveType({
      code: data.code,
      name: data.name,
      sortNo: '99',
      remarks: data.remarks,
    });
    await leaveTypesPage.closeActiveFormTab();

    // 3. Search & Verify
    await leaveTypesPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await leaveTypesPage.openRecordFromList(data.name, data.name);
    await leaveTypesPage.updateRemarks(data.updatedRemarks);
    await leaveTypesPage.closeActiveFormTab();

    await leaveTypesPage.openRecordFromList(data.name, data.name);
    expect(await leaveTypesPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Leave Types CRUD flow');
  });
});
