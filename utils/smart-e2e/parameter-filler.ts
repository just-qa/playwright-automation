import { Locator, Page } from '@playwright/test';
import { waitForExtMasksToClear } from '../extjsHelpers';
import { SmartE2EContext } from './context';

export interface SmartFillSummary {
  dropdowns: number;
  dates: number;
  numbers: number;
  texts: number;
  toggles: number;
}

const PLACEHOLDER_RE = /^\s*(|-+|--\s*select.*|select\b.*|choose\b.*|none|n\/a)\s*$/i;

/**
 * Scans all visible enabled controls inside `container` (dropdowns, dates,
 * numbers, text inputs, and checkboxes/toggles) and fills realistic data from
 * the shared `SmartE2EContext`, triggering `Tab` + `blur` on every field.
 */
export async function fillExtJsSmartParameters(
  page: Page,
  container: Locator,
  ctx: SmartE2EContext,
  opts: { enableToggles?: boolean; maxCombos?: number } = {}
): Promise<SmartFillSummary> {
  const summary: SmartFillSummary = {
    dropdowns: 0,
    dates: 0,
    numbers: 0,
    texts: 0,
    toggles: 0,
  };

  // 1. ExtJS & HTML Dropdowns/Combos -> pick first valid non-placeholder option
  const comboTriggers = container.locator(
    '.x-form-arrow-trigger:visible, select:visible:not([disabled]), [role="combobox"]:visible:not([aria-disabled="true"])'
  );
  const comboCount = Math.min(await comboTriggers.count(), opts.maxCombos ?? 8);

  for (let i = 0; i < comboCount; i++) {
    const trigger = comboTriggers.nth(i);
    const tag = await trigger.evaluate((el) => el.tagName.toLowerCase()).catch(() => '');

    if (tag === 'select') {
      const value = await trigger
        .evaluate((el) => {
          const s = el as HTMLSelectElement;
          const cur = s.options[s.selectedIndex];
          if (cur && cur.value && !/select|choose|none/i.test(cur.text)) return 'KEEP';
          const opt = Array.from(s.options).find(
            (o) => !o.disabled && o.value.trim() !== '' && !/^\s*(|-+|select\b.*|choose\b.*|none)\s*$/i.test(o.text)
          );
          return opt ? opt.value : '';
        })
        .catch(() => '');
      if (value && value !== 'KEEP') {
        await trigger.selectOption(value).catch(() => {});
        await trigger.press('Tab').catch(() => {});
        summary.dropdowns++;
      }
      continue;
    }

    // Check if paired ExtJS combo input already has a value
    const pairedInput = trigger.locator('xpath=ancestor::div[contains(@class,"x-form-item")][1]//input').first();
    const currentVal = ((await pairedInput.inputValue().catch(() => '')) || '').trim();
    if (currentVal && !PLACEHOLDER_RE.test(currentVal)) continue;

    await trigger.click().catch(() => {});
    await page.waitForTimeout(250);
    await waitForExtMasksToClear(page, 6_000).catch(() => {});

    const listItems = page.locator('.x-boundlist:visible .x-boundlist-item, [role="option"]:visible');
    const itemCount = Math.min(await listItems.count(), 10);
    let selected = false;

    for (let j = 0; j < itemCount; j++) {
      const item = listItems.nth(j);
      const txt = ((await item.innerText().catch(() => '')) || '').trim();
      if (!txt || PLACEHOLDER_RE.test(txt)) continue;
      await item.click().catch(() => {});
      await page.waitForTimeout(200);
      summary.dropdowns++;
      selected = true;
      break;
    }
    if (!selected) {
      await page.keyboard.press('Escape').catch(() => {});
    }
  }

  // 2. Visible enabled inputs & textareas (dates, numbers, text) with Tab + blur
  const inputs = container.locator(
    'textarea:not([readonly]):not([disabled]), input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="submit"]):not([type="button"]):not([readonly]):not([disabled])'
  );
  const inputCount = await inputs.count();

  for (let i = 0; i < inputCount; i++) {
    const field = inputs.nth(i);
    if (!(await field.isVisible().catch(() => false))) continue;

    const meta = await field
      .evaluate((el) => {
        const inp = el as HTMLInputElement;
        const formItem = el.closest('.x-form-item');
        const lbl = formItem?.querySelector('label')?.textContent || '';
        return {
          type: (inp.type || 'text').toLowerCase(),
          name: (inp.name || inp.id || '').toLowerCase(),
          label: `${lbl} ${inp.placeholder || ''} ${inp.getAttribute('aria-label') || ''}`.toLowerCase(),
          cls: inp.className || '',
          value: inp.value || '',
        };
      })
      .catch(() => null);

    if (!meta || /search|filter/i.test(`${meta.name} ${meta.label}`)) continue;
    if (meta.value.trim().length > 0 && !/remark|note|desc/i.test(`${meta.name} ${meta.label}`)) continue;

    const key = `${meta.name} ${meta.label}`;
    let val = '';

    if (meta.type === 'date' || /date|cutoff|period|effectiv|hire/i.test(key)) {
      const isEnd = /\b(to|end|thru|until)\b/i.test(key);
      val =
        meta.type === 'date'
          ? isEnd
            ? ctx.cutoff.cutoffEndIso
            : ctx.cutoff.cutoffStartIso
          : isEnd
            ? ctx.cutoff.cutoffEndUs
            : ctx.cutoff.cutoffStartUs;
      summary.dates++;
    } else if (meta.type === 'number' || /salary|rate|amount|hour|day|minute|qty|count/i.test(key)) {
      if (/salary|basic/i.test(key)) val = String(ctx.payroll.monthlySalary);
      else if (/daily/i.test(key)) val = String(ctx.payroll.dailyRate);
      else if (/overtime|ot/i.test(key)) val = String(ctx.attendance.overtimeHours);
      else if (/late/i.test(key)) val = String(ctx.attendance.lateMinutes);
      else if (/absent/i.test(key)) val = String(ctx.attendance.absentDays);
      else if (/deduct/i.test(key)) val = String(ctx.payroll.deductionAmount);
      else if (/allow|earn/i.test(key)) val = String(ctx.payroll.allowanceAmount);
      else val = '1';
      summary.numbers++;
    } else if (/email/i.test(key)) {
      val = ctx.employee.email;
      summary.texts++;
    } else if (/code|emp.*no/i.test(key)) {
      val = ctx.employee.employeeCode;
      summary.texts++;
    } else if (/last_?name/i.test(key)) {
      val = ctx.employee.lastName;
      summary.texts++;
    } else if (/first_?name/i.test(key)) {
      val = ctx.employee.firstName;
      summary.texts++;
    } else if (/middle_?name/i.test(key)) {
      val = ctx.employee.middleName;
      summary.texts++;
    } else if (/mobile|phone/i.test(key)) {
      val = ctx.employee.mobile;
      summary.texts++;
    } else {
      val = `${ctx.runId} QA Entry`;
      summary.texts++;
    }

    await field.click({ force: true }).catch(() => {});
    await field.fill(val, { force: true }).catch(() => {});
    await field.press('Tab').catch(() => {});
    await field.evaluate((el) => (el as HTMLElement).blur()).catch(() => {});
  }

  // 3. Required / Active Checkboxes & Toggles (skips grid selection checkboxes)
  if (opts.enableToggles !== false) {
    const checkboxes = container.locator(
      'input[type="checkbox"]:visible:not([disabled]), .x-form-checkbox:visible, [role="switch"]:visible:not([aria-disabled="true"])'
    );
    const cbCount = Math.min(await checkboxes.count(), 10);
    for (let i = 0; i < cbCount; i++) {
      const cb = checkboxes.nth(i);
      const info = await cb
        .evaluate((el) => {
          const inGrid = Boolean(el.closest('.x-grid-view, table.x-grid-item, [role="grid"]'));
          const formItem = el.closest('.x-form-item');
          const lbl = (formItem?.textContent || el.getAttribute('aria-label') || '').toLowerCase();
          const checked =
            (el as HTMLInputElement).checked ||
            el.getAttribute('aria-checked') === 'true' ||
            Boolean(formItem?.classList.contains('x-form-cb-checked'));
          return { inGrid, lbl, checked };
        })
        .catch(() => null);

      if (!info || info.inGrid || info.checked) continue;
      if (!/\b(active|enable|include|post|compute|allow|required)\b/i.test(info.lbl)) continue;

      await cb.click({ force: true }).catch(() => {});
      summary.toggles++;
    }
  }

  return summary;
}
