import { test, expect } from '../../fixtures/app.fixture';
import { PayItemsPage } from '../../pages/modules/payroll/PayItemsPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Payroll - Earnings CRUD', () => {
  const data = createAutoTestData('EARN');

  test('loads list, creates, searches, and edits an Earning pay item', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const earningsPage = new PayItemsPage(page, 'earnings');

    // 1. Load & verify list
    await earningsPage.open();
    serverMonitor.assertNoServerErrors('Earnings list load');

    // 2. Create flow
    await earningsPage.createPayItem({
      code: data.code,
      name: data.name,
      sortIndex: '99',
      remarks: data.remarks,
    });
    await earningsPage.closeActiveFormTab();

    // 3. Search & Verify
    await earningsPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await earningsPage.openRecordFromList(data.name, data.name);
    await earningsPage.updateRemarks(data.updatedRemarks);
    await earningsPage.closeActiveFormTab();

    await earningsPage.openRecordFromList(data.name, data.name);
    expect(await earningsPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Earnings CRUD flow');
  });
});
