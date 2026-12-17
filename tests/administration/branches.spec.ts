import { test, expect } from '../../fixtures/app.fixture';
import { BranchesPage } from '../../pages/modules/administration/BranchesPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Administration - Branches CRUD', () => {
  const data = createAutoTestData('BR');

  test('loads list, creates, searches, and edits a Branch record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const branchesPage = new BranchesPage(page);

    // 1. Load & verify list
    await branchesPage.open();
    serverMonitor.assertNoServerErrors('Branches list load');

    // 2. Create flow
    await branchesPage.createBranch({
      code: data.code,
      name: data.name,
      remarks: data.remarks,
    });
    await branchesPage.closeActiveFormTab();

    // 3. Search & Verify
    await branchesPage.expectRecordInList(data.name, data.name);

    // 4. Edit non-critical remarks & verify persistence
    await branchesPage.openRecordFromList(data.name, data.name);
    await branchesPage.updateRemarks(data.updatedRemarks);
    await branchesPage.closeActiveFormTab();

    await branchesPage.openRecordFromList(data.name, data.name);
    expect(await branchesPage.getFieldValue('remarks')).toBe(data.updatedRemarks);

    serverMonitor.assertNoServerErrors('Branches CRUD flow');
  });
});
