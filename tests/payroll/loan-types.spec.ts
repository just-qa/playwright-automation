import { test, expect } from '../../fixtures/app.fixture';
import { LoanTypesPage } from '../../pages/modules/payroll/LoanTypesPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Payroll - Loan Types CRUD', () => {
  const data = createAutoTestData('LOAN');

  test('loads list, creates, searches, and edits a Loan Type record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const loanTypesPage = new LoanTypesPage(page);

    // 1. Load & verify list
    await loanTypesPage.open();
    serverMonitor.assertNoServerErrors('Loan Types list load');

    // 2. Create flow
    await loanTypesPage.createLoanType({
      code: data.code,
      name: data.name,
      sortIndex: '99',
      remarks: data.remarks,
    });
    await loanTypesPage.closeActiveFormTab();

    // 3. Search & Verify
    await loanTypesPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await loanTypesPage.openRecordFromList(data.name, data.name);
    await loanTypesPage.updateRemarks(data.updatedRemarks);
    await loanTypesPage.closeActiveFormTab();

    await loanTypesPage.openRecordFromList(data.name, data.name);
    expect(await loanTypesPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Loan Types CRUD flow');
  });
});
