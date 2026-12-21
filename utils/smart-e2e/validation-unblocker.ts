import { Locator, Page } from '@playwright/test';
import { DesktopPage, MainModuleKey } from '../../pages/DesktopPage';
import { AutoCrudEngine } from '../../pages/AutoCrudEngine';
import { dismissExtMessageBoxIfVisible, waitForExtMasksToClear } from '../extjsHelpers';
import { SmartE2EContext } from './context';
import { fillExtJsSmartParameters } from './parameter-filler';

export interface ValidationUnblockRule {
  name: string;
  match: RegExp;
  setupTarget?: {
    windowKey: MainModuleKey;
    navPath: string[];
    leafText: string;
  };
  customHandler?: (page: Page, ctx: SmartE2EContext, validationText: string) => Promise<boolean>;
}

const VALIDATION_ERROR_RE =
  /Required field|is empty|inactive|not active|disabled|no\s+(active\s+)?(cutoff|schedule|pay\s*period|pay\s*cycle|time\s*sheet)|not\s+posted|must\s+be\s+(enabled|active|posted)|please\s+(select|enable|set|configure)/i;

/**
 * Reads any visible ExtJS message box / error window / toast validation message
 * and closes the dialog so recovery steps can run.
 */
export async function readAndDismissValidationMessage(page: Page): Promise<string | null> {
  const dialog = page
    .locator('.x-message-box:visible, .x-window:visible, [role="alert"]:visible, .toast:visible')
    .filter({ hasText: VALIDATION_ERROR_RE })
    .last();

  if ((await dialog.count()) === 0) return null;

  const text = ((await dialog.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
  const okBtn = dialog
    .locator('.x-btn:visible .x-btn-inner, button:visible')
    .filter({ hasText: /^\s*(OK|Close|Yes)\s*$/i })
    .first();

  if ((await okBtn.count()) > 0 && (await okBtn.isVisible())) {
    await okBtn.click().catch(() => {});
  } else {
    await dismissExtMessageBoxIfVisible(page, 'OK', 600);
  }
  await page.waitForTimeout(300);
  return text || 'Validation error detected';
}

async function openSetupAndFixPrecondition(
  page: Page,
  ctx: SmartE2EContext,
  target: { windowKey: MainModuleKey; navPath: string[]; leafText: string }
): Promise<boolean> {
  const desktop = new DesktopPage(page);
  const engine = new AutoCrudEngine(page);
  const win = await desktop.openMainModule(target.windowKey);

  try {
    await engine.ensureNavExpanded(win, target.windowKey);
    const clicked = await engine.clickTreeLeaf(win, target.windowKey, target.leafText, target.navPath);
    if (!clicked) return false;

    // If a New or Edit button exists, populate/activate the required setup and Save
    const editBtn = win
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Edit\s*$/i })
      .first();
    const newBtn = win
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*New\s*$/i })
      .first();

    if ((await editBtn.count()) > 0 && (await editBtn.isVisible())) {
      await editBtn.click();
      await waitForExtMasksToClear(page, 10_000).catch(() => {});
    } else if ((await newBtn.count()) > 0 && (await newBtn.isVisible())) {
      await newBtn.click();
      await waitForExtMasksToClear(page, 10_000).catch(() => {});
    }

    await fillExtJsSmartParameters(page, win, ctx, { enableToggles: true });

    const saveBtn = win
      .locator('.x-btn:visible:not(.x-item-disabled) .x-btn-inner')
      .filter({ hasText: /^\s*Save\s*$/i })
      .last();

    if ((await saveBtn.count()) > 0 && (await saveBtn.isVisible())) {
      await saveBtn.click();
      await waitForExtMasksToClear(page, 15_000).catch(() => {});
      await dismissExtMessageBoxIfVisible(page, 'OK', 1_200);
      return true;
    }
    return false;
  } finally {
    await engine.closeClosableCenterTabs(win).catch(() => {});
  }
}

export const DEFAULT_UNBLOCK_RULES: ValidationUnblockRule[] = [
  {
    name: 'Shift Schedule precondition',
    match: /shift\s*schedule|no\s+schedule/i,
    setupTarget: {
      windowKey: 'time_management',
      navPath: ['Master Files', 'Shift Schedules'],
      leafText: 'Shift Schedules',
    },
  },
  {
    name: 'Pay Cycle / Cutoff precondition',
    match: /pay\s*cycle|cutoff|pay\s*period/i,
    setupTarget: {
      windowKey: 'payroll',
      navPath: ['Master Files', 'Pay Cycles'],
      leafText: 'Pay Cycles',
    },
  },
  {
    name: 'Attendance Settings precondition',
    match: /attendance\s*setting|time\s*keeping\s*setting/i,
    setupTarget: {
      windowKey: 'time_management',
      navPath: ['Master Files', 'Attendance Settings'],
      leafText: 'Attendance Settings',
    },
  },
  {
    name: 'Timesheet Posted precondition',
    match: /time\s*sheet.*(not\s*posted|unposted|required)|no\s+time\s*sheet/i,
    setupTarget: {
      windowKey: 'time_management',
      navPath: ['Time Sheet', 'Process Time Sheet'],
      leafText: 'Process Time Sheet',
    },
  },
];

/**
 * Executes a Save / Post / Reprocess action with automatic validation-unblock recovery:
 *   1. Runs `actionFn()`.
 *   2. Checks for validation toast/dialog.
 *   3. If blocked, navigates to the required setup/parameter (or refills missing fields/toggles),
 *      activates/saves it, and retries `actionFn()` (strictly capped at `maxRetries = 2`).
 */
export async function executeWithValidationUnblock<T>(
  page: Page,
  ctx: SmartE2EContext,
  actionLabel: string,
  actionFn: () => Promise<T>,
  options: {
    container?: Locator;
    maxRetries?: number;
    extraRules?: ValidationUnblockRule[];
  } = {}
): Promise<{ result: T; retriesUsed: number; unblockedMessages: string[] }> {
  const maxRetries = Math.min(options.maxRetries ?? 2, 2);
  const rules = [...(options.extraRules || []), ...DEFAULT_UNBLOCK_RULES];
  const unblockedMessages: string[] = [];

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const result = await actionFn();
    await waitForExtMasksToClear(page, 15_000).catch(() => {});

    const validationMsg = await readAndDismissValidationMessage(page);
    if (!validationMsg) {
      return { result, retriesUsed: attempt, unblockedMessages };
    }

    if (attempt === maxRetries) {
      throw new Error(
        `Action "${actionLabel}" remained blocked after ${maxRetries} auto-unblock retry(ies): ${validationMsg}`
      );
    }

    unblockedMessages.push(validationMsg);
    console.warn(`[AUTO-UNBLOCK] "${actionLabel}" blocked (attempt ${attempt + 1}/${maxRetries}): ${validationMsg}`);

    const matchedRule = rules.find((r) => r.match.test(validationMsg));
    let recovered = false;

    if (matchedRule?.customHandler) {
      recovered = await matchedRule.customHandler(page, ctx, validationMsg);
    } else if (matchedRule?.setupTarget) {
      console.log(`[AUTO-UNBLOCK] Opening precondition setup: ${matchedRule.name}`);
      recovered = await openSetupAndFixPrecondition(page, ctx, matchedRule.setupTarget);
    }

    // Fallback: re-scan current container for any newly revealed required fields / inactive toggles
    if (!recovered && options.container) {
      await fillExtJsSmartParameters(page, options.container, ctx, { enableToggles: true });
    }
  }

  throw new Error(`Action "${actionLabel}" failed to complete.`);
}
