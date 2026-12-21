import { Locator, Page, Response, expect } from '@playwright/test';

const PHP_SQL_ERROR_PATTERNS = [
  /Fatal error:/i,
  /Parse error:/i,
  /Uncaught Error:/i,
  /Uncaught Exception:/i,
  /SQLSTATE\[/i,
  /PDOException/i,
  /MySQL server has gone away/i,
  /<b>Warning<\/b>:/i,
  /<b>Notice<\/b>:/i,
  /Call to undefined/i,
  /Access denied! Must be inside the application domain/i,
];

export interface CapturedServerError {
  url: string;
  status: number;
  snippet: string;
}

/**
 * Attaches network response listeners to capture 404/500 responses and PHP/SQL
 * stack traces returned by route.php or other PHP endpoints.
 */
export class ServerErrorMonitor {
  public readonly errors: CapturedServerError[] = [];
  private listener?: (response: Response) => Promise<void>;

  constructor(private readonly page: Page) {}

  start(): void {
    this.listener = async (response: Response) => {
      const url = response.url();
      const status = response.status();

      // Ignore benign static asset 404s (missing images/CSS/fonts/source maps or ExtJS custom store probes)
      const isStaticAsset = /\.(png|jpe?g|gif|svg|ico|webp|css|woff2?|ttf|eot|map)(\?|$)/i.test(url);
      const isExtDynamicJsProbe = /\/erp\/(store_|model_|grid_|form_).*\.js(\?|$)/i.test(url);

      if (status >= 500) {
        this.errors.push({
          url,
          status,
          snippet: `HTTP ${status} ${response.statusText()}`,
        });
        return;
      }

      if (status >= 400) {
        // Only fail on 4xx for PHP backend endpoints or document navigations (not missing static assets)
        if (url.includes('.php') || (!isStaticAsset && !isExtDynamicJsProbe && response.request().resourceType() === 'document')) {
          this.errors.push({
            url,
            status,
            snippet: `HTTP ${status} ${response.statusText()}`,
          });
        }
        return;
      }

      // Inspect PHP backend responses (route.php, loadCustom.php, loadscript.php)
      if (url.includes('.php')) {
        try {
          const contentType = response.headers()['content-type'] || '';
          if (contentType.includes('json') || contentType.includes('text') || contentType.includes('html')) {
            const body = await response.text();
            for (const pattern of PHP_SQL_ERROR_PATTERNS) {
              if (pattern.test(body)) {
                this.errors.push({
                  url,
                  status,
                  snippet: body.slice(0, 350),
                });
                break;
              }
            }
          }
        } catch {
          // Response body may be unavailable if request was aborted during navigation
        }
      }
    };

    this.page.on('response', this.listener);
  }

  stop(): void {
    if (this.listener) {
      this.page.off('response', this.listener);
    }
  }

  clear(): void {
    this.errors.length = 0;
  }

  assertNoServerErrors(contextLabel = ''): void {
    if (this.errors.length > 0) {
      const formatted = this.errors
        .map((e) => `[${e.status}] ${e.url}\n  -> ${e.snippet}`)
        .join('\n');
      throw new Error(
        `Detected server/PHP/SQL errors${contextLabel ? ` (${contextLabel})` : ''}:\n${formatted}`
      );
    }
  }
}

/**
 * Waits until all visible ExtJS loading masks (".x-mask", ".x-mask-msg") disappear.
 */
export async function waitForExtMasksToClear(page: Page, timeout = 25_000): Promise<void> {
  const masks = page.locator('.x-mask-msg:visible');
  await expect(masks).toHaveCount(0, { timeout });
}

/**
 * Checks whether NBS.Server.showResponse() popped up an ExtJS Error Window
 * (identified by "Status Code:", "Parsing Problem", "ERROR:", or "Required field/s is empty").
 */
export async function assertNoExtErrorDialog(page: Page): Promise<void> {
  const serverErrorWin = page
    .locator('.x-window:visible, .x-message-box:visible')
    .filter({ hasText: /Status Code:|Parsing Problem|Fatal error|SQLSTATE|ERROR:|Required field\/s is empty/i });

  if ((await serverErrorWin.count()) > 0) {
    const text = (await serverErrorWin.first().innerText()).slice(0, 500);
    throw new Error(`ExtJS Server/Validation Error Dialog appeared:\n${text}`);
  }
}

/**
 * Dismisses a known ExtJS MessageBox dialog if visible (e.g., temporary license warning
 * or post-save informational prompt).
 */
export async function dismissExtMessageBoxIfVisible(
  page: Page,
  buttonText: 'OK' | 'Yes' | 'No' = 'OK',
  timeout = 2_000
): Promise<boolean> {
  const msgBox = page.locator('.x-message-box:visible');
  try {
    await msgBox.first().waitFor({ state: 'visible', timeout });
    const btn = msgBox
      .first()
      .locator('.x-btn:visible')
      .filter({ hasText: new RegExp(`^\\s*${buttonText}\\s*$`, 'i') })
      .first();
    if (await btn.isVisible()) {
      await btn.click();
      await msgBox.first().waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Selects an option from an ExtJS combobox given its input Locator.
 * Prefers `.x-form-arrow-trigger` so lookup-comboboxes (magnifying glass + dropdown arrow)
 * open the boundlist dropdown instead of a search modal, and matches `.x-boundlist-item`
 * regardless of element tag (`li`, `div`, `tr`).
 */
export async function selectExtComboByInput(
  page: Page,
  input: Locator,
  optionText?: string | RegExp
): Promise<string> {
  await input.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
  await expect(input).toBeVisible({ timeout: 10_000 });

  // ExtJS combobox trigger lives in the same .x-form-trigger-wrap parent
  const triggerWrap = input.locator('xpath=ancestor::*[contains(@class,"x-form-trigger-wrap")][1]');
  const arrowTrigger = triggerWrap.locator('.x-form-arrow-trigger:visible').last();
  const anyTrigger = triggerWrap.locator('.x-form-trigger:visible').last();

  if ((await arrowTrigger.count()) > 0 && (await arrowTrigger.isVisible())) {
    await arrowTrigger.click();
  } else if ((await anyTrigger.count()) > 0 && (await anyTrigger.isVisible())) {
    await anyTrigger.click();
  } else {
    await input.click();
    await input.press('ArrowDown');
  }

  // Wait for visible ExtJS boundlist popup
  const boundList = page.locator('.x-boundlist:visible').last();
  await expect(boundList).toBeVisible({ timeout: 10_000 });

  // Wait for store items to finish loading inside boundlist (supports custom templates too)
  const listItems = boundList.locator('.x-boundlist-item');
  await expect(listItems.first()).toBeVisible({ timeout: 15_000 });

  let targetItem: Locator;
  if (optionText) {
    targetItem = listItems.filter({ hasText: optionText }).first();
  } else {
    // Prefer the first non-empty, non-placeholder option (skip "-- Select --", "None", blank)
    const realItems = listItems.filter({ hasText: /\S/ }).filter({ hasNotText: /^\s*(-+\s*select.*-*\s*|none|select\s+\.\.\.)\s*$/i });
    targetItem = (await realItems.count()) > 0 ? realItems.first() : listItems.first();
  }

  await expect(targetItem).toBeVisible({ timeout: 10_000 });
  const chosenText = (await targetItem.innerText()).trim();
  await targetItem.click();
  await boundList.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});

  return chosenText;
}

/**
 * Selects an option from an ExtJS combobox inside a scoped container.
 * Uses the real input `name` attribute from the ExtJS form definition, clicks its trigger,
 * waits for the boundlist dropdown, and picks either a specific text match or the first available item.
 */
export async function selectExtComboOption(
  page: Page,
  scope: Locator,
  fieldName: string,
  optionText?: string | RegExp
): Promise<string> {
  const input = scope.locator(`input[name="${fieldName}"]:visible`).last();
  return selectExtComboByInput(page, input, optionText);
}

/**
 * Fills an ExtJS text/number/date/textarea input by its exact `name` attribute (visible active tab only).
 */
export async function fillExtField(
  scope: Locator,
  fieldName: string,
  value: string
): Promise<void> {
  const field = scope
    .locator(`input[name="${fieldName}"]:visible, textarea[name="${fieldName}"]:visible`)
    .last();
  await expect(field).toBeVisible({ timeout: 10_000 });
  await expect(field).toBeEditable({ timeout: 10_000 });
  await field.click();
  await field.fill('');
  await field.fill(value);
  await field.blur();
}

/**
 * Reads the current value of an ExtJS form input by `name` (visible active tab only).
 */
export async function getExtFieldValue(scope: Locator, fieldName: string): Promise<string> {
  const field = scope
    .locator(`input[name="${fieldName}"]:visible, textarea[name="${fieldName}"]:visible`)
    .last();
  await expect(field).toBeVisible({ timeout: 10_000 });
  return field.inputValue();
}
