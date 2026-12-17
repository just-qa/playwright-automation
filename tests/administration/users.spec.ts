import { test, expect } from '../../fixtures/app.fixture';
import { UsersPage } from '../../pages/modules/administration/UsersPage';
import { createAutoTestData } from '../../utils/testData';

test.describe.serial('Administration - Users CRUD', () => {
  const data = createAutoTestData('USR');

  test('loads list, creates, searches, and edits a User record', async ({
    page,
    desktopPage: _desktop,
    serverMonitor,
  }) => {
    const usersPage = new UsersPage(page);

    // 1. Load & verify list
    await usersPage.open();
    serverMonitor.assertNoServerErrors('Users list load');

    // 2. Create flow (strong password satisfying complexity rules)
    await usersPage.createUser({
      username: data.username,
      password: `AutoTest!${data.shortTs}Aa`,
      email: data.email,
      firstName: 'AUTO_TEST',
      lastName: `USER_${data.shortTs}`,
      middleName: 'QA',
    });
    await usersPage.closeActiveFormTab();

    // 3. Search & Verify
    await usersPage.expectRecordInList(data.username, data.username);

    // 4. Edit non-critical middle_name & verify persistence
    await usersPage.openRecordFromList(data.username, data.username);
    const updatedMiddle = `QA_${data.shortTs.slice(-3)}`;
    await usersPage.updateMiddleName(updatedMiddle);
    await usersPage.closeActiveFormTab();

    await usersPage.openRecordFromList(data.username, data.username);
    expect(await usersPage.getFieldValue('middle_name')).toBe(updatedMiddle);

    serverMonitor.assertNoServerErrors('Users CRUD flow');
  });
});
