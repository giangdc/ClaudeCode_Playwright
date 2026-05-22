import { Page } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';
import { PaymentPage } from '../pages/PaymentPage';
import { TestData } from '../data/TestData';

export class FlowHelper {
  static async completeBuoc1(page: Page): Promise<string> {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate();
    await registerPage.fillFullForm(
      TestData.generateFullName(),
      TestData.generatePhone(),
      TestData.PROVINCE,
      TestData.WARD,
      TestData.STREET,
      TestData.HOUSE_NUMBER,
    );
    await registerPage.submit();
    await page.waitForURL(/\/checkout\/.+\/payment/, { timeout: 20000 });
    return page.url();
  }

  static async completeBuoc2(
    page: Page,
    method: 'ATM' | 'COD' | 'MOMO' | 'VIETQR' | 'BANK_TRANSFER' | 'ZALOPAY' | 'INTERNATIONAL' = 'ATM',
  ): Promise<void> {
    const paymentPage = new PaymentPage(page);
    await paymentPage.waitForPage();
    const hidden = ['BANK_TRANSFER', 'ZALOPAY', 'INTERNATIONAL'];
    if (hidden.includes(method)) {
      await paymentPage.expandMoreMethods();
    }
    await paymentPage.selectPaymentMethod(method);
    await paymentPage.submit();
  }

  static async navigateToFoxPay(page: Page): Promise<void> {
    await FlowHelper.completeBuoc1(page);
    await FlowHelper.completeBuoc2(page, 'ATM');
    await page.waitForURL(new RegExp(TestData.FOXPAY_DOMAIN), { timeout: 60000 });
  }
}
