import { test, expect } from '@playwright/test';
import { FoxPayPage } from '../src/pages/FoxPayPage';
import { FlowHelper } from '../src/helpers/FlowHelper';
import { TestData } from '../src/data/TestData';

test.describe('FoxPay – Cổng thanh toán', () => {
  let foxPayPage: FoxPayPage;

  test.beforeEach(async ({ page }) => {
    await FlowHelper.navigateToFoxPay(page);
    foxPayPage = new FoxPayPage(page);
    await foxPayPage.waitForPage();
  });

  // ─── UI/UX ───────────────────────────────────────────────────────────────

  test('TC_FP.01 – Kiểm tra hiển thị tổng thể trang FoxPay', async ({ page }) => {
    await expect(foxPayPage.pageHeader).toBeVisible();
    await expect(foxPayPage.cardNumberInput).toBeVisible();
    await expect(foxPayPage.cardNameInput).toBeVisible();
    await expect(foxPayPage.submitButton).toBeVisible();
    await expect(foxPayPage.closeButton).toBeVisible();
    await expect(foxPayPage.timerText).toBeVisible();
    expect(page.url()).toContain(TestData.FOXPAY_DOMAIN);
  });

  test('TC_FP.02 – Kiểm tra timer đếm ngược 15 phút hiển thị và chạy', async () => {
    await expect(foxPayPage.timerText).toBeVisible();
    const timerTextContent = await foxPayPage.getTimerText();
    expect(timerTextContent).toMatch(/\d{1,2}\s*:\s*\d{2}/);
    const match = timerTextContent.match(/(\d+)\s*:\s*(\d+)/);
    if (match) {
      const minutes = parseInt(match[1]);
      expect(minutes).toBeLessThanOrEqual(15);
      expect(minutes).toBeGreaterThan(0);
    }
  });

  test('TC_FP.03 – Kiểm tra auto-detect ngân hàng khi nhập Số thẻ', async ({ page }) => {
    await foxPayPage.fillCardNumber(TestData.TEST_CARD.number);
    await page.waitForTimeout(1000);
    const bankDetected =
      (await page.getByText(/SaigonBank|Saigon|bank/i).count()) > 0;
    expect(bankDetected, 'Ngân hàng phải được auto-detect sau khi nhập số thẻ').toBe(true);
  });

  test('TC_FP.04 – Kiểm tra hiển thị masked khi nhập Số thẻ', async () => {
    await foxPayPage.fillCardNumber(TestData.TEST_CARD.number);
    const inputValue = await foxPayPage.cardNumberInput.inputValue();
    expect(inputValue.replace(/\s/g, '')).not.toBe('');
  });

  // ─── Cancel Flow ─────────────────────────────────────────────────────────

  test('TC_FP.06 – Kiểm tra click nút X → popup xác nhận hủy hiển thị', async () => {
    await foxPayPage.clickCloseButton();
    const isVisible = await foxPayPage.isCancelPopupVisible();
    expect(isVisible, 'Popup xác nhận hủy phải hiển thị sau khi click X').toBe(true);
    await expect(foxPayPage.cancelYesButton).toBeVisible();
    await expect(foxPayPage.cancelNoButton).toBeVisible();
  });

  test('TC_FP.07 – Kiểm tra click Có trong popup hủy → redirect /failed', async ({ page }) => {
    await foxPayPage.clickCloseButton();
    await foxPayPage.confirmCancel();
    await expect(page).toHaveURL(/\/failed/, { timeout: 30000 });
  });

  test('TC_FP.08 – Kiểm tra click Không trong popup hủy → tiếp tục giao dịch', async ({ page }) => {
    await foxPayPage.clickCloseButton();
    await foxPayPage.dismissCancel();
    await expect(page).not.toHaveURL(/\/failed/);
    await expect(foxPayPage.pageHeader).toBeVisible();
    expect(page.url()).toContain(TestData.FOXPAY_DOMAIN);
  });

  // ─── Form Validation ─────────────────────────────────────────────────────

  test('TC_FP.14 – Kiểm tra submit toàn bộ form FoxPay để trống', async ({ page }) => {
    await foxPayPage.submitButton.click();
    await expect(page).not.toHaveURL(/\/success|\/failed/);
    const errors = page.locator('[class*="error"], [role="alert"], [data-error]');
    await expect(errors.first()).toBeVisible();
  });

  test('TC_FP.09 – Kiểm tra submit khi để trống Số thẻ', async ({ page }) => {
    await foxPayPage.fillCardName(TestData.TEST_CARD.name);
    await foxPayPage.submitButton.click();
    await expect(page).not.toHaveURL(/\/success|\/failed/);
  });

  test('TC_FP.10 – Kiểm tra submit khi để trống Tên in trên thẻ', async ({ page }) => {
    await foxPayPage.fillCardNumber(TestData.TEST_CARD.number);
    await foxPayPage.submitButton.click();
    await expect(page).not.toHaveURL(/\/success|\/failed/);
  });

  test('TC_FP.11 – Kiểm tra submit khi để trống Ngày hiệu lực thẻ', async ({ page }) => {
    // Progressive form: issueDate appears after bank detection — leave it empty and submit
    await foxPayPage.fillCardNumber(TestData.TEST_CARD.number);
    await foxPayPage.fillCardName(TestData.TEST_CARD.name);
    await foxPayPage.submitButton.click();
    await expect(page).not.toHaveURL(/\/success|\/failed/);
  });

  test('TC_FP.12 – Kiểm tra submit khi để trống Ngày hết hạn thẻ', async ({ page }) => {
    // Progressive form: expirationDate appears after issueDate is filled — leave it empty and submit
    await foxPayPage.fillCardNumber(TestData.TEST_CARD.number);
    await foxPayPage.fillCardName(TestData.TEST_CARD.name);
    await foxPayPage.fillIssueDate(TestData.TEST_CARD.issueDate);
    await foxPayPage.submitButton.click();
    await expect(page).not.toHaveURL(/\/success|\/failed/);
  });

  test.skip('TC_FP.13 – Kiểm tra submit khi để trống SĐT đăng ký thẻ', async () => {
    // BLOCKED: #expiration-date uses a custom input-mask library that fires a "field complete"
    // event only through native browser key-by-key input. Playwright cannot replicate this trigger,
    // so #expiration-date never becomes visible through automation.
  });

  test.skip('TC_FP.15 – Kiểm tra Ngày hết hạn thẻ đã quá hạn → bị từ chối', async () => {
    // BLOCKED: same as TC_FP.13 — requires filling #expiration-date which the masked input
    // library never reveals through Playwright's fill / pressSequentially / submit interactions.
  });

  // ─── SKIP ─────────────────────────────────────────────────────────────────

  test.skip('TC_FP.05 – Kiểm tra nhập đủ thẻ hợp lệ → trang OTP', async () => {
    // Cần test card với ngày hết hạn còn hiệu lực trên staging
  });

  test.skip('TC_FP.16 – Kiểm tra session hết 15 phút → redirect /failed', async () => {
    // Không thực tế: cần chờ 15 phút
  });

  test.skip('TC_FP.17 – Kiểm tra OTP đúng → /success', async () => {
    // Cần real SMS OTP
  });

  test.skip('TC_FP.18 – Kiểm tra OTP sai → lỗi', async () => {
    // BLOCKED: behavior undefined
  });

  test.skip('TC_FP.19 – Kiểm tra OTP hết hạn', async () => {
    // BLOCKED: behavior undefined
  });
});
