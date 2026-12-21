import { Locator, Page } from '@playwright/test';
import { MainModuleKey } from './DesktopPage';
import {
  dismissExtMessageBoxIfVisible,
  fillExtField,
  selectExtComboByInput,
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

interface InspectedField {
  id: string;
  name: string;
  label: string;
  tag: string;
  type: string;
  value: string;
  readOnly: boolean;
  disabled: boolean;
  isCombo: boolean;
  isDate: boolean;
  isTime: boolean;
  isNumber: boolean;
  isRequired: boolean;
  isInvalid: boolean;
  placeholder: string;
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

  private log(msg: string): void {
    console.log(`       ${msg}`);
  }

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
      const iframe = errorWin.frameLocator('iframe').first();
      const iframeBody = await iframe.locator('body').innerText({ timeout: 500 }).catch(() => '');
      if (iframeBody.trim()) {
        text = `${text} | ${iframeBody.replace(/\s+/g, ' ').trim()}`;
      }
    } catch {
      text = 'ExtJS error dialog detected';
    }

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
   * Clicks a leaf item inside `#<moduleKey>-navigation` visibly.
   * Uses ExtJS's own tree API to expand parent folders and scroll virtualized rows
   * into the DOM first so long trees (50+ items) never cause false LOAD FAILs.
   */
  async clickTreeLeaf(
    moduleWindow: Locator,
    moduleKey: MainModuleKey,
    leafText: string,
    navPath?: string[]
  ): Promise<boolean> {
    const navTree = await this.ensureNavExpanded(moduleWindow, moduleKey);
    await waitForExtMasksToClear(this.page, 10_000).catch(() => {});

    // Ask ExtJS TreePanel to expand the node's ancestors and scroll it into view in the DOM
    await this.page.evaluate(
      ({ navId, targetText, targetPath }) => {
        const ExtAny = (window as unknown as { Ext?: { getCmp: (id: string) => unknown } }).Ext;
        if (!ExtAny) return;
        const tree = ExtAny.getCmp(navId) as {
          getRootNode?: () => {
            cascadeBy: (fn: (node: {
              isRoot: () => boolean;
              isLeaf: () => boolean;
              get: (k: string) => string;
              getPath?: () => string;
              parentNode?: { expand?: (recursive?: boolean) => void; isRoot?: () => boolean; get?: (k: string) => string; parentNode?: unknown };
            }) => void) => void;
          };
          getView?: () => { focusNode?: (n: unknown) => void; scrollRowIntoView?: (n: unknown) => void };
          ensureVisible?: (n: unknown) => void;
          expandPath?: (p: string) => void;
        } | undefined;
        if (!tree || !tree.getRootNode) return;

        const clean = (s: string) => String(s || '').replace(/<[^>]+>/g, '').trim().toLowerCase();
        const wantLeaf = clean(targetText);
        const wantJoined = targetPath ? targetPath.map(clean).join('>') : '';

        let matched: unknown = null;
        tree.getRootNode().cascadeBy((node) => {
          if (matched || node.isRoot() || !node.isLeaf()) return;
          const t = clean(node.get('text'));
          if (t !== wantLeaf) return;
          if (wantJoined) {
            const parts: string[] = [t];
            let p = node.parentNode;
            while (p && p.isRoot && !p.isRoot()) {
              const pt = clean(p.get ? p.get('text') : '');
              if (pt) parts.unshift(pt);
              p = p.parentNode as typeof p;
            }
            if (parts.join('>') !== wantJoined) return;
          }
          matched = node;
        });

        if (!matched) return;
        try {
          let p = (matched as { parentNode?: { expand?: () => void; isRoot?: () => boolean; parentNode?: unknown } }).parentNode;
          const chain: Array<{ expand?: () => void }> = [];
          while (p && p.isRoot && !p.isRoot()) {
            chain.unshift(p);
            p = p.parentNode as typeof p;
          }
          for (const folder of chain) folder.expand?.();
          if (typeof tree.ensureVisible === 'function') {
            tree.ensureVisible(matched);
          } else {
            tree.getView?.()?.focusNode?.(matched);
          }
        } catch {
          // Best-effort scroll
        }
      },
      { navId: `${moduleKey}-navigation`, targetText: leafText, targetPath: navPath }
    );

    await this.page.waitForTimeout(250);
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

    await target.scrollIntoViewIfNeeded().catch(() => {});
    await target.click();
    await this.page.waitForTimeout(450);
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
      await this.page.waitForTimeout(180);
    }
    await waitForExtMasksToClear(this.page, 8_000).catch(() => {});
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
      return !navPath.some((p) => /\breports?\b|\baudit\s*trail/i.test(p));
    }
    const joined = navPath.join(' > ');
    return !SKIP_CRUD_PATH_PATTERNS.some((re) => re.test(joined));
  }

  /**
   * Runs visual Create -> Save (with required-field recovery) -> Search -> Open -> Edit -> Save
   * on the currently open ListBase sub-module tab!
   */
  async runAutoCrudOnCurrentTab(
    moduleWindow: Locator,
    leafLabel: string
  ): Promise<{ status: 'PASS' | 'FAIL' | 'SKIPPED'; note: string; createdToken?: string; createdCode?: string }> {
    const newBtn = moduleWindow
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*New\s*$/i })
      .first();

    if ((await newBtn.count()) === 0 || !(await newBtn.isVisible())) {
      this.log('[SKIP] No New button (read-only / config screen)');
      return { status: 'SKIPPED', note: 'No New button (read-only / configuration / non-list view)' };
    }

    const data = createAutoTestData(leafLabel);
    const lowerLabel = leafLabel.toLowerCase();

    // 1. Click New
    this.log(`[CLICK] New (${leafLabel})`);
    await newBtn.click();
    await this.page.waitForTimeout(450);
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

    // 2. Module-specific pre-steps where selecting a dropdown reveals additional required fields
    if (lowerLabel === 'shift schedules') {
      this.log('[DROPDOWN] Shift Schedule Type -> Fixed');
      await selectExtComboOption(this.page, moduleWindow, 'shift_schedule_type_id', /Fixed/i).catch(() => {});
      await this.page.waitForTimeout(350);
      await fillExtField(moduleWindow, 'working_hours', '8').catch(() => {});
      await fillExtField(moduleWindow, 'break_hours', '1').catch(() => {});
      await fillExtField(moduleWindow, 'start_time', '08:00 AM').catch(() => {});
      await fillExtField(moduleWindow, 'end_time', '05:00 PM').catch(() => {});
    }

    // 3. Auto-fill ALL visible required fields + dropdowns across the active tab AND all inner sub-tabs
    const searchToken = await this.fillAllFormTabs(moduleWindow, lowerLabel, data, false);

    // 4. Click Save (with up to 2 automatic recovery passes if ExtJS flags any remaining required field)
    let errOnSave: string | null = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      this.log(`[CLICK] Save (attempt ${attempt})`);
      await saveBtn.click();
      await this.page.waitForTimeout(750);
      await waitForExtMasksToClear(this.page, 20_000).catch(() => {});

      errOnSave = await this.captureAndCloseAnyErrorDialog();
      if (!errOnSave) break;

      if (/Required field\/s is empty/i.test(errOnSave) && attempt < 2) {
        this.log(`[RETRY] Missing required field(s) detected — scanning all tabs & dropdowns to complete them...`);
        await this.fillAllFormTabs(moduleWindow, lowerLabel, data, true);
        continue;
      }
      break;
    }

    if (errOnSave) {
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
    const savedCodeInput = moduleWindow.locator('input[name="code"]:visible').last();
    const createdCode =
      (await savedCodeInput.count()) > 0
        ? (await savedCodeInput.inputValue().catch(() => '')).trim()
        : '';
    this.log(`[SAVED] Record saved cleanly ("${searchToken}"${createdCode ? `, code: "${createdCode}"` : ''})`);

    // 5. Switch back to the List tab, Search for the record, and verify it appears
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
      this.log(`[SEARCH] Searching grid for "${searchToken}"`);
      await searchInput.click();
      await searchInput.fill('');
      await searchInput.fill(searchToken);
      await searchInput.press('Enter');
      await this.page.waitForTimeout(550);
      await waitForExtMasksToClear(this.page, 10_000).catch(() => {});

      const matchedRow = moduleWindow
        .locator('.x-grid-view:visible table.x-grid-item, .x-grid-view:visible tr.x-grid-row')
        .filter({ hasText: searchToken })
        .first();

      foundInSearch = await matchedRow.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false);

      // 6. Edit Flow: double-click found row -> Edit -> update remarks/middle_name -> Save
      if (foundInSearch) {
        this.log('[EDIT] Opening saved record from grid & updating');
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
            await middleField.fill(data.person.middleName);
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
      createdToken: searchToken,
      createdCode: createdCode || undefined,
    };
  }

  /**
   * Fills the currently visible tab AND walks through EVERY inner form sub-tab
   * (e.g., Employees: Personal / Employment / Compensation / Tax / Payroll / Timekeeping;
   * Earnings/Deductions/Allowances: Options; Shift Schedules: Cutoff/Overtime tabs, etc.)
   * so all required fields and dropdowns across every tab are visibly clicked and populated.
   */
  private async fillAllFormTabs(
    moduleWindow: Locator,
    lowerLabel: string,
    data: ReturnType<typeof createAutoTestData>,
    onlyInvalidOrEmptyRequired: boolean
  ): Promise<string> {
    let searchToken = await this.autoFillVisibleFields(moduleWindow, lowerLabel, data, onlyInvalidOrEmptyRequired);

    // Find inner tab bars inside the active FormBase (index >= 1, since index 0 is the module's outer List/Form tabbar)
    const innerTabBars = moduleWindow.locator('.x-tab-bar:visible');
    const barCount = await innerTabBars.count();

    if (barCount > 1) {
      for (let b = 1; b < barCount; b++) {
        const bar = innerTabBars.nth(b);
        const tabs = bar.locator('.x-tab:visible');
        const tabCount = await tabs.count();
        if (tabCount <= 1) continue;

        for (let t = 0; t < tabCount; t++) {
          const tab = tabs.nth(t);
          const tabText = ((await tab.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
          // Skip read-only history/audit/attachment sub-tabs
          if (!tabText || /audit|history|log|attachment|document/i.test(tabText)) continue;

          this.log(`[TAB] ${tabText}`);
          await tab.click().catch(() => {});
          await this.page.waitForTimeout(300);
          await waitForExtMasksToClear(this.page, 8_000).catch(() => {});

          const token = await this.autoFillVisibleFields(moduleWindow, lowerLabel, data, onlyInvalidOrEmptyRequired);
          if (token && lowerLabel === 'employees' && !searchToken) {
            searchToken = token;
          }
        }
      }
    }

    return searchToken || data.name;
  }

  /**
   * Inspects ALL visible inputs inside the active form panel (keyed by DOM `id`, NOT deduplicated by `name`,
   * and INCLUDING `readOnly` ExtJS comboboxes/timefields/datefields!) and fills them with realistic data.
   */
  private async autoFillVisibleFields(
    moduleWindow: Locator,
    lowerLabel: string,
    data: ReturnType<typeof createAutoTestData>,
    onlyInvalidOrEmptyRequired: boolean
  ): Promise<string> {
    const gov = generateSyntheticGovIds();
    const strongPass = `PenBro!${data.shortTs}Aa`;

    const fields: InspectedField[] = await moduleWindow.evaluate((root) => {
      const els = Array.from(
        root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          'input[name]:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea[name]'
        )
      );
      const seenIds = new Set<string>();
      const out: InspectedField[] = [];

      for (const el of els) {
        if (!el.name) continue;
        // Skip grid search inputs outside the form
        if (el.closest('.grid-search')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const style = window.getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') continue;

        const key = el.id || `${el.name}_${Math.round(rect.top)}_${Math.round(rect.left)}`;
        if (seenIds.has(key)) continue;
        seenIds.add(key);

        const formItem = el.closest('.x-form-item');
        const labelText = (formItem?.querySelector('label')?.textContent || '').replace(/\s+/g, ' ').trim();
        const triggerWrap = el.closest('.x-form-trigger-wrap');
        const hasDateTrigger = !!triggerWrap?.querySelector('.x-form-date-trigger');
        const hasTimeTrigger = !!triggerWrap?.querySelector('.x-form-time-trigger');
        const hasSpinner = !!triggerWrap?.querySelector('.x-form-spinner-up');
        const hasArrowOrTrigger = !!triggerWrap?.querySelector('.x-form-arrow-trigger, .x-form-trigger');

        const lowerName = el.name.toLowerCase();
        const lowerLbl = labelText.toLowerCase();
        const isDayOrType = /\b(day|type|status|group|mode|basis|rule|schedule|period|date)\b/i.test(lowerLbl);
        const isTime =
          hasTimeTrigger ||
          (hasArrowOrTrigger && !hasDateTrigger && !isDayOrType && /\btime\b|start_time|end_time|cutoff_time/i.test(`${lowerName} ${lowerLbl}`));
        const isCombo = hasArrowOrTrigger && !hasDateTrigger && !hasSpinner && !isTime;
        const isNumber = hasSpinner || el.getAttribute('role') === 'spinbutton';
        const isInvalid =
          el.classList.contains('x-form-invalid-field') ||
          el.getAttribute('aria-invalid') === 'true' ||
          !!formItem?.classList.contains('x-form-invalid');
        const isRequired =
          isInvalid ||
          el.classList.contains('x-form-required-field') ||
          el.getAttribute('aria-required') === 'true' ||
          labelText.includes('*');

        out.push({
          id: el.id,
          name: el.name,
          label: labelText || el.name,
          tag: el.tagName.toLowerCase(),
          type: (el.getAttribute('type') || 'text').toLowerCase(),
          value: el.value || '',
          readOnly: el.readOnly,
          disabled: el.disabled,
          isCombo,
          isDate: hasDateTrigger,
          isTime,
          isNumber,
          isRequired,
          isInvalid,
          placeholder: el.getAttribute('placeholder') || '',
        });
      }
      return out;
    });

    let primarySearchToken = lowerLabel === 'employees' ? data.person.lastName : data.name;

    for (const f of fields) {
      if (f.disabled) continue;

      // IMPORTANT: ExtJS comboboxes/timefields/datefields with `editable: false` have `readOnly = true`!
      // Only skip readOnly on plain text/number inputs that do NOT have a dropdown/picker trigger.
      if (f.readOnly && !f.isCombo && !f.isTime && !f.isDate) continue;

      // Skip already-populated valid fields (except remarks on initial pass)
      if (!f.isInvalid && f.value.trim() !== '' && f.name !== 'remarks') continue;

      if (onlyInvalidOrEmptyRequired && !f.isRequired && !f.isInvalid) continue;

      const fieldLocator = f.id
        ? moduleWindow.locator(`[id="${f.id}"]:visible`).first()
        : moduleWindow.locator(`${f.tag}[name="${f.name}"]:visible`).last();

      const lname = f.name.toLowerCase();
      const llabel = f.label.toLowerCase();

      // 1. Timefields (e.g., Cleanup Cutoff Time Before Shift*, Start Time*, End Time*)
      if (f.isTime) {
        if (f.isRequired || f.isInvalid || /cutoff|start_time|end_time/i.test(`${lname} ${llabel}`)) {
          const isAfter = /after|end|out/i.test(`${lname} ${llabel}`);
          const preferredTime = isAfter ? /5:00 PM|6:00 PM|17:00|18:00/i : /8:00 AM|7:00 AM|08:00|07:00/i;
          const fallbackVal = isAfter ? '05:00 PM' : '08:00 AM';
          this.log(`[TIME] ${f.label} -> opening dropdown`);
          const picked = await selectExtComboByInput(this.page, fieldLocator, preferredTime)
            .catch(() => selectExtComboByInput(this.page, fieldLocator))
            .catch(async () => {
              if (!f.readOnly) {
                await fieldLocator.click().catch(() => {});
                await fieldLocator.fill(fallbackVal).catch(() => {});
                await fieldLocator.blur().catch(() => {});
              }
              return fallbackVal;
            });
          this.log(`[TIME] ${f.label} = "${picked}"`);
        }
        continue;
      }

      // 2. Comboboxes / Dropdowns (fill all required combos, plus key Employee/Payroll/Timesheet combos!)
      if (f.isCombo) {
        const isEmployeeKeyCombo =
          lowerLabel === 'employees' &&
          /department|position|branch|employment|pay_group|shift|payout|tax|region|gender|civil|company|location|salary_rate/i.test(
            `${lname} ${llabel}`
          );
        if (f.isRequired || f.isInvalid || isEmployeeKeyCombo) {
          this.log(`[DROPDOWN] ${f.label} -> opening list`);
          const picked = await selectExtComboByInput(this.page, fieldLocator).catch(() => '');
          if (picked) {
            this.log(`[DROPDOWN] ${f.label} = "${picked}"`);
          }
        }
        continue;
      }

      // 3. Datefields
      if (f.isDate || lname === 'date' || lname.endsWith('_date')) {
        if (f.isRequired || f.isInvalid || lname === 'date' || /birth|hire|start|effective/i.test(`${lname} ${llabel}`)) {
          let dateVal = generateFutureHolidayDate();
          if (/birth|dob/i.test(`${lname} ${llabel}`)) {
            dateVal = data.person.birthDate;
          } else if (/hire|start|effective|regular/i.test(`${lname} ${llabel}`)) {
            dateVal = data.person.hireDate;
          }
          this.log(`[DATE] ${f.label} = "${dateVal}"`);
          await this.safeFillLocator(fieldLocator, dateVal);
        }
        continue;
      }

      // 4. Realistic field-specific values (human profiles & HRIS/Payroll domain)
      let valueToFill: string | null = null;

      if (lname === 'code' || lname === 'employee_no' || lname === 'emp_no' || lname === 'id_no') {
        valueToFill = lowerLabel === 'employees' ? `EMP-${data.shortTs}` : data.code;
      } else if (lname === 'last_name') {
        valueToFill = data.person.lastName;
        if (lowerLabel === 'employees') primarySearchToken = data.person.lastName;
      } else if (lname === 'first_name') {
        valueToFill = data.person.firstName;
      } else if (lname === 'middle_name') {
        valueToFill = data.person.middleName;
      } else if (lname === 'name' || lname === 'description' || lname === 'title') {
        valueToFill = data.name;
        if (lowerLabel !== 'employees') primarySearchToken = data.name;
      } else if (lname === 'username') {
        valueToFill = data.person.username;
        primarySearchToken = data.person.username;
      } else if (lname === 'password' || lname === 'confirm_password') {
        valueToFill = strongPass;
      } else if (lname.includes('email')) {
        if (f.isRequired || lowerLabel === 'employees' || lowerLabel === 'users') {
          valueToFill = data.person.email;
        }
      } else if (/mobile|cell/i.test(lname)) {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = data.person.mobile;
      } else if (/phone|tel/i.test(lname)) {
        if (f.isRequired) valueToFill = data.person.phone;
      } else if (/address|street/i.test(lname)) {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = data.person.address;
      } else if (/city/i.test(lname)) {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = data.person.city;
      } else if (/zip/i.test(lname)) {
        if (f.isRequired) valueToFill = data.person.zipCode;
      } else if (lname === 'tin' || lname === 'tin_no') {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = gov.tin;
      } else if (lname === 'sss_no' || lname === 'sss') {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = gov.sss;
      } else if (lname === 'philhealth_no' || lname === 'philhealth') {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = gov.philhealth;
      } else if (lname === 'pag_ibig_no' || lname === 'pagibig_no' || lname === 'hdmf_no') {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = gov.pagibig;
      } else if (/salary|basic_pay|monthly_rate/i.test(`${lname} ${llabel}`)) {
        if (f.isRequired || lowerLabel === 'employees') valueToFill = data.person.monthlySalary;
      } else if (/daily_rate|rate/i.test(`${lname} ${llabel}`) && f.isNumber) {
        if (f.isRequired) valueToFill = data.person.dailyRate;
      } else if (lname === 'remarks' || lname === 'notes') {
        valueToFill = data.remarks;
      } else if (f.isRequired || f.isInvalid) {
        // Generic required fallback
        if (f.isNumber || /hour|minute|day|count|index|amount|percent|limit|max|min|age/i.test(`${lname} ${llabel}`)) {
          valueToFill = lname.includes('sort') ? '99' : /hour/i.test(lname) ? '8' : '1';
        } else {
          valueToFill = data.name;
        }
      }

      if (valueToFill !== null) {
        this.log(`[FILL] ${f.label} = "${lname.includes('password') ? '********' : valueToFill}"`);
        await this.safeFillLocator(fieldLocator, valueToFill);
      }
    }

    return primarySearchToken;
  }

  private async safeFillLocator(locator: Locator, value: string): Promise<void> {
    try {
      await locator.scrollIntoViewIfNeeded({ timeout: 4_000 }).catch(() => {});
      await locator.click({ timeout: 5_000 });
      await locator.fill('');
      await locator.fill(value);
      await locator.blur();
    } catch {
      // Ignore transient detached/readonly errors
    }
  }
}
