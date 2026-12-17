import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import {
  dismissExtMessageBoxIfVisible,
  selectExtComboOption,
  waitForExtMasksToClear,
} from '../utils/extjsHelpers';

/**
 * Page Object for the NBS ERP / HRIS Login screen.
 *
 * Exact selectors verified from:
 *   www/applications/erp/app/view/login/LoginForm.js
 *   www/applications/packages/common/src/view/login/LoginFormController.js
 *
 * Fields:
 *   - Window cls: `.erp_login`
 *   - Form cls: `.loginform`
 *   - Username: textfield `name="user"`, `fieldLabel="Username"`, `cls="user_field"`
 *   - Password: textfield `name="password"`, `fieldLabel="Password"`, `inputType="password"`, `cls="pass_field"`
 *   - Company:  combobox `name="company_id"`, `emptyText="Company"`, `cls="company_field"`
 *   - Login:    button `text="Login"`, `reference="loginButton"`
 */
export class LoginPage extends BasePage {
  readonly loginWindow: Locator;
  readonly loginForm: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly companyComboInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loginWindow = page.locator('.erp_login');
    this.loginForm = page.locator('.loginform');
    this.usernameInput = page
      .locator('.erp_login input[name="user"]')
      .or(page.getByLabel('Username'));
    this.passwordInput = page
      .locator('.erp_login input[name="password"]')
      .or(page.getByLabel('Password'));
    this.companyComboInput = page.locator('.erp_login input[name="company_id"]');
    this.loginButton = page
      .locator('.erp_login')
      .getByRole('button', { name: /^Login$/i })
      .or(page.locator('.erp_login .x-btn').filter({ hasText: /^Login$/i }));
  }

  async goto(): Promise<void> {
    await this.page.goto('/erp/', { waitUntil: 'domcontentloaded' });
    // erp.Application defers launch by 2000ms while destroying .loader/.text-container
    await expect(this.usernameInput.first()).toBeVisible({ timeout: 25_000 });
  }

  async login(username: string, password: string, companyName?: string): Promise<void> {
    const userField = this.usernameInput.first();
    const passField = this.passwordInput.first();

    await expect(userField).toBeVisible({ timeout: 20_000 });

    // Wait briefly for store_company autoLoad to populate the default company_id
    await this.page.waitForTimeout(500);

    if (companyName) {
      await selectExtComboOption(this.page, this.loginForm, 'company_id', new RegExp(companyName, 'i'));
    }

    await userField.click();
    await userField.fill(username);

    await passField.click();
    await passField.fill(password);

    // Click Login and wait for route.php auth response
    const [authResponse] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('route.php') && res.request().method() === 'POST',
        { timeout: 25_000 }
      ),
      this.loginButton.first().click(),
    ]);

    expect(
      authResponse.status(),
      `Login request to route.php failed with HTTP ${authResponse.status()}`
    ).toBeLessThan(400);

    // Detect ExtJS login callout (.x-callout-body) or MessageBox errors
    const callout = this.page.locator('.x-callout-body:visible, .x-message-box:visible, .x-tip:visible').filter({
      hasText: /Invalid|Warning|Incorrect|locked|expired|failed|required/i,
    });

    // Wait for either the desktop shell (#startAdvance / #MSDesktop) to mount, login window to close, or an error callout
    const desktopReady = this.page.locator(
      '#startAdvance, #MSDesktop, #dashboardMainPanel, div.ux-desktop-shortcut'
    );
    await Promise.race([
      desktopReady.first().waitFor({ state: 'attached', timeout: 25_000 }),
      this.loginWindow.waitFor({ state: 'hidden', timeout: 25_000 }),
      callout.first().waitFor({ state: 'visible', timeout: 25_000 }).catch(() => {}),
    ]);

    // Check if an error callout blocked login
    if (await this.loginWindow.isVisible()) {
      const mfaPopup = this.page.locator('.x-window:visible').filter({
        hasText: /Verification Code|Authenticator|TOTP/i,
      });
      if ((await mfaPopup.count()) > 0) {
        throw new Error(
          'MFA/TOTP verification prompt appeared during automated login. ' +
          'Please disable MFA for the dedicated QA test account or provide a bypass test user.'
        );
      }

      const errMsg = (await callout.count()) > 0 ? await callout.first().innerText() : 'Login window remained visible';
      throw new Error(`Authentication failed: ${errMsg}`);
    }

    // Strict success check: the desktop shell MUST exist now, otherwise the login did not really succeed.
    // (Prevents false "Authenticated" results; also stops a crawl from burning login attempts.)
    const stillOnLogin = await this.page.locator('.erp_login input[name="user"]:visible').count();
    const shellUp = await desktopReady.first().waitFor({ state: 'attached', timeout: 15_000 }).then(() => true).catch(() => false);
    if (stillOnLogin > 0 || !shellUp) {
      const msg = await callout.first().innerText().catch(() => 'no desktop shell after login');
      throw new Error(`Authentication failed: ${msg.replace(/\s+/g, ' ')}`);
    }

    // Dismiss temporary license warning dialog if present (NBS.auth.isTempLicense)
    await dismissExtMessageBoxIfVisible(this.page, 'OK', 3_000);
    await waitForExtMasksToClear(this.page);
    await this.assertNoPhpOrSqlErrors();
  }
}
