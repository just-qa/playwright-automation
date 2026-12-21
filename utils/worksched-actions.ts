import { Locator, Page, expect } from '@playwright/test';
import {
  WorkSchedErrorMonitor,
  WorkSchedModuleTarget,
  enableFlutterSemantics,
} from './worksched-helper';
import { getWorkSchedModuleConfig } from './smart-e2e/module-matrix.config';
import { switchWorkSchedView } from './smart-e2e/view-switcher';

export interface WorkSchedActionSummary {
  crud: 'PASS' | 'SKIPPED';
  reprocess: 'PASS' | 'SKIPPED';
  report: 'PASS' | 'SKIPPED';
  notes: string[];
}

export interface ParameterSetResult {
  dropdowns: number;
  dates: number;
  textsAndNumbers: number;
  toggles: number;
  filterModals: number;
  total: number;
}

const LOADER_SELECTOR =
  '.loading-overlay:visible, .spinner:visible, .loading-mask:visible, .mat-progress-spinner:visible, .v-progress-circular:visible, .ant-spin-spinning:visible, [role="progressbar"]:visible, [aria-busy="true"]:visible';

const PLACEHOLDER_OPTION_RE = /^\s*(|-+|--\s*select.*|select\b.*|choose\b.*|please select.*|none|n\/a)\s*$/i;
const ERROR_TEXT_RE =
  /\b(failed|error occurred|something went wrong|internal server error|cannot be empty|no data found|required field|500)\b/i;
const SUCCESS_TEXT_RE = /\b(success|successfully|completed|saved|updated|deleted|reprocessed|done)\b/i;

export async function waitForLoadingToHide(page: Page, timeoutMs = 20_000): Promise<void> {
  const loaders = page.locator(LOADER_SELECTOR);
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if ((await loaders.count()) === 0) break;
    await page.waitForTimeout(250);
  }
  await page.waitForLoadState('networkidle', { timeout: 6_000 }).catch(() => {});
  await page.waitForTimeout(300);
}

export function findActionButton(page: Page, labelRe: RegExp): Locator {
  return page
    .locator(
      'flt-semantics[role="button"], button:visible:not([disabled]), [role="button"]:visible:not([aria-disabled="true"])'
    )
    .filter({ hasText: labelRe })
    .first();
}

export async function isButtonAvailable(locator: Locator, timeoutMs = 2_000): Promise<boolean> {
  const attached = await locator
    .waitFor({ state: 'attached', timeout: timeoutMs })
    .then(() => true)
    .catch(() => false);
  if (!attached) return false;
  const ariaDisabled = await locator.getAttribute('aria-disabled').catch(() => null);
  return ariaDisabled !== 'true';
}

export async function confirmModalIfVisible(page: Page, timeoutMs = 4_000): Promise<boolean> {
  await enableFlutterSemantics(page, 2_000);
  const confirmBtn = findActionButton(page, /^\s*(yes|confirm|ok|proceed|continue|delete|reprocess)\s*$/i);
  const visible = await confirmBtn
    .waitFor({ state: 'attached', timeout: timeoutMs })
    .then(() => true)
    .catch(() => false);
  if (!visible) return false;

  await confirmBtn.click();
  await waitForLoadingToHide(page, 20_000);
  return true;
}

export async function readStatusFeedback(page: Page): Promise<string> {
  const toast = page
    .locator('[role="alert"], [role="status"], .toast:visible, .snackbar:visible, .ant-message:visible')
    .first();
  if ((await toast.count()) > 0) {
    return ((await toast.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
  }
  const semTexts = await page.locator('flt-semantics').allInnerTexts().catch(() => []);
  const hit = semTexts.find((t) => SUCCESS_TEXT_RE.test(t) || ERROR_TEXT_RE.test(t));
  return hit ? hit.replace(/\s+/g, ' ').trim() : '';
}

export async function clickRefreshAndWait(page: Page): Promise<boolean> {
  await enableFlutterSemantics(page, 2_000);
  const refreshBtn = findActionButton(page, /^\s*refresh\s*$/i);
  if (!(await isButtonAvailable(refreshBtn, 2_500))) return false;
  await refreshBtn.click();
  await waitForLoadingToHide(page, 15_000);
  await enableFlutterSemantics(page, 2_000);
  return true;
}

export async function searchInGrid(page: Page, query: string): Promise<boolean> {
  const searchBox = page
    .getByRole('textbox', { name: /search/i })
    .or(page.locator('input[placeholder*="search" i]:visible, input[type="search"]:visible'))
    .first();

  const ready = await searchBox
    .waitFor({ state: 'attached', timeout: 3_000 })
    .then(() => true)
    .catch(() => false);
  if (!ready) return false;

  await searchBox.click({ force: true });
  await searchBox.fill('', { force: true });
  await searchBox.fill(query, { force: true });
  await searchBox.press('Enter').catch(() => {});
  await waitForLoadingToHide(page, 12_000);
  await enableFlutterSemantics(page, 2_000);
  return true;
}

function formatDateRange(): { isoFrom: string; isoTo: string; usFrom: string; usTo: string } {
  const to = new Date();
  const from = new Date(to.getFullYear(), to.getMonth(), 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    isoFrom: `${from.getFullYear()}-${pad(from.getMonth() + 1)}-${pad(from.getDate())}`,
    isoTo: `${to.getFullYear()}-${pad(to.getMonth() + 1)}-${pad(to.getDate())}`,
    usFrom: `${pad(from.getMonth() + 1)}/${pad(from.getDate())}/${from.getFullYear()}`,
    usTo: `${pad(to.getMonth() + 1)}/${pad(to.getDate())}/${to.getFullYear()}`,
  };
}

/**
 * 1A. Dropdowns / Lookups: opens visible enabled dropdowns and selects the first valid non-placeholder option.
 */
export async function setSmartDropdowns(page: Page, maxControls = 8): Promise<number> {
  let countSet = 0;
  const controls = page.locator(
    'select:visible:not([disabled]), [role="combobox"]:visible:not([aria-disabled="true"]), flt-semantics[role="button"][aria-haspopup="listbox"]'
  );
  const total = Math.min(await controls.count(), maxControls);

  for (let i = 0; i < total; i++) {
    const ctrl = controls.nth(i);
    const tag = await ctrl.evaluate((el) => el.tagName.toLowerCase()).catch(() => '');

    if (tag === 'select') {
      const selected = await ctrl.evaluate((el) => {
        const s = el as HTMLSelectElement;
        const current = s.options[s.selectedIndex];
        if (current && current.value && !/select|choose|none/i.test(current.text)) return 'already-set';
        const valid = Array.from(s.options).find(
          (o) => !o.disabled && o.value.trim() !== '' && !/^\s*(|-+|--\s*select.*|select\b.*|choose\b.*|none)\s*$/i.test(o.text)
        );
        return valid ? valid.value : '';
      }).catch(() => '');

      if (selected && selected !== 'already-set') {
        await ctrl.selectOption(selected).catch(() => {});
        await ctrl.press('Tab').catch(() => {});
        countSet++;
      }
      continue;
    }

    await ctrl.click().catch(() => {});
    await page.waitForTimeout(300);

    const options = page.locator(
      '[role="option"]:visible:not([aria-disabled="true"]), flt-semantics[role="menuitem"], .ant-select-item-option:visible'
    );
    const optCount = Math.min(await options.count(), 12);
    let picked = false;
    for (let j = 0; j < optCount; j++) {
      const opt = options.nth(j);
      const text = ((await opt.innerText().catch(() => '')) || '').trim();
      if (!text || PLACEHOLDER_OPTION_RE.test(text)) continue;
      await opt.click().catch(() => {});
      await page.waitForTimeout(250);
      countSet++;
      picked = true;
      break;
    }
    if (!picked) {
      await page.keyboard.press('Escape').catch(() => {});
    }
  }

  return countSet;
}

/**
 * 1B. Clickable filter/setter triggers: click -> wait for modal/list -> pick valid item & apply.
 */
export async function applyClickableFilterSetters(page: Page): Promise<number> {
  let applied = 0;
  const trigger = findActionButton(page, /^\s*(filter|filters|parameters|set\s*filter|select\s*employee)\s*$/i);
  if (!(await isButtonAvailable(trigger, 1_500))) return 0;

  await trigger.click();
  await waitForLoadingToHide(page, 8_000);
  await enableFlutterSemantics(page, 2_000);

  const modal = page.locator('[role="dialog"]:visible, .modal:visible, .drawer:visible, flt-semantics[role="dialog"]').last();
  if (!(await modal.waitFor({ state: 'attached', timeout: 3_000 }).then(() => true).catch(() => false))) {
    return 0;
  }

  await setSmartDropdowns(page, 4);
  await setDateRangeFields(page);

  const applyBtn = findActionButton(page, /^\s*(apply|ok|filter|done|confirm)\s*$/i);
  if (await isButtonAvailable(applyBtn, 2_000)) {
    await applyBtn.click();
    await waitForLoadingToHide(page, 12_000);
    applied++;
  } else {
    await page.keyboard.press('Escape').catch(() => {});
  }

  return applied;
}

/**
 * 1C. Dates: sets valid ordered Date From / Date To ranges and triggers blur/Tab.
 */
export async function setDateRangeFields(page: Page): Promise<number> {
  const dates = formatDateRange();
  let setCount = 0;

  const dateInputs = page.locator(
    'input[type="date"]:not([readonly]):not([disabled]), input[name*="date" i]:not([readonly]):not([disabled]), input[placeholder*="date" i]:not([readonly]):not([disabled]), input[aria-label*="date" i]:not([readonly]):not([disabled])'
  );
  const count = await dateInputs.count();

  for (let i = 0; i < count; i++) {
    const inp = dateInputs.nth(i);
    if (!(await inp.isVisible().catch(() => false))) continue;

    const meta = await inp
      .evaluate((el) => {
        const e = el as HTMLInputElement;
        return {
          type: (e.type || 'text').toLowerCase(),
          label: (e.name || e.id || e.placeholder || e.getAttribute('aria-label') || '').toLowerCase(),
          value: e.value || '',
        };
      })
      .catch(() => null);
    if (!meta) continue;

    const isEnd = /\b(to|end|until|thru)\b/i.test(meta.label) || (count >= 2 && i === 1 && !/\b(from|start)\b/i.test(meta.label));
    const val =
      meta.type === 'date'
        ? isEnd
          ? dates.isoTo
          : dates.isoFrom
        : isEnd
          ? dates.usTo
          : dates.usFrom;

    await inp.click({ force: true }).catch(() => {});
    await inp.fill(val, { force: true }).catch(() => {});
    await inp.press('Tab').catch(() => {});
    await inp.evaluate((el) => (el as HTMLElement).blur()).catch(() => {});
    setCount++;
  }

  return setCount;
}

/**
 * 1D. Text & Numbers: fills visible enabled controls with dummy data + timestamp and triggers blur/Tab.
 */
export async function fillTextAndNumberFields(
  page: Page,
  token: string,
  opts: { updateOnly?: boolean } = {}
): Promise<number> {
  let filled = 0;
  const inputs = page.locator(
    'textarea:not([readonly]):not([disabled]), input:not([type="hidden"]):not([type="date"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="submit"]):not([type="button"]):not([readonly]):not([disabled])'
  );
  const count = await inputs.count();

  for (let i = 0; i < count; i++) {
    const field = inputs.nth(i);
    if (!(await field.isVisible().catch(() => false))) continue;

    const meta = await field
      .evaluate((el) => {
        const inp = el as HTMLInputElement;
        return {
          type: (inp.type || 'text').toLowerCase(),
          name: (inp.name || inp.id || inp.placeholder || inp.getAttribute('aria-label') || '').toLowerCase(),
          value: inp.value || '',
        };
      })
      .catch(() => null);

    if (!meta || /search|filter|date/i.test(meta.name)) continue;
    if (opts.updateOnly && !/remark|reason|note|desc|comment|purpose/i.test(meta.name) && filled > 0) continue;

    let valueToFill = token;
    if (meta.type === 'time' || /time/i.test(meta.name)) {
      valueToFill = /end|out|to/i.test(meta.name) ? '17:00' : '08:00';
    } else if (meta.type === 'number' || /hour|qty|amount|days|count|rate/i.test(meta.name)) {
      valueToFill = opts.updateOnly ? '2' : '1';
    } else if (meta.type === 'email' || /email/i.test(meta.name)) {
      valueToFill = `qa.${Date.now()}@example.test`;
    }

    await field.click({ force: true }).catch(() => {});
    await field.fill(valueToFill, { force: true }).catch(() => {});
    await field.press('Tab').catch(() => {});
    await field.evaluate((el) => (el as HTMLElement).blur()).catch(() => {});
    filled++;
  }

  return filled;
}

/**
 * 1E. Checkboxes / Toggles: activates required/parameter checkboxes & switches (skips grid select-all & status filters).
 */
export async function setSmartCheckboxesAndToggles(page: Page): Promise<number> {
  let toggled = 0;
  const controls = page.locator(
    'input[type="checkbox"]:visible:not([disabled]), [role="switch"]:visible:not([aria-disabled="true"])'
  );
  const count = Math.min(await controls.count(), 6);

  for (let i = 0; i < count; i++) {
    const ctrl = controls.nth(i);
    const meta = await ctrl
      .evaluate((el) => {
        const inp = el as HTMLInputElement;
        const label = (inp.name || inp.id || inp.getAttribute('aria-label') || '').toLowerCase();
        const inTable = Boolean(el.closest('table, [role="grid"], [role="row"]'));
        const checked = inp.checked || el.getAttribute('aria-checked') === 'true';
        const required = inp.required || el.getAttribute('aria-required') === 'true';
        return { label, inTable, checked, required };
      })
      .catch(() => null);

    if (!meta || meta.inTable || meta.checked) continue;
    if (!meta.required && !/active|include|agree|confirm|enable/i.test(meta.label)) continue;

    await ctrl.click({ force: true }).catch(() => {});
    toggled++;
  }

  return toggled;
}

/**
 * Smart Parameter Setter: scans & populates visible enabled dropdowns, date ranges,
 * text/number inputs, required checkboxes/toggles, and clickable filter modals before
 * Save / Generate / Reprocess.
 */
export async function setSmartParameters(
  page: Page,
  token: string,
  opts: { updateOnly?: boolean; includeFilterModals?: boolean } = {}
): Promise<ParameterSetResult> {
  await enableFlutterSemantics(page, 2_000);

  const dropdowns = opts.updateOnly ? 0 : await setSmartDropdowns(page);
  const dates = opts.updateOnly ? 0 : await setDateRangeFields(page);
  const textsAndNumbers = await fillTextAndNumberFields(page, token, { updateOnly: opts.updateOnly });
  const toggles = opts.updateOnly ? 0 : await setSmartCheckboxesAndToggles(page);
  const filterModals = opts.includeFilterModals ? await applyClickableFilterSetters(page) : 0;

  return {
    dropdowns,
    dates,
    textsAndNumbers,
    toggles,
    filterModals,
    total: dropdowns + dates + textsAndNumbers + toggles + filterModals,
  };
}

function rowLocatorForToken(page: Page, token: string): Locator {
  return page
    .locator('tr:visible, [role="row"]:visible, flt-semantics')
    .filter({ hasText: token })
    .filter({ hasNotText: /\bApproved\b/i })
    .first();
}

/**
 * 2A. Create: clicks Create/New, runs Smart Parameter Setter, saves, confirms modal, waits for loaders.
 */
export async function runCreateAction(
  page: Page,
  token: string,
  createView: 'My Filings' | undefined = 'My Filings'
): Promise<{ created: boolean; params: ParameterSetResult; transactionNo?: string }> {
  await enableFlutterSemantics(page, 2_000);
  if (createView) {
    await switchWorkSchedView(page, createView);
  }

  const createBtn = findActionButton(page, /^\s*(\+\s*)?(create|new|add|file)\s*$/i);
  if (!(await isButtonAvailable(createBtn, 2_500))) {
    return {
      created: false,
      params: { dropdowns: 0, dates: 0, textsAndNumbers: 0, toggles: 0, filterModals: 0, total: 0 },
    };
  }

  await createBtn.click();
  await waitForLoadingToHide(page, 12_000);
  await enableFlutterSemantics(page, 2_000);

  const params = await setSmartParameters(page, token, { updateOnly: false, includeFilterModals: false });
  const saveBtn = findActionButton(page, /^\s*(save|submit)\s*$/i);
  await expect(saveBtn, 'Save/Submit button should be available in Create form').toBeAttached({
    timeout: 10_000,
  });

  await saveBtn.click();
  await confirmModalIfVisible(page, 3_000);
  await waitForLoadingToHide(page, 15_000);
  await enableFlutterSemantics(page, 2_000);

  // Try to capture generated Transaction No (e.g. PF-000531, LV-000123) for exact row targeting
  const rowText = ((await rowLocatorForToken(page, token).innerText().catch(() => '')) || '').trim();
  const txMatch = /\b([A-Z]{2,5}-\d{4,})\b/.exec(rowText);

  return { created: true, params, transactionNo: txMatch?.[1] };
}

/**
 * Approval helper: switches to "For Approvals", searches the current run's Transaction No,
 * and executes Approve / Disapprove / Undo strictly on that test transaction.
 */
export async function runApprovalAction(
  page: Page,
  transactionNoOrToken: string,
  decision: 'Approve' | 'Disapprove' | 'Undo'
): Promise<boolean> {
  const switched = await switchWorkSchedView(page, 'For Approvals');
  if (!switched) return false;

  await clickRefreshAndWait(page);
  await searchInGrid(page, transactionNoOrToken);

  const row = page
    .locator('tr:visible, [role="row"]:visible, flt-semantics')
    .filter({ hasText: transactionNoOrToken })
    .first();

  if (!(await row.waitFor({ state: 'attached', timeout: 8_000 }).then(() => true).catch(() => false))) {
    return false;
  }

  await row.click();
  await waitForLoadingToHide(page, 8_000);

  const actionBtn = findActionButton(page, new RegExp(`^\\s*${decision}\\s*$`, 'i'));
  if (!(await isButtonAvailable(actionBtn, 3_000))) return false;

  await actionBtn.click();
  await confirmModalIfVisible(page, 4_000);
  await waitForLoadingToHide(page, 15_000);
  await clickRefreshAndWait(page);
  return true;
}

/**
 * 2B. Refresh & Read: clicks Refresh, searches for the created token, asserts new row exists.
 */
export async function runRefreshAndVerifyAction(page: Page, token: string): Promise<boolean> {
  await clickRefreshAndWait(page);
  await searchInGrid(page, token);

  const row = rowLocatorForToken(page, token);
  await expect(row, `Created row matching "${token}" should appear after Refresh`).toBeAttached({
    timeout: 15_000,
  });
  return true;
}

/**
 * 2C. Update: opens newly created non-Approved row, edits via Smart Parameter Setter, saves, refreshes, asserts persistence.
 */
export async function runUpdateAction(
  page: Page,
  token: string,
  updatedToken: string
): Promise<boolean> {
  const row = rowLocatorForToken(page, token);
  await expect(row, `Target row "${token}" (non-Approved) should be attached before Update`).toBeAttached({
    timeout: 10_000,
  });
  await row.click();
  await waitForLoadingToHide(page, 10_000);
  await enableFlutterSemantics(page, 2_000);

  const editBtn = findActionButton(page, /^\s*edit\s*$/i);
  if (await isButtonAvailable(editBtn, 3_000)) {
    await editBtn.click();
    await waitForLoadingToHide(page, 10_000);
  }

  const params = await setSmartParameters(page, updatedToken, { updateOnly: true });
  if (params.textsAndNumbers === 0) return false;

  const saveBtn = findActionButton(page, /^\s*(save|update|submit)\s*$/i);
  await expect(saveBtn, 'Save/Update button should be available during Update').toBeAttached({
    timeout: 10_000,
  });
  await saveBtn.click();
  await confirmModalIfVisible(page, 3_000);
  await waitForLoadingToHide(page, 15_000);

  await clickRefreshAndWait(page);
  await searchInGrid(page, updatedToken);

  const updatedRow = rowLocatorForToken(page, updatedToken);
  await expect(updatedRow, `Updated value "${updatedToken}" should persist after Refresh`).toBeAttached({
    timeout: 15_000,
  });
  return true;
}

/**
 * 2D. Delete: targets ONLY the newly created row (strictly skips Approved rows), confirms, refreshes, asserts gone.
 */
export async function runDeleteAction(page: Page, token: string): Promise<boolean> {
  await searchInGrid(page, token);

  const targetRow = rowLocatorForToken(page, token);
  if (!(await targetRow.waitFor({ state: 'attached', timeout: 8_000 }).then(() => true).catch(() => false))) {
    return false;
  }

  const rowText = ((await targetRow.innerText().catch(() => '')) || '').trim();
  expect(rowText, 'Safety guard: must never delete an Approved row').not.toMatch(/\bApproved\b/i);

  const inlineDelete = targetRow
    .locator('flt-semantics[role="button"], button:visible, [role="button"]:visible')
    .filter({ hasText: /^\s*(delete|remove|cancel)\s*$/i })
    .first();

  if (await isButtonAvailable(inlineDelete, 2_000)) {
    await inlineDelete.click();
  } else {
    await targetRow.click();
    await waitForLoadingToHide(page, 8_000);
    await enableFlutterSemantics(page, 2_000);

    const deleteBtn = findActionButton(page, /^\s*(delete|remove|cancel)\s*$/i);
    if (!(await isButtonAvailable(deleteBtn, 3_000))) return false;
    await deleteBtn.click();
  }

  await confirmModalIfVisible(page, 5_000);
  await waitForLoadingToHide(page, 15_000);
  await clickRefreshAndWait(page);
  await searchInGrid(page, token);

  await expect(
    rowLocatorForToken(page, token),
    `Deleted row "${token}" should no longer exist after Refresh`
  ).toHaveCount(0, { timeout: 12_000 });
  return true;
}

/**
 * 3. Reprocess: sets required parameters first, clicks Reprocess, confirms modal, waits for mask to hide, asserts status.
 */
export async function runReprocessAction(
  page: Page,
  token: string,
  monitor: WorkSchedErrorMonitor
): Promise<{ ran: boolean; statusText: string }> {
  await enableFlutterSemantics(page, 2_000);
  const reprocessBtn = findActionButton(page, /^\s*reprocess\s*$/i);
  if (!(await isButtonAvailable(reprocessBtn, 2_500))) {
    return { ran: false, statusText: '' };
  }

  await setSmartParameters(page, token, { updateOnly: false, includeFilterModals: true });
  await reprocessBtn.click();
  await confirmModalIfVisible(page, 5_000);
  await waitForLoadingToHide(page, 30_000);
  await enableFlutterSemantics(page, 2_000);

  const feedback = await readStatusFeedback(page);
  if (feedback) {
    expect(feedback, `Reprocess returned error feedback: "${feedback}"`).not.toMatch(ERROR_TEXT_RE);
  }
  monitor.assertNoErrors('WorkSched Reprocess');
  return { ran: true, statusText: feedback || 'Reprocess completed cleanly' };
}

/**
 * 4. Reports: sets report type, date ranges, and filter modals -> clicks Generate/Preview ->
 * waits for grid/PDF/export -> asserts no error toast or HTTP 500.
 */
export async function runReportAction(
  page: Page,
  moduleName: string,
  token: string,
  monitor: WorkSchedErrorMonitor
): Promise<{ ran: boolean; outputType: 'table' | 'pdf' | 'export' | 'rendered' }> {
  await setSmartParameters(page, token, { updateOnly: false, includeFilterModals: true });

  const generateBtn = findActionButton(
    page,
    /^\s*(generate|preview|view\s*report|print|export|download|run)\s*$/i
  );
  if (!(await isButtonAvailable(generateBtn, 3_000))) {
    monitor.assertNoErrors(`WorkSched Report > ${moduleName}`);
    return { ran: false, outputType: 'rendered' };
  }

  const downloadPromise = page.waitForEvent('download', { timeout: 6_000 }).catch(() => null);
  await generateBtn.click();
  await waitForLoadingToHide(page, 25_000);
  await enableFlutterSemantics(page, 2_000);

  const download = await downloadPromise;
  const feedback = await readStatusFeedback(page);
  if (feedback) {
    expect(feedback, `Report "${moduleName}" showed error feedback: "${feedback}"`).not.toMatch(ERROR_TEXT_RE);
  }
  monitor.assertNoErrors(`WorkSched Report > ${moduleName}`);

  if (download) return { ran: true, outputType: 'export' };
  if ((await page.locator('iframe:visible, embed[type*="pdf"], object[type*="pdf"]').count()) > 0) {
    return { ran: true, outputType: 'pdf' };
  }
  if ((await page.locator('table:visible, [role="grid"]:visible, [role="table"]:visible').count()) > 0) {
    return { ran: true, outputType: 'table' };
  }
  return { ran: true, outputType: 'rendered' };
}

/**
 * Smart Dynamic QA Runner orchestrator per WorkSched module.
 */
export async function runWorkSchedDynamicActions(
  page: Page,
  target: WorkSchedModuleTarget,
  monitor: WorkSchedErrorMonitor
): Promise<WorkSchedActionSummary> {
  const summary: WorkSchedActionSummary = {
    crud: 'SKIPPED',
    reprocess: 'SKIPPED',
    report: 'SKIPPED',
    notes: [],
  };

  const config = getWorkSchedModuleConfig(target.key) || getWorkSchedModuleConfig(target.name);
  const ts = Date.now().toString().slice(-6);
  const createToken = `WS_QA_${ts}`;
  const updateToken = `WS_QA_UPD_${ts}`;

  if (config?.actions.includes('report') || /report/i.test(target.name) || /report/i.test(target.key)) {
    const rep = await runReportAction(page, target.name, createToken, monitor);
    if (rep.ran) {
      summary.report = 'PASS';
      summary.notes.push(`Report generated (${rep.outputType})`);
    }
    return summary;
  }

  if (!config || config.actions.includes('reprocess')) {
    const reproc = await runReprocessAction(page, createToken, monitor);
    if (reproc.ran) {
      summary.reprocess = 'PASS';
      summary.notes.push(`Reprocess OK (${reproc.statusText})`);
    }
  }

  if (!config || config.actions.includes('create')) {
    const created = await runCreateAction(page, createToken, config?.defaultCreateView);
    if (created.created) {
      const lookupKey = created.transactionNo || createToken;
      await runRefreshAndVerifyAction(page, lookupKey);
      const updated = await runUpdateAction(page, lookupKey, updateToken);
      const deleteTarget = created.transactionNo || (updated ? updateToken : createToken);
      const deleted = await runDeleteAction(page, deleteTarget);

      summary.crud = 'PASS';
      summary.notes.push(
        `CRUD OK (tx=${created.transactionNo || createToken}, params=${created.params.total}, refresh=OK, update=${updated ? 'OK' : 'SKIP'}, delete=${deleted ? 'OK' : 'SKIP'})`
      );
      monitor.assertNoErrors(`WorkSched Actions > ${target.name}`);
      return summary;
    }
  }

  const refreshed = await clickRefreshAndWait(page);
  if (refreshed) summary.notes.push('Refresh OK');

  monitor.assertNoErrors(`WorkSched Actions > ${target.name}`);
  return summary;
}
