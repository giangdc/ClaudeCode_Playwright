import { test, expect } from '@playwright/test';
import { FoxPayPage } from '../src/pages/FoxPayPage';
import { ResultPage } from '../src/pages/ResultPage';
import { FlowHelper } from '../src/helpers/FlowHelper';
import { TestData } from '../src/data/TestData';

test.describe('Bước 3 – Hoàn tất đơn hàng', () => {
  let resultPage: ResultPage;

  const navigateToFailed = async (page: import('@playwright/test').Page): Promise<void> => {
    await FlowHelper.navigateToFoxPay(page);
    const foxPayPage = new FoxPayPage(page);
    await foxPayPage.waitForPage();
    await foxPayPage.clickCloseButton();
    await foxPayPage.confirmCancel();
    resultPage = new ResultPage(page);
    await resultPage.waitForFailedPage();
  };

  test('TC_B3.01 – Kiểm tra hiển thị tổng thể trang /failed', async ({ page }) => {
    await navigateToFailed(page);
    await resultPage.isFailedPageDisplayedCorrectly();
  });

  test('TC_B3.02 – Kiểm tra thông tin lắp đặt và thanh toán trên /failed khớp dữ liệu', async ({ page }) => {
    await navigateToFailed(page);
    await expect(resultPage.installInfoSection).toBeVisible();
    await expect(resultPage.paymentInfoSection).toBeVisible();
    await expect(resultPage.installFeeText).toBeVisible();
    await expect(page.getByText('0đ', { exact: true })).toBeVisible();
  });

  test('TC_B3.03 – Kiểm tra mã đơn hàng trên /failed đúng định dạng', async ({ page }) => {
    await navigateToFailed(page);
    await expect(resultPage.orderCodeText).toBeVisible();
    const orderCode = await resultPage.getOrderCode();
    expect(orderCode, 'Mã đơn hàng phải khớp định dạng 0000XXXXXXXX').toMatch(/^0000[A-Z0-9]+$/);
    expect(page.url().toLowerCase()).toContain(orderCode.toLowerCase());
  });

  test('TC_B3.04 – Kiểm tra nội dung thông báo lỗi trên /failed', async ({ page }) => {
    await navigateToFailed(page);
    await expect(resultPage.errorMessage).toBeVisible();
    const text = await resultPage.errorMessage.textContent();
    expect(text).toContain('Đăng ký không thành công');
  });

  test('TC_B3.10 – Kiểm tra stepper hiển thị đúng trên Bước 3', async ({ page }) => {
    await navigateToFailed(page);
    await expect(page.getByText('Thông tin đăng ký')).toBeVisible();
    await expect(page.getByText('Thanh toán').nth(1)).toBeVisible();
    await expect(resultPage.stepper).toBeVisible();
  });

  test('TC_B3.11 – Kiểm tra responsive Bước 3 trên mobile (≤768px)', async ({ page }) => {
    await navigateToFailed(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(resultPage.failedTitle).toBeVisible();
    await expect(resultPage.confirmButton).toBeVisible();
    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow, 'Trang /failed không được overflow ngang trên mobile').toBe(false);
  });

  // ─── SKIP ─────────────────────────────────────────────────────────────────

  test.skip('TC_B3.05 – Kiểm tra nút Xác nhận trên /failed', async () => {
    // BLOCKED: behavior sau click Xác nhận chưa được BA/PO define
  });

  test.skip('TC_B3.06 – Kiểm tra nút Theo dõi ĐH trên /failed', async () => {
    // BLOCKED: URL đích của Theo dõi ĐH chưa được define
  });

  test.skip('TC_B3.07 – Kiểm tra hiển thị tổng thể trang /success', async () => {
    // Cần real payment để đạt /success
  });

  test.skip('TC_B3.08 – Kiểm tra thông tin trên /success khớp dữ liệu', async () => {
    // Cần real payment
  });

  test.skip('TC_B3.09 – Kiểm tra nút Theo dõi ĐH trên /success', async () => {
    // BLOCKED: URL đích chưa define
  });
});
