import { Page } from '@playwright/test';
import { ModuleCrudPage } from '../../ModuleCrudPage';

export type PayItemKind = 'earnings' | 'deductions' | 'allowances';

export interface PayItemData {
  code: string;
  name: string;
  sortIndex: string;
  remarks?: string;
}

const PAY_ITEM_LABELS: Record<PayItemKind, string> = {
  earnings: 'Earnings',
  deductions: 'Deductions',
  allowances: 'Allowances',
};

/**
 * Shared Page Object for Payroll > Master Files > Earnings | Deductions | Allowances
 * All three extend `pay_items` and open `form_pay_items`.
 *
 * Source: www/applications/packages/common/src/view/modules/payroll/master_files/pay_items/form_pay_items.js
 * Note: For `earnings` and `deductions`, `pay_item_group_id` and `non_taxable_pay_item_group_id`
 *       have `allowBlank: false`; for `allowances`, they are optional (`allowBlank: true`).
 *       `sort_index` (in the Options sub-tab) is always required (`allowBlank: false`).
 */
export class PayItemsPage extends ModuleCrudPage {
  constructor(
    page: Page,
    private readonly kind: PayItemKind
  ) {
    super(page, {
      moduleKey: 'payroll',
      navPath: ['Master Files', PAY_ITEM_LABELS[kind]],
      subModuleId: kind,
    });
  }

  async createPayItem(data: PayItemData): Promise<void> {
    await this.clickNew();
    await this.fillCodeIfManual(data.code);
    await this.fillField('name', data.name);

    // Earnings & Deductions require pay_item_group_id and non_taxable_pay_item_group_id
    if (this.kind === 'earnings' || this.kind === 'deductions') {
      await this.selectCombo('pay_item_group_id');
      await this.selectCombo('non_taxable_pay_item_group_id');
    }

    if (data.remarks !== undefined) {
      await this.fillField('remarks', data.remarks);
    }

    // Fill required Pay Tax Type and Sort Index inside Options tab
    await this.openFormSubTab('Options');
    const payTaxInput = this.moduleWindow.locator('input[name="pay_tax_type_id"]:visible').last();
    if ((await payTaxInput.count()) > 0 && (await payTaxInput.isVisible())) {
      await this.selectCombo('pay_tax_type_id');
    }
    await this.fillField('sort_index', data.sortIndex);

    await this.clickSave();
  }

  async updateRemarks(newRemarks: string): Promise<void> {
    await this.clickEdit();
    await this.fillField('remarks', newRemarks);
    await this.clickSave();
  }
}
