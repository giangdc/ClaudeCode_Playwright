import { test, expect } from '@playwright/test';
import { PaymentPage } from '../src/pages/PaymentPage';
import { FlowHelper } from '../src/helpers/FlowHelper';
import { TestData } from '../src/data/TestData';

test.describe('Bước 2 – Chọn phương thức thanh toán', () => {
  let paymentPage: PaymentPage;

  test.beforeEach(async ({ page }) => {
    await FlowHelper.completeBuoc1(page);
    paymentPage = new PaymentPage(page);
    await paymentPage.waitForPage();
  });

  // ─── UI/UX ───────────────────────────────────────────────────────────────

  test('TC_B2.01 – Kiểm tra hiển thị tổng thể màn hình Bước 2', async ({ page }) => {
    await expect(paymentPage.paymentMethodSection).toBeVisible();
    await expect(paymentPage.packageSection).toBeVisible();
    await expect(paymentPage.submitButton).toBeVisible();
    await expect(paymentPage.seeMoreButton).toBeVisible();
    await expect(paymentPage.backLink).toBeVisible({ timeout: 15000 });
  });

  test('TC_B2.02 – Kiểm tra thông tin gói dịch vụ và phí hiển thị đúng', async ({ page }) => {
    await expect(paymentPage.installFee).toBeVisible();
    await expect(page.getByText(TestData.PACKAGE_PRICE).first()).toBeVisible();
    await expect(page.getByText(new RegExp(TestData.PACKAGE_NAME, 'i')).first()).toBeVisible();
  });

  test('TC_B2.13 – Kiểm tra responsive layout Bước 2 trên mobile (≤768px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(paymentPage.atmRadio).toBeVisible();
    // On mobile the footer button may have different ARIA attributes; check by data-slot
    await expect(page.locator('button[data-slot="button"]').last()).toBeVisible();
    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow, 'Trang không được overflow ngang trên mobile').toBe(false);
  });

  // ─── Phương thức thanh toán ───────────────────────────────────────────────

  test('TC_B2.03 – Kiểm tra mặc định hiển thị 4 PTTT', async () => {
    expect(await paymentPage.isDefaultMethodsVisible()).toBe(true);
    expect(await paymentPage.isHiddenMethodsHidden()).toBe(true);
  });

  test('TC_B2.04 – Kiểm tra button Xem thêm hiển thị các PTTT ẩn', async ({ page }) => {
    expect(await paymentPage.isHiddenMethodsHidden()).toBe(true);
    await paymentPage.expandMoreMethods();
    await expect(paymentPage.bankTransferRadio).toBeVisible();
    await expect(paymentPage.zaloPayRadio).toBeVisible();
    await expect(paymentPage.internationalRadio).toBeVisible();
  });

  test('TC_B2.05 – Kiểm tra chọn PTTT Thanh toán khi triển khai (COD) và submit', async ({ page }) => {
    await paymentPage.selectPaymentMethod('COD');
    await expect(paymentPage.codRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(
      new RegExp(`${TestData.FOXPAY_DOMAIN}|/checkout/.+/completed`),
      { timeout: 30000 },
    );
  });

  test('TC_B2.06 – Kiểm tra chọn Thẻ ATM nội địa và submit → redirect FoxPay', async ({ page }) => {
    await paymentPage.selectPaymentMethod('ATM');
    await paymentPage.submit();
    await page.waitForURL(new RegExp(TestData.FOXPAY_DOMAIN), { timeout: 30000 });
    expect(page.url()).toContain(TestData.FOXPAY_DOMAIN);
  });

  test('TC_B2.07 – Kiểm tra chọn Ví MoMo và submit', async ({ page }) => {
    await paymentPage.selectPaymentMethod('MOMO');
    await expect(paymentPage.momoRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(new RegExp(`${TestData.FOXPAY_DOMAIN}|momo`), { timeout: 30000 });
  });

  test('TC_B2.08 – Kiểm tra chọn VietQR và submit', async ({ page }) => {
    await paymentPage.selectPaymentMethod('VIETQR');
    await expect(paymentPage.vietQrRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(new RegExp(`${TestData.FOXPAY_DOMAIN}|vietqr`), { timeout: 30000 });
  });

  test('TC_B2.09 – Kiểm tra chọn Chuyển khoản nhanh (sau Xem thêm) và submit', async ({ page }) => {
    await paymentPage.expandMoreMethods();
    await paymentPage.selectPaymentMethod('BANK_TRANSFER');
    await expect(paymentPage.bankTransferRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(new RegExp(`${TestData.FOXPAY_DOMAIN}|qcgateway`), { timeout: 30000 });
  });

  test('TC_B2.10 – Kiểm tra chọn Zalopay (sau Xem thêm) và submit', async ({ page }) => {
    await paymentPage.expandMoreMethods();
    await paymentPage.selectPaymentMethod('ZALOPAY');
    await expect(paymentPage.zaloPayRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(new RegExp(`${TestData.FOXPAY_DOMAIN}|zalopay|zalo`), { timeout: 30000 });
  });

  test('TC_B2.11 – Kiểm tra chọn Thẻ quốc tế (sau Xem thêm) và submit', async ({ page }) => {
    await paymentPage.expandMoreMethods();
    await paymentPage.selectPaymentMethod('INTERNATIONAL');
    await expect(paymentPage.internationalRadio).toBeChecked();
    await paymentPage.submit();
    await page.waitForURL(new RegExp(`${TestData.FOXPAY_DOMAIN}|international`), { timeout: 30000 });
  });

  test('TC_B2.12 – Kiểm tra link Quay lại từ Bước 2', async ({ page }) => {
    await paymentPage.goBack();
    await expect(page).toHaveURL(/register/);
  });

  // ─── SKIP ─────────────────────────────────────────────────────────────────

  test.skip('TC_B2.13-PROD – Kiểm tra COD không qua FoxPay (Production behavior)', async () => {
    // BLOCKED: cần verify trên Production environment
  });
});
