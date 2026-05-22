import { Page, Locator, expect } from '@playwright/test';

export class FoxPayPage {
  readonly page: Page;

  readonly pageHeader: Locator;
  readonly cardNumberInput: Locator;
  readonly cardNameInput: Locator;
  readonly issueDateInput: Locator;
  readonly expirationDateInput: Locator;
  readonly phoneInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;
  readonly timerText: Locator;

  readonly cancelPopup: Locator;
  readonly cancelYesButton: Locator;
  readonly cancelNoButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageHeader = page.getByText('Thanh toán qua thẻ nội địa');
    this.cardNumberInput = page.locator('#card-number');
    this.cardNameInput = page.locator('#card-name');
    this.issueDateInput = page.locator('#issue-date');
    this.expirationDateInput = page.locator('#expiration-date');
    this.phoneInput = page.locator('#phone-number');
    // #checkout-btn avoids strict mode violation from the cancel form's type="submit" button
    this.submitButton = page.locator('#checkout-btn');
    // #cancel-btn is the X-icon button that opens the cancel confirmation popup
    this.closeButton = page.locator('#cancel-btn');
    // timer span is a child of the <p> — filter on <p> so textContent() includes the span
    this.timerText = page.locator('p').filter({ hasText: /Giao dịch hết hạn trong/ });
    this.cancelPopup = page.locator('#canceling-modal');
    // name/value attributes uniquely identify the cancel-yes and cancel-no buttons
    this.cancelYesButton = page.locator('button[name="is_cancel"][value="true"]');
    this.cancelNoButton = page.getByRole('button', { name: 'Không', exact: true });
  }

  async waitForPage(): Promise<void> {
    await expect(this.pageHeader).toBeVisible({ timeout: 30000 });
    await expect(this.cardNumberInput).toBeVisible();
  }

  async fillCardNumber(cardNumber: string): Promise<void> {
    await this.cardNumberInput.fill(cardNumber);
  }

  async fillCardName(cardName: string): Promise<void> {
    await this.cardNameInput.fill(cardName);
  }

  async fillIssueDate(issueDate: string): Promise<void> {
    // Progressive form: issueDate appears after bank detection; completing it reveals expirationDate.
    // The field (inputmode="numeric") auto-inserts "/" after 2 digits — that auto-advance event
    // is what reveals the next field. Strip "/" so the form inserts it and triggers the reveal.
    await expect(this.issueDateInput).toBeVisible();
    await this.issueDateInput.click();
    await this.issueDateInput.pressSequentially(issueDate.replace('/', ''));
  }

  async fillExpirationDate(expDate: string): Promise<void> {
    await expect(this.expirationDateInput).toBeVisible();
    await this.expirationDateInput.click();
    await this.expirationDateInput.pressSequentially(expDate.replace('/', ''));
  }

  async fillPhone(phone: string): Promise<void> {
    await expect(this.phoneInput).toBeVisible();
    await this.phoneInput.fill(phone);
  }

  async fillAllCardFields(
    cardNumber: string,
    cardName: string,
    issueDate: string,
    expDate: string,
    phone: string,
  ): Promise<void> {
    await this.fillCardNumber(cardNumber);
    await this.fillCardName(cardName);
    await this.fillIssueDate(issueDate);
    await this.fillExpirationDate(expDate);
    await this.fillPhone(phone);
  }

  async submitPayment(): Promise<void> {
    await this.submitButton.click();
  }

  async clickCloseButton(): Promise<void> {
    await this.closeButton.click();
  }

  async confirmCancel(): Promise<void> {
    await expect(this.cancelYesButton).toBeVisible();
    await this.cancelYesButton.click();
  }

  async dismissCancel(): Promise<void> {
    await expect(this.cancelNoButton).toBeVisible();
    await this.cancelNoButton.click();
  }

  async getTimerText(): Promise<string> {
    return (await this.timerText.textContent()) ?? '';
  }

  async isCancelPopupVisible(): Promise<boolean> {
    try {
      await this.cancelYesButton.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}
