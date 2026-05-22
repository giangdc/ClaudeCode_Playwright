import { Page, Locator, expect } from '@playwright/test';

export class ResultPage {
  readonly page: Page;

  readonly failedTitle: Locator;
  readonly successHeading: Locator;
  readonly errorMessage: Locator;
  readonly confirmButton: Locator;
  readonly trackOrderLink: Locator;
  readonly orderCodeText: Locator;
  readonly hotline: Locator;

  readonly installInfoSection: Locator;
  readonly paymentInfoSection: Locator;
  readonly installFeeText: Locator;
  readonly totalAmountText: Locator;

  readonly stepper: Locator;

  constructor(page: Page) {
    this.page = page;
    this.failedTitle = page.getByText('Thanh toán thất bại');
    this.successHeading = page.getByText(/thành công/i);
    this.errorMessage = page.getByText(/Đăng ký không thành công/);
    this.confirmButton = page.getByRole('button', { name: 'Xác nhận' });
    this.trackOrderLink = page.getByText('Theo dõi ĐH');
    this.orderCodeText = page.getByText(/Mã đơn hàng:/);
    this.hotline = page.getByText('1900 6600');
    this.installInfoSection = page.getByText('Thông tin lắp đặt');
    this.paymentInfoSection = page.getByText('Thông tin thanh toán');
    this.installFeeText = page.getByText('Thiết bị đi kèm', { exact: false });
    this.totalAmountText = page.getByText(/Tổng thanh toán/);
    this.stepper = page.getByText('Hoàn tất đơn hàng');
  }

  async waitForFailedPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/failed/, { timeout: 30000 });
    await expect(this.failedTitle).toBeVisible();
  }

  async waitForSuccessPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/success/, { timeout: 30000 });
  }

  async getOrderCode(): Promise<string> {
    const text = (await this.orderCodeText.textContent()) ?? '';
    const match = text.match(/Mã đơn hàng:\s*(\S+)/);
    return match ? match[1] : '';
  }

  async getCustomerName(): Promise<string> {
    const rows = this.page.locator('.install-info, [data-field="name"], td, .info-row');
    return (await rows.filter({ hasText: /Họ tên/ }).first().textContent()) ?? '';
  }

  async isFailedPageDisplayedCorrectly(): Promise<void> {
    await expect(this.failedTitle).toBeVisible();
    await expect(this.errorMessage).toBeVisible();
    await expect(this.confirmButton).toBeVisible();
    await expect(this.trackOrderLink).toBeVisible();
    await expect(this.orderCodeText).toBeVisible();
    await expect(this.installInfoSection).toBeVisible();
    await expect(this.paymentInfoSection).toBeVisible();
    await expect(this.installFeeText).toBeVisible();
  }

  async isStepperShowingStep3(): Promise<boolean> {
    return this.stepper.isVisible();
  }
}
