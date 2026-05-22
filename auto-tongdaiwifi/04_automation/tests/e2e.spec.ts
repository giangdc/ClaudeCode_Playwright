import { test, expect } from '@playwright/test';
import { RegisterPage } from '../src/pages/RegisterPage';
import { PaymentPage } from '../src/pages/PaymentPage';
import { FoxPayPage } from '../src/pages/FoxPayPage';
import { ResultPage } from '../src/pages/ResultPage';
import { TestData } from '../src/data/TestData';

test.describe('E2E – Luồng đăng ký đầu cuối', () => {

  test('TC_E2E.01 – E2E Case 1: Đăng ký thành công với COD', async ({ page }) => {
    // Arrange
    const fullName = TestData.generateFullName('E2E_COD');
    const phone = TestData.generatePhone();
    const registerPage = new RegisterPage(page);
    const paymentPage = new PaymentPage(page);

    // Act – Bước 1
    await registerPage.navigate();
    await registerPage.fillFullForm(
      fullName,
      phone,
      TestData.PROVINCE,
      TestData.WARD,
      TestData.STREET,
      TestData.HOUSE_NUMBER,
    );
    await registerPage.submit();
    await expect(page).toHaveURL(/\/checkout\/.+\/payment/, { timeout: 20000 });

    // Act – Bước 2
    await paymentPage.waitForPage();
    await paymentPage.selectPaymentMethod('COD');
    await expect(paymentPage.codRadio).toBeChecked();
    await paymentPage.submit();

    // Assert – COD redirects to /completed on staging; FoxPay or /success on production
    await page.waitForURL(
      new RegExp(`${TestData.FOXPAY_DOMAIN}|/checkout/.+/completed|/checkout/.+/success`),
      { timeout: 30000 },
    );
    const finalUrl = page.url();
    const isExpected =
      finalUrl.includes(TestData.FOXPAY_DOMAIN) ||
      finalUrl.includes('/completed') ||
      finalUrl.includes('/success');
    expect(isExpected, 'COD phải redirect đến /completed (staging), FoxPay hoặc /success (production)').toBe(true);
  });

  test('TC_E2E.02 – E2E Case 2: Đăng ký + Thẻ ATM + Hủy giao dịch → /failed', async ({ page }) => {
    // Arrange
    const fullName = TestData.generateFullName('E2E_ATM_CANCEL');
    const phone = TestData.generatePhone();
    const registerPage = new RegisterPage(page);
    const paymentPage = new PaymentPage(page);
    const foxPayPage = new FoxPayPage(page);
    const resultPage = new ResultPage(page);

    // Act – Bước 1
    await registerPage.navigate();
    await registerPage.fillFullForm(
      fullName,
      phone,
      TestData.PROVINCE,
      TestData.WARD,
      TestData.STREET,
      TestData.HOUSE_NUMBER,
    );
    await registerPage.submit();
    await expect(page).toHaveURL(/\/checkout\/.+\/payment/, { timeout: 20000 });

    // Act – Bước 2
    await paymentPage.waitForPage();
    await paymentPage.selectPaymentMethod('ATM');
    await paymentPage.submit();
    await page.waitForURL(new RegExp(TestData.FOXPAY_DOMAIN), { timeout: 30000 });

    // Assert – FoxPay mở
    await foxPayPage.waitForPage();
    await expect(foxPayPage.pageHeader).toBeVisible();
    await expect(foxPayPage.timerText).toBeVisible();

    // Act – Hủy giao dịch
    await foxPayPage.clickCloseButton();
    const popupVisible = await foxPayPage.isCancelPopupVisible();
    expect(popupVisible, 'Popup xác nhận hủy phải hiển thị').toBe(true);
    await expect(foxPayPage.cancelYesButton).toBeVisible();
    await expect(foxPayPage.cancelNoButton).toBeVisible();
    await foxPayPage.confirmCancel();

    // Assert – /failed
    await resultPage.waitForFailedPage();
    await expect(resultPage.failedTitle).toBeVisible();
    await expect(resultPage.errorMessage).toBeVisible();
    await expect(resultPage.orderCodeText).toBeVisible();
    await expect(resultPage.confirmButton).toBeVisible();
    await expect(resultPage.trackOrderLink).toBeVisible();
    await expect(page.getByText('Thông tin lắp đặt')).toBeVisible();
    await expect(resultPage.installFeeText).toBeVisible();

    const orderCode = await resultPage.getOrderCode();
    expect(orderCode).toMatch(/^0000[A-Z0-9]+$/);
    expect(page.url()).toContain('/failed');
  });

  // ─── SKIP ─────────────────────────────────────────────────────────────────

  test.skip('TC_E2E.03 – E2E Case 3: Thẻ ATM + OTP → /success', async () => {
    // Cần test card với ngày hết hạn hợp lệ và real SMS OTP
  });
});
