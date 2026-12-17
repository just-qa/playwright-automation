import { test, expect } from '../../fixtures/app.fixture';
import { DepartmentsPage } from '../../pages/modules/hrm/DepartmentsPage';
import { createAutoTestData } from '../../utils/testData';

const CODE = 'Just-qa';
const DESCRIPTION = 'Justin Cuenza';

test.describe.serial('HRM - Departments CRUD (Just-qa)', () => {
  const data = createAutoTestData('DEPT');

  test('loads list, creates, searches, and edits Just-qa Department record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const deptPage = new DepartmentsPage(page);

    // 1. Page load & grid visibility (no PHP/SQL/404 errors)
    await deptPage.open();
    serverMonitor.assertNoServerErrors('Departments list load');

    // 2. Create flow (Code: Just-qa, Description: Justin Cuenza, plus any Department Group & Head)
    await deptPage.createDepartment({
      code: CODE,
      name: DESCRIPTION,
      departmentGroup: true,
      head: true,
      remarks: data.remarks,
    });
    const savedCode = await deptPage.getFieldValue('code');
    expect(savedCode.trim()).toBe(CODE);
    await deptPage.closeActiveFormTab();

    // 3. Verify & Search in list
    await deptPage.expectRecordInList(DESCRIPTION, DESCRIPTION);

    // 4. Edit flow (update non-critical remarks field) & verify persistence
    await deptPage.openRecordFromList(DESCRIPTION, DESCRIPTION);
    await deptPage.updateRemarks(data.updatedRemarks);
    await deptPage.closeActiveFormTab();

    // Reopen and verify updated value persisted in DB
    await deptPage.openRecordFromList(DESCRIPTION, DESCRIPTION);
    expect(await deptPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Departments CRUD flow');
  });
});
