import { Page, Locator, expect } from '@playwright/test';

export class PaymentPage {
  readonly page: Page;

  readonly atmRadio: Locator;
  readonly codRadio: Locator;
  readonly momoRadio: Locator;
  readonly vietQrRadio: Locator;
  readonly bankTransferRadio: Locator;
  readonly zaloPayRadio: Locator;
  readonly internationalRadio: Locator;

  readonly seeMoreButton: Locator;
  readonly submitButton: Locator;
  readonly backLink: Locator;

  readonly totalAmount: Locator;
  readonly installFee: Locator;
  readonly packageSection: Locator;
  readonly paymentMethodSection: Locator;

  constructor(page: Page) {
    this.page = page;

    // Radix UI RadioGroup.Item renders button[role="radio"] — click the button, not the hidden input
    this.atmRadio = page.locator('button[role="radio"][value="DOMESTIC-Online"]');
    this.codRadio = page.locator('button[role="radio"][value="COD-COD"]');
    this.momoRadio = page.locator('button[role="radio"][value="MOMO-Online"]');
    this.vietQrRadio = page.locator('button[role="radio"][value="VIETQR-Online"]');
    this.bankTransferRadio = page.locator('button[role="radio"][value="BANK_TRANSFER-Online"]');
    this.zaloPayRadio = page.locator('button[role="radio"][value="ZALO_PAY-Online"]');
    this.internationalRadio = page.locator('button[role="radio"][value="INTERNATIONAL-Online"]');

    this.seeMoreButton = page.getByRole('button', { name: /Xem thêm/i });
    this.submitButton = page.getByRole('button', { name: 'Thanh toán', exact: true });
    // Back link renders without href — not role="link"; match any element with exact text
    this.backLink = page.getByText('Quay lại', { exact: true });

    this.totalAmount = page.getByText(/195\.000/);
    this.installFee = page.getByText('Thiết bị đi kèm', { exact: false });
    this.packageSection = page.getByText(/Thông tin sản phẩm/);
    this.paymentMethodSection = page.getByText('Phương thức thanh toán');
  }

  async waitForPage(): Promise<void> {
    await expect(this.paymentMethodSection).toBeVisible();
    await expect(this.submitButton).toBeVisible();
  }

  async selectPaymentMethod(
    method: 'ATM' | 'COD' | 'MOMO' | 'VIETQR' | 'BANK_TRANSFER' | 'ZALOPAY' | 'INTERNATIONAL',
  ): Promise<void> {
    const radioMap: Record<string, Locator> = {
      ATM: this.atmRadio,
      COD: this.codRadio,
      MOMO: this.momoRadio,
      VIETQR: this.vietQrRadio,
      BANK_TRANSFER: this.bankTransferRadio,
      ZALOPAY: this.zaloPayRadio,
      INTERNATIONAL: this.internationalRadio,
    };
    const radio = radioMap[method];
    await radio.click();
    await expect(radio).toBeChecked();
  }

  async expandMoreMethods(): Promise<void> {
    await this.seeMoreButton.click();
    await expect(this.bankTransferRadio).toBeVisible();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async goBack(): Promise<void> {
    await expect(this.backLink).toBeVisible({ timeout: 15000 });
    // dispatchEvent bypasses actionability check — needed when sticky footer covers the <a>
    await this.backLink.dispatchEvent('click');
  }

  async isDefaultMethodsVisible(): Promise<boolean> {
    const atm = await this.atmRadio.isVisible();
    const cod = await this.codRadio.isVisible();
    const momo = await this.momoRadio.isVisible();
    const vietqr = await this.vietQrRadio.isVisible();
    return atm && cod && momo && vietqr;
  }

  async isHiddenMethodsHidden(): Promise<boolean> {
    return !(await this.bankTransferRadio.isVisible());
  }

  async getTotalAmountText(): Promise<string> {
    return (await this.totalAmount.first().textContent()) ?? '';
  }
}
