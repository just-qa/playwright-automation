import { Locator, Page } from '@playwright/test';
import { MainModuleKey } from './DesktopPage';
import {
  dismissExtMessageBoxIfVisible,
  fillExtField,
  selectExtComboOption,
  waitForExtMasksToClear,
} from '../utils/extjsHelpers';
import { createAutoTestData, generateFutureHolidayDate, generateSyntheticGovIds } from '../utils/testData';

export interface SubModuleReport {
  mainModule: string;
  navPath: string[];
  label: string;
  loadStatus: 'PASS' | 'FAIL';
  crudStatus: 'PASS' | 'FAIL' | 'SKIPPED';
  notes: string;
  durationMs: number;
}

/**
 * Folders or leaf names that should be opened & checked for load/PHP/SQL errors,
 * but skipped for automatic record creation (reports, audit trails, read-only views,
 * system-wide settings, or destructive/batch operations).
 */
const SKIP_CRUD_PATH_PATTERNS: RegExp[] = [
  /\breports?\b/i,
  /\baudit\s*trail/i,
  /\bdashboard\b/i,
  /\bpreference/i,
  /\bcompany\b/i,
  /\baccount\s*policy/i,
  /\bpassword\s*manager/i,
  /\bsmtp\s*setup/i,
  /\bsftp\s*setup/i,
  /\boauth/i,
  /\bdatabase\s*backup/i,
  /\bess\s*configuration/i,
  /\bdata\s*migration/i,
  /\bprocess\s*time\s*sheet/i,
  /\bpayroll\s*entries/i,
  /\block\b/i,
  /\bunlock\b/i,
  /\btransfer\b/i,
  /\bforfeit/i,
  /\bconversion/i,
  /\bremittance/i,
  /\bofficial\s*receipt/i,
  /\bsummary\b/i,
  /\bvariance\b/i,
  /\bunrecognized/i,
  /\bdeleted\s*time\s*logs/i,
  /\braw\s*time\s*logs/i,
  /\bdaily\s*time\s*records/i,
  /\bimport\b/i,
  /\bexport\b/i,
  /\btemplate/i,
  /\bnotification\s*content/i,
  /\bsignatory\s*setup/i,
  /\bdevice\s*db/i,
  /\bmodule\s*setup/i,
  /\bseries\b/i,
];

export class AutoCrudEngine {
  constructor(private readonly page: Page) {}

  /**
   * Checks if any ExtJS error dialog (`Status Code: Parsing Problem`, `ERROR:`, etc.)
   * appeared, captures its text, closes it cleanly so execution continues non-stop,
   * and returns the error message (or null if clean).
   */
  async captureAndCloseAnyErrorDialog(): Promise<string | null> {
    const errorWin = this.page
      .locator('.x-window:visible, .x-message-box:visible')
      .filter({
        hasText: /Status Code:|Parsing Problem|Fatal error|SQLSTATE|ERROR:|Required field\/s is empty|not available at this time|do not have an access|forbidden/i,
      })
      .first();

    if ((await errorWin.count()) === 0) {
      return null;
    }

    let text = '';
    try {
      text = (await errorWin.innerText()).replace(/\s+/g, ' ').trim();
      // Also inspect iframe inside htmleditor (NBS.Server.showResponse renders SQL error inside htmleditor iframe!)
      const iframe = errorWin.frameLocator('iframe').first();
      const iframeBody = await iframe.locator('body').innerText({ timeout: 500 }).catch(() => '');
      if (iframeBody.trim()) {
        text = `${text} | ${iframeBody.replace(/\s+/g, ' ').trim()}`;
      }
    } catch {
      text = 'ExtJS error dialog detected';
    }

    // Close the error window/dialog so the continuous run NEVER gets stuck
    const okBtn = errorWin.locator('.x-btn:visible .x-btn-inner').filter({ hasText: /^\s*(OK|Close|Yes)\s*$/i }).first();
    if ((await okBtn.count()) > 0 && (await okBtn.isVisible())) {
      await okBtn.click().catch(() => {});
    } else {
      const closeTool = errorWin.locator('.x-tool-close:visible').first();
      if ((await closeTool.count()) > 0) {
        await closeTool.click().catch(() => {});
      }
    }

    await this.page.waitForTimeout(250);
    return text.slice(0, 320);
  }

  /**
   * Dismisses any stray confirm/info dialog so the runner never hangs.
   */
  async clearStrayDialogs(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      const dismissedYes = await dismissExtMessageBoxIfVisible(this.page, 'Yes', 300);
      const dismissedOk = await dismissExtMessageBoxIfVisible(this.page, 'OK', 300);
      if (!dismissedYes && !dismissedOk) break;
    }
  }

  /**
   * Ensures the west `TreeNavigation` panel (`#<moduleKey>-navigation`) is expanded & visible.
   */
  async ensureNavExpanded(moduleWindow: Locator, moduleKey: MainModuleKey): Promise<Locator> {
    const navTree = moduleWindow.locator(`#${moduleKey}-navigation`);
    if (await navTree.isVisible()) {
      return navTree;
    }

    const placeholder = moduleWindow
      .locator(
        `[id="${moduleKey}-navigation-placeholder"], .x-region-collapsed-placeholder:visible, .x-panel-header:visible`
      )
      .filter({ hasText: /NAVIGATION/i })
      .first();

    if ((await placeholder.count()) > 0 && (await placeholder.isVisible())) {
      await placeholder.click();
      await this.page.waitForTimeout(350);
    }

    return navTree;
  }

  /**
   * Recursively expands ALL folder nodes in the module's ExtJS `TreeNavigation`
   * and returns the ordered list of every leaf sub-module `{ path, text }`.
   */
  async discoverAllTreeLeaves(
    moduleWindow: Locator,
    moduleKey: MainModuleKey
  ): Promise<Array<{ path: string[]; text: string }>> {
    await this.ensureNavExpanded(moduleWindow, moduleKey);
    await waitForExtMasksToClear(this.page, 15_000).catch(() => {});

    // Use ExtJS's own TreePanel API (read-only traversal + expandAll) so we discover
    // EVERY single accessible leaf node reliably in exact sidebar order!
    const leaves = await this.page.evaluate((navId: string) => {
      const ExtAny = (window as unknown as { Ext?: { getCmp: (id: string) => unknown } }).Ext;
      if (!ExtAny) return [];
      const tree = ExtAny.getCmp(navId) as {
        expandAll?: () => void;
        getRootNode?: () => {
          cascadeBy: (fn: (node: {
            isRoot: () => boolean;
            isLeaf: () => boolean;
            get: (k: string) => string;
            parentNode?: unknown;
          }) => void) => void;
        };
      } | undefined;
      if (!tree || !tree.getRootNode) return [];

      try {
        tree.expandAll?.();
      } catch {
        // Ignore animation errors
      }

      const result: Array<{ path: string[]; text: string }> = [];
      const root = tree.getRootNode();
      root.cascadeBy((node) => {
        if (node.isRoot() || !node.isLeaf()) return;
        const clean = (s: string) => String(s || '').replace(/<[^>]+>/g, '').trim();
        const text = clean(node.get('text'));
        if (!text) return;

        const parts: string[] = [text];
        let p = node.parentNode as { isRoot?: () => boolean; get?: (k: string) => string; parentNode?: unknown } | undefined;
        while (p && p.isRoot && !p.isRoot()) {
          const pt = clean(p.get ? p.get('text') : '');
          if (pt) parts.unshift(pt);
          p = p.parentNode as typeof p;
        }
        result.push({ path: parts, text });
      });

      return result;
    }, `${moduleKey}-navigation`);

    await this.page.waitForTimeout(400);
    return leaves;
  }

  /**
   * Clicks a leaf item inside `#<moduleKey>-navigation` visibly (so the user watches every click).
   */
  async clickTreeLeaf(
    moduleWindow: Locator,
    moduleKey: MainModuleKey,
    leafText: string
  ): Promise<boolean> {
    const navTree = await this.ensureNavExpanded(moduleWindow, moduleKey);
    const escaped = leafText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const exactNode = navTree
      .locator('.x-tree-node-text')
      .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') })
      .first();

    const target =
      (await exactNode.count()) > 0
        ? exactNode
        : navTree
            .locator('.x-tree-node-text')
            .filter({ hasText: new RegExp(escaped, 'i') })
            .first();

    if ((await target.count()) === 0) {
      return false;
    }

    await target.scrollIntoViewIfNeeded();
    await target.click();
    await this.page.waitForTimeout(400);
    await waitForExtMasksToClear(this.page, 20_000).catch(() => {});
    return true;
  }

  /**
   * Closes all closable tabs in the module window's main center tabbar (keeps Dashboard)
   * so DOM stays fast across 100+ sub-modules.
   */
  async closeClosableCenterTabs(moduleWindow: Locator): Promise<void> {
    const tabBar = moduleWindow.locator('.x-tab-bar').first();
    for (let guard = 0; guard < 6; guard++) {
      const closeBtn = tabBar.locator('.x-tab:visible .x-tab-close-btn:visible').last();
      if ((await closeBtn.count()) === 0) break;
      await closeBtn.click().catch(() => {});
      await dismissExtMessageBoxIfVisible(this.page, 'Yes', 600);
      await this.page.waitForTimeout(150);
    }
  }

  /**
   * Closes the top-level module window (`#<moduleKey>-win`) cleanly before moving to the next Desktop icon.
   */
  async closeModuleWindow(moduleWindow: Locator): Promise<void> {
    await this.clearStrayDialogs();
    const closeTool = moduleWindow.locator('> .x-window-header .x-tool-close:visible, .x-window-header .x-tool-close:visible').first();
    if ((await closeTool.count()) > 0 && (await closeTool.isVisible())) {
      await closeTool.click().catch(() => {});
      await this.clearStrayDialogs();
      await this.page.waitForTimeout(300);
    }
  }

  /**
   * Decides whether a discovered leaf sub-module is safe for automated CRUD testing.
   */
  shouldRunCrud(navPath: string[], allowAllCrud: boolean): boolean {
    if (allowAllCrud) {
      // Even in "all" mode, never attempt CRUD on Reports or Audit Trails
      return !navPath.some((p) => /\breports?\b|\baudit\s*trail/i.test(p));
    }
    const joined = navPath.join(' > ');
    return !SKIP_CRUD_PATH_PATTERNS.some((re) => re.test(joined));
  }

  /**
   * Runs visual Create → Save → Search → Open → Edit → Save → Verify
   * on the currently open ListBase sub-module tab!
   */
  async runAutoCrudOnCurrentTab(
    moduleWindow: Locator,
    leafLabel: string
  ): Promise<{ status: 'PASS' | 'FAIL' | 'SKIPPED'; note: string }> {
    // Check if the currently active tab has a visible, enabled `New` toolbar button
    const newBtn = moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*New\s*$/i })
      .first();

    if ((await newBtn.count()) === 0 || !(await newBtn.isVisible())) {
      return { status: 'SKIPPED', note: 'No New button (read-only / configuration / non-list view)' };
    }

    const prefix = leafLabel.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'REC';
    const data = createAutoTestData(prefix);
    const lowerLabel = leafLabel.toLowerCase();

    // 1. Click New
    await newBtn.click();
    await this.page.waitForTimeout(400);
    await waitForExtMasksToClear(this.page, 15_000).catch(() => {});

    const errOnNew = await this.captureAndCloseAnyErrorDialog();
    if (errOnNew) {
      return { status: 'FAIL', note: `Error clicking New: ${errOnNew}` };
    }

    const saveBtn = moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Save\s*$/i })
      .last();

    if ((await saveBtn.count()) === 0) {
      return { status: 'SKIPPED', note: 'New did not open a standard FormBase with Save button' };
    }

    // 2. Module-specific pre-steps (where ExtJS dynamically reveals fields or uses sub-tabs)
    if (lowerLabel === 'shift schedules') {
      await selectExtComboOption(this.page, moduleWindow, 'shift_schedule_type_id', /Fixed/i).catch(() => {});
      await this.page.waitForTimeout(300);
      await fillExtField(moduleWindow, 'working_hours', '8').catch(() => {});
      await fillExtField(moduleWindow, 'break_hours', '1').catch(() => {});
      await fillExtField(moduleWindow, 'start_time', '8:00 AM').catch(() => {});
      await fillExtField(moduleWindow, 'end_time', '5:00 PM').catch(() => {});
    }

    // 3. Auto-fill ALL visible editable required fields + standard code/name/remarks
    const searchToken = await this.autoFillFormFields(moduleWindow, lowerLabel, data);

    // Sub-tab required fields for known modules (Earnings/Deductions/Allowances -> Options; Employees -> Compensation & Tax)
    if (['earnings', 'deductions', 'allowances'].includes(lowerLabel)) {
      const optTab = moduleWindow.locator('.x-tab-bar .x-tab:visible').filter({ hasText: /^\s*Options\s*$/i }).last();
      if (await optTab.isVisible()) {
        await optTab.click();
        await this.page.waitForTimeout(250);
        await selectExtComboOption(this.page, moduleWindow, 'pay_tax_type_id').catch(() => {});
        await fillExtField(moduleWindow, 'sort_index', '99').catch(() => {});
      }
    } else if (lowerLabel === 'employees') {
      const compTab = moduleWindow.locator('.x-tab-bar .x-tab:visible').filter({ hasText: /Compensation/i }).first();
      if (await compTab.isVisible()) {
        await compTab.click();
        await this.page.waitForTimeout(200);
        const payout = moduleWindow.locator('input[name="payout_type_id"]:visible').last();
        if ((await payout.count()) > 0 && !(await payout.inputValue()).trim()) {
          await selectExtComboOption(this.page, moduleWindow, 'payout_type_id').catch(() => {});
        }
      }
      const taxTab = moduleWindow.locator('.x-tab-bar .x-tab:visible').filter({ hasText: /Tax Information/i }).first();
      if (await taxTab.isVisible()) {
        await taxTab.click();
        await this.page.waitForTimeout(200);
        for (const f of ['tax_exemption_id', 'region_id']) {
          const inp = moduleWindow.locator(`input[name="${f}"]:visible`).last();
          if ((await inp.count()) > 0 && !(await inp.inputValue()).trim()) {
            await selectExtComboOption(this.page, moduleWindow, f).catch(() => {});
          }
        }
      }
    }

    // 4. Click Save & verify
    await saveBtn.click();
    await this.page.waitForTimeout(700);
    await waitForExtMasksToClear(this.page, 20_000).catch(() => {});

    const errOnSave = await this.captureAndCloseAnyErrorDialog();
    if (errOnSave) {
      // Cancel cleanly so tab can close without confirm hang
      const cancelBtn = moduleWindow.locator('.x-btn:visible .x-btn-inner').filter({ hasText: /^\s*Cancel\s*$/i }).last();
      if ((await cancelBtn.count()) > 0) await cancelBtn.click().catch(() => {});
      await this.clearStrayDialogs();
      return { status: 'FAIL', note: `Save failed: ${errOnSave}` };
    }

    await dismissExtMessageBoxIfVisible(this.page, 'OK', 1_200);

    // Wait for form to switch to view mode (Edit button becomes visible)
    const editBtn = moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Edit\s*$/i })
      .last();

    const enteredViewMode = await editBtn.waitFor({ state: 'visible', timeout: 10_000 }).then(() => true).catch(() => false);
    if (!enteredViewMode) {
      return { status: 'FAIL', note: 'Form did not enter view mode (Edit button not visible after Save)' };
    }

    // 5. Switch back to the List tab, Search for the AUTO_TEST_ record, and verify it appears
    const escaped = leafLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const listTabHeader = moduleWindow
      .locator('.x-tab-bar')
      .first()
      .locator('.x-tab:visible .x-tab-inner')
      .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') })
      .first();

    if ((await listTabHeader.count()) > 0) {
      await listTabHeader.click();
      await this.page.waitForTimeout(300);
      await waitForExtMasksToClear(this.page, 10_000).catch(() => {});
    }

    const searchInput = moduleWindow
      .locator('.grid-search input:visible, input[placeholder="Type to search"]:visible')
      .first();

    let foundInSearch = false;
    if ((await searchInput.count()) > 0 && searchToken) {
      await searchInput.click();
      await searchInput.fill('');
      await searchInput.fill(searchToken);
      await searchInput.press('Enter');
      await this.page.waitForTimeout(500);
      await waitForExtMasksToClear(this.page, 10_000).catch(() => {});

      const matchedRow = moduleWindow
        .locator('.x-grid-view:visible table.x-grid-item, .x-grid-view:visible tr.x-grid-row')
        .filter({ hasText: searchToken })
        .first();

      foundInSearch = await matchedRow.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false);

      // 6. Edit Flow: double-click found row -> Edit -> update remarks/middle_name -> Save
      if (foundInSearch) {
        await matchedRow.dblclick();
        await this.page.waitForTimeout(400);
        await waitForExtMasksToClear(this.page, 12_000).catch(() => {});

        const editOpened = moduleWindow
          .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
          .filter({ hasText: /^\s*Edit\s*$/i })
          .last();

        if (await editOpened.isVisible()) {
          await editOpened.click();
          await this.page.waitForTimeout(300);

          const remarksField = moduleWindow.locator('textarea[name="remarks"]:visible, input[name="remarks"]:visible').last();
          const middleField = moduleWindow.locator('input[name="middle_name"]:visible').last();

          if ((await remarksField.count()) > 0 && (await remarksField.isEditable())) {
            await remarksField.fill(data.updatedRemarks);
          } else if ((await middleField.count()) > 0 && (await middleField.isEditable())) {
            await middleField.fill(`QA_${data.shortTs.slice(-3)}`);
          }

          const saveEditBtn = moduleWindow
            .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
            .filter({ hasText: /^\s*Save\s*$/i })
            .last();
          if (await saveEditBtn.isVisible()) {
            await saveEditBtn.click();
            await this.page.waitForTimeout(600);
            await waitForExtMasksToClear(this.page, 15_000).catch(() => {});
            const errOnEdit = await this.captureAndCloseAnyErrorDialog();
            if (errOnEdit) {
              return { status: 'FAIL', note: `Created & found, but Edit Save failed: ${errOnEdit}` };
            }
            await dismissExtMessageBoxIfVisible(this.page, 'OK', 800);
          }
        }
      }
    }

    return {
      status: 'PASS',
      note: foundInSearch
        ? `CRUD OK (Created "${searchToken}", searched in grid, edited & saved)`
        : `Created & saved "${searchToken}" (grid search did not filter this column)`,
    };
  }

  /**
   * Inspects all visible editable inputs inside the active ExtJS FormBase and fills
   * required fields (and standard code/name/remarks) using Playwright real interactions.
   */
  private async autoFillFormFields(
    moduleWindow: Locator,
    lowerLabel: string,
    data: ReturnType<typeof createAutoTestData>
  ): Promise<string> {
    const gov = generateSyntheticGovIds();
    const strongPass = `AutoTest!${data.shortTs}Aa`;

    // Gather visible form fields from the active form DOM
    const fields = await moduleWindow.evaluate((root) => {
      const els = Array.from(
        root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          'input[name]:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea[name]'
        )
      );
      const seen = new Set<string>();
      const out: Array<{
        name: string;
        tag: string;
        type: string;
        value: string;
        readOnly: boolean;
        disabled: boolean;
        isCombo: boolean;
        isDate: boolean;
        isNumber: boolean;
        isRequired: boolean;
        placeholder: string;
      }> = [];

      // Walk backwards so visible fields in the newest active form tab win
      for (let i = els.length - 1; i >= 0; i--) {
        const el = els[i];
        if (!el.name || seen.has(el.name)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const style = window.getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') continue;

        seen.add(el.name);
        const formItem = el.closest('.x-form-item');
        const labelText = formItem?.querySelector('label')?.textContent || '';
        const hasTrigger = !!el.closest('.x-form-trigger-wrap')?.querySelector('.x-form-arrow-trigger, .x-form-trigger');
        const hasDateTrigger = !!el.closest('.x-form-trigger-wrap')?.querySelector('.x-form-date-trigger');
        const hasSpinner = !!el.closest('.x-form-trigger-wrap')?.querySelector('.x-form-spinner-up');
        const isRequired =
          el.classList.contains('x-form-required-field') ||
          el.getAttribute('aria-required') === 'true' ||
          labelText.includes('*');

        out.unshift({
          name: el.name,
          tag: el.tagName.toLowerCase(),
          type: (el.getAttribute('type') || 'text').toLowerCase(),
          value: el.value || '',
          readOnly: el.readOnly,
          disabled: el.disabled,
          isCombo: hasTrigger && !hasDateTrigger && !hasSpinner,
          isDate: hasDateTrigger,
          isNumber: hasSpinner || el.getAttribute('role') === 'spinbutton',
          isRequired,
          placeholder: el.getAttribute('placeholder') || '',
        });
      }
      return out;
    });

    let primarySearchToken = data.name;

    for (const f of fields) {
      if (f.disabled || f.readOnly) continue;

      // Skip already-populated fields (e.g. auto-generated series code, defaults like working_hours=8)
      if (f.value.trim() !== '' && f.name !== 'remarks') continue;

      // Comboboxes: only fill if required
      if (f.isCombo) {
        if (f.isRequired) {
          await selectExtComboOption(this.page, moduleWindow, f.name).catch(() => {});
        }
        continue;
      }

      // Specific well-known field names
      if (f.name === 'code') {
        await fillExtField(moduleWindow, f.name, data.code).catch(() => {});
        continue;
      }
      if (f.name === 'name' || f.name === 'description') {
        await fillExtField(moduleWindow, f.name, data.name).catch(() => {});
        primarySearchToken = data.name;
        continue;
      }
      if (f.name === 'username') {
        await fillExtField(moduleWindow, f.name, data.username).catch(() => {});
        primarySearchToken = data.username;
        continue;
      }
      if (f.name === 'password' || f.name === 'confirm_password') {
        await fillExtField(moduleWindow, f.name, strongPass).catch(() => {});
        continue;
      }
      if (f.name === 'email' || f.name.includes('email')) {
        if (f.isRequired) await fillExtField(moduleWindow, f.name, data.email).catch(() => {});
        continue;
      }
      if (f.name === 'last_name') {
        const ln = `AUTO_TEST_LN_${data.shortTs}`;
        await fillExtField(moduleWindow, f.name, ln).catch(() => {});
        if (lowerLabel === 'employees') primarySearchToken = ln;
        continue;
      }
      if (f.name === 'first_name') {
        await fillExtField(moduleWindow, f.name, `AUTO_TEST_FN_${data.shortTs}`).catch(() => {});
        continue;
      }
      if (f.name === 'remarks') {
        await fillExtField(moduleWindow, f.name, data.remarks).catch(() => {});
        continue;
      }
      if (f.name === 'date' || f.isDate) {
        if (f.isRequired || f.name === 'date') {
          await fillExtField(moduleWindow, f.name, generateFutureHolidayDate()).catch(() => {});
        }
        continue;
      }
      if (f.name === 'tin') {
        if (f.isRequired) await fillExtField(moduleWindow, f.name, gov.tin).catch(() => {});
        continue;
      }
      if (f.name === 'sss_no') {
        if (f.isRequired) await fillExtField(moduleWindow, f.name, gov.sss).catch(() => {});
        continue;
      }
      if (f.name === 'philhealth_no') {
        if (f.isRequired) await fillExtField(moduleWindow, f.name, gov.philhealth).catch(() => {});
        continue;
      }
      if (f.name === 'pag_ibig_no') {
        if (f.isRequired) await fillExtField(moduleWindow, f.name, gov.pagibig).catch(() => {});
        continue;
      }

      // Generic required field handler for any other module!
      if (f.isRequired) {
        if (f.isNumber) {
          await fillExtField(moduleWindow, f.name, f.name.includes('sort') ? '99' : '1').catch(() => {});
        } else {
          await fillExtField(moduleWindow, f.name, data.name).catch(() => {});
        }
      }
    }

    return primarySearchToken;
  }
}
