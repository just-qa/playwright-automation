import { test, expect } from '../../fixtures/app.fixture';
import { PositionsPage } from '../../pages/modules/hrm/PositionsPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('HRM - Positions CRUD', () => {
  const data = createAutoTestData('POS');

  test('loads list, creates, searches, and edits a Position record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const positionsPage = new PositionsPage(page);

    // 1. Load & verify list
    await positionsPage.open();
    serverMonitor.assertNoServerErrors('Positions list load');

    // 2. Create flow
    await positionsPage.createPosition({
      code: data.code,
      name: data.name,
      level: '1',
      remarks: data.remarks,
    });
    await positionsPage.closeActiveFormTab();

    // 3. Search & Verify
    await positionsPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical field & verify persistence
    await positionsPage.openRecordFromList(data.name, data.name);
    await positionsPage.updateRemarks(data.updatedRemarks);
    await positionsPage.closeActiveFormTab();

    await positionsPage.openRecordFromList(data.name, data.name);
    expect(await positionsPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Positions CRUD flow');
  });
});
