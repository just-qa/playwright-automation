import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export interface UserData {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  middleName?: string;
}

/**
 * Page Object for Administration > Security > Users
 * Source: www/applications/packages/common/src/view/modules/administration/security/users/form_users.js
 */
export class UsersPage extends ModuleCrudPage {
  constructor(page: Page) {
    super(page, {
      moduleKey: 'administration',
      navPath: ['Security', 'Users'],
      subModuleId: 'users',
    });
  }

  async createUser(data: UserData): Promise<void> {
    await this.clickNew();

    await this.fillField('username', data.username);
    await this.fillField('password', data.password);
    await this.fillField('confirm_password', data.password);
    await this.fillField('email', data.email);
    await this.fillField('first_name', data.firstName);
    if (data.middleName !== undefined) {
      await this.fillField('middle_name', data.middleName);
    }
    await this.fillField('last_name', data.lastName);

    await this.selectCombo('user_type_id');
    await this.selectCombo('access_level_id');
    await this.selectCombo('access_group_id');

    await this.clickSave();
  }

  async updateMiddleName(newMiddleName: string): Promise<void> {
    await this.clickEdit();
    await this.fillField('middle_name', newMiddleName);
    await this.clickSave();
  }
}
