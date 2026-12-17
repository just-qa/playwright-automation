import { test, expect } from '../../fixtures/app.fixture';
import { DepartmentsPage } from '../../pages/modules/hrm/DepartmentsPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('HRM - Departments CRUD', () => {
  const data = createAutoTestData('DEPT');

  test('loads list, creates, searches, and edits a Department record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const deptPage = new DepartmentsPage(page);

    // 1. Page load & grid visibility (no PHP/SQL/404 errors)
    await deptPage.open();
    serverMonitor.assertNoServerErrors('Departments list load');

    // 2. Create flow with dynamic AUTO_TEST_ data
    await deptPage.createDepartment({
      code: data.code,
      name: data.name,
      remarks: data.remarks,
    });
    const savedCode = await deptPage.getFieldValue('code');
    expect(savedCode).toBeTruthy();
    await deptPage.closeActiveFormTab();

    // 3. Verify & Search in list
    await deptPage.expectRecordInList(data.name, data.name);

    // 4. Edit flow (update non-critical remarks field) & verify persistence
    await deptPage.openRecordFromList(data.name, data.name);
    await deptPage.updateRemarks(data.updatedRemarks);
    await deptPage.closeActiveFormTab();

    // Reopen and verify updated value persisted in DB
    await deptPage.openRecordFromList(data.name, data.name);
    expect(await deptPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Departments CRUD flow');
  });
});
