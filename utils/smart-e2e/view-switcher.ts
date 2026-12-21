import { Page } from '@playwright/test';
import { enableFlutterSemantics } from '../worksched-helper';
import { waitForLoadingToHide } from '../worksched-actions';

export type WorkSchedViewMode = 'My Filings' | 'For Approvals' | string;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Context/Tab Switcher:
 * Scans top-right view toggles, tabs, and segmented buttons (both Flutter semantics
 * and standard HTML tabs) and switches to the requested view (e.g. "My Filings"
 * before looking for "+ Create", or "For Approvals" before Approve/Disapprove/Undo).
 */
export async function switchWorkSchedView(
  page: Page,
  targetView: WorkSchedViewMode,
  timeoutMs = 3_500
): Promise<boolean> {
  await enableFlutterSemantics(page, 2_000);

  const labelRe = new RegExp(`^\\s*${escapeRegExp(targetView)}\\s*$`, 'i');
  const toggle = page
    .locator(
      'flt-semantics[role="tab"], flt-semantics[role="button"], [role="tab"]:visible, button:visible, [role="button"]:visible'
    )
    .filter({ hasText: labelRe })
    .first();

  const found = await toggle
    .waitFor({ state: 'attached', timeout: timeoutMs })
    .then(() => true)
    .catch(() => false);

  if (!found) return false;

  const alreadySelected =
    (await toggle.getAttribute('aria-selected').catch(() => null)) === 'true' ||
    (await toggle.getAttribute('aria-pressed').catch(() => null)) === 'true';

  if (!alreadySelected) {
    await toggle.click({ force: true }).catch(() => {});
    await waitForLoadingToHide(page, 10_000);
    await enableFlutterSemantics(page, 2_000);
  }

  return true;
}
