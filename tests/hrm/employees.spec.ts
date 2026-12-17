import { test, expect } from '../../fixtures/app.fixture';
import { EmployeesPage } from '../../pages/modules/hrm/EmployeesPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('HRM - Employees CRUD', () => {
  const data = createAutoTestData('EMP');

  test('loads list, creates, searches, and edits an Employee record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const employeesPage = new EmployeesPage(page);

    // 1. Load & verify list
    await employeesPage.open();
    serverMonitor.assertNoServerErrors('Employees list load');

    // 2. Create flow
    await employeesPage.createEmployee({
      code: data.code,
      lastName: `AUTO_TEST_LN_${data.shortTs}`,
      firstName: `AUTO_TEST_FN_${data.shortTs}`,
      middleName: 'QA',
      remarks: data.remarks,
    });
    const savedCode = await employeesPage.getFieldValue('code');
    expect(savedCode).toBeTruthy();
    await employeesPage.closeActiveFormTab();

    // 3. Search & Verify
    await employeesPage.expectRecordInList(`AUTO_TEST_LN_${data.shortTs}`);

    // 4. Edit non-critical remarks & verify persistence
    await employeesPage.openRecordFromList(`AUTO_TEST_LN_${data.shortTs}`);
    await employeesPage.updateRemarks(data.updatedRemarks);
    await employeesPage.closeActiveFormTab();

    await employeesPage.openRecordFromList(`AUTO_TEST_LN_${data.shortTs}`);
    expect(await employeesPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Employees CRUD flow');
  });
});
