import { test, expect } from '../../fixtures/app.fixture';
import { PayItemsPage } from '../../pages/modules/payroll/PayItemsPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Payroll - Allowances CRUD', () => {
  const data = createAutoTestData('ALLW');

  test('loads list, creates, searches, and edits an Allowance pay item', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const allowancesPage = new PayItemsPage(page, 'allowances');

    // 1. Load & verify list
    await allowancesPage.open();
    serverMonitor.assertNoServerErrors('Allowances list load');

    // 2. Create flow
    await allowancesPage.createPayItem({
      code: data.code,
      name: data.name,
      sortIndex: '99',
      remarks: data.remarks,
    });
    await allowancesPage.closeActiveFormTab();

    // 3. Search & Verify
    await allowancesPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await allowancesPage.openRecordFromList(data.name, data.name);
    await allowancesPage.updateRemarks(data.updatedRemarks);
    await allowancesPage.closeActiveFormTab();

    await allowancesPage.openRecordFromList(data.name, data.name);
    expect(await allowancesPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Allowances CRUD flow');
  });
});
