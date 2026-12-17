import { test, expect } from '../../fixtures/app.fixture';
import { PayItemsPage } from '../../pages/modules/payroll/PayItemsPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Payroll - Deductions CRUD', () => {
  const data = createAutoTestData('DED');

  test('loads list, creates, searches, and edits a Deduction pay item', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const deductionsPage = new PayItemsPage(page, 'deductions');

    // 1. Load & verify list
    await deductionsPage.open();
    serverMonitor.assertNoServerErrors('Deductions list load');

    // 2. Create flow
    await deductionsPage.createPayItem({
      code: data.code,
      name: data.name,
      sortIndex: '99',
      remarks: data.remarks,
    });
    await deductionsPage.closeActiveFormTab();

    // 3. Search & Verify
    await deductionsPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await deductionsPage.openRecordFromList(data.name, data.name);
    await deductionsPage.updateRemarks(data.updatedRemarks);
    await deductionsPage.closeActiveFormTab();

    await deductionsPage.openRecordFromList(data.name, data.name);
    expect(await deductionsPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Deductions CRUD flow');
  });
});
