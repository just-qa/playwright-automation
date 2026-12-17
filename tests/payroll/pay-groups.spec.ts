import { test, expect } from '../../fixtures/app.fixture';
import { PayGroupsPage } from '../../pages/modules/payroll/PayGroupsPage';
import { createAutoTestData, generateSyntheticGovIds } from '../../utils/testData';

test.describe.serial('Payroll - Pay Groups CRUD (PENBROTHERS Custom)', () => {
  const data = createAutoTestData('PG');
  const gov = generateSyntheticGovIds();

  test('loads list, creates, searches, and edits a Pay Group record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const payGroupsPage = new PayGroupsPage(page);

    // 1. Load & verify list
    await payGroupsPage.open();
    serverMonitor.assertNoServerErrors('Pay Groups list load');

    // 2. Create flow (includes PENBROTHERS custom required company/gov fields)
    await payGroupsPage.createPayGroup({
      code: data.code,
      name: data.name,
      companyName: `AUTO_TEST_COMPANY_${data.shortTs}`,
      companyAddress: 'Makati City, Metro Manila, Philippines',
      tin: gov.tin,
      sssNo: gov.sss,
      philhealthNo: gov.philhealth,
      pagIbigNo: gov.pagibig,
      remarks: data.remarks,
    });
    await payGroupsPage.closeActiveFormTab();

    // 3. Search & Verify
    await payGroupsPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await payGroupsPage.openRecordFromList(data.name, data.name);
    await payGroupsPage.updateRemarks(data.updatedRemarks);
    await payGroupsPage.closeActiveFormTab();

    await payGroupsPage.openRecordFromList(data.name, data.name);
    expect(await payGroupsPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Pay Groups CRUD flow');
  });
});
