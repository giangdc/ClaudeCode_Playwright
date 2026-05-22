import { Page, Locator, expect } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;

  readonly fullNameInput: Locator;
  readonly phoneInput: Locator;
  readonly provinceDropdown: Locator;
  readonly wardDropdown: Locator;
  readonly streetDropdown: Locator;
  readonly houseNumberInput: Locator;
  readonly submitButton: Locator;
  readonly oldAddressLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fullNameInput = page.getByLabel('Họ tên');
    this.phoneInput = page.getByLabel('Số điện thoại');
    // Dropdown triggers use aria-haspopup="dialog" — stable regardless of selected value
    this.provinceDropdown = page.locator('button[aria-haspopup="dialog"]').nth(0);
    this.wardDropdown = page.locator('button[aria-haspopup="dialog"]').nth(1);
    this.streetDropdown = page.locator('button[aria-haspopup="dialog"]').nth(2);
    this.houseNumberInput = page.getByLabel('Số nhà');
    this.submitButton = page.getByRole('button', { name: 'Tiếp tục' });
    this.oldAddressLink = page.getByText('Địa chỉ trước sáp nhập');
  }

  async navigate(): Promise<void> {
    await this.page.goto(
      '/checkout/register/internet-giga?salechannelcode=tongdaiwifi',
    );
    await expect(this.fullNameInput).toBeVisible({ timeout: 30000 });
  }

  async fillPersonalInfo(fullName: string, phone: string): Promise<void> {
    await this.fullNameInput.fill(fullName);
    await this.phoneInput.fill(phone);
  }

  private async selectFromDropdown(button: Locator, optionText: string): Promise<void> {
    // Scroll to top so the button is above the fixed sticky footer before clicking
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await button.click();
    const searchInput = this.page.locator('input[placeholder="Nhập thông tin"]').last();
    await expect(searchInput).toBeVisible({ timeout: 5000 });
    await searchInput.fill(optionText);
    const option = this.page.getByText(optionText, { exact: true }).first();
    await expect(option).toBeVisible({ timeout: 5000 });
    await option.click();
  }

  async selectProvince(provinceName: string): Promise<void> {
    await this.selectFromDropdown(this.provinceDropdown, provinceName);
  }

  async selectWard(wardName: string): Promise<void> {
    await expect(this.wardDropdown).toBeVisible({ timeout: 10000 });
    await this.selectFromDropdown(this.wardDropdown, wardName);
  }

  async selectStreet(streetName: string): Promise<void> {
    await expect(this.streetDropdown).toBeVisible({ timeout: 10000 });
    await this.selectFromDropdown(this.streetDropdown, streetName);
  }

  async fillHouseNumber(houseNumber: string): Promise<void> {
    await this.houseNumberInput.fill(houseNumber);
  }

  async fillFullForm(
    fullName: string,
    phone: string,
    province: string,
    ward: string,
    street: string,
    houseNumber: string,
  ): Promise<void> {
    await this.fillPersonalInfo(fullName, phone);
    await this.selectProvince(province);
    await this.selectWard(ward);
    await this.selectStreet(street);
    await this.fillHouseNumber(houseNumber);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async getValidationError(fieldLabel: string): Promise<string> {
    const field = this.page.getByLabel(fieldLabel);
    const errorEl = field
      .locator('xpath=ancestor::*[contains(@class,"field") or contains(@class,"form")]')
      .locator('[role="alert"], .error, [data-error]')
      .first();
    return (await errorEl.textContent()) ?? '';
  }

  async isProvinceDropdownEnabled(): Promise<boolean> {
    return !(await this.provinceDropdown.isDisabled());
  }

  // Cascade dropdowns may be disabled via CSS (pointer-events) rather than aria-disabled
  private async isButtonEnabled(locator: Locator): Promise<boolean> {
    const count = await locator.count();
    if (count === 0) return false;
    return await locator.evaluate(el => {
      const btn = el as HTMLElement;
      if ((btn as HTMLButtonElement).disabled) return false;
      if (btn.getAttribute('aria-disabled') === 'true') return false;
      if (btn.hasAttribute('data-disabled')) return false;
      const style = window.getComputedStyle(btn);
      if (style.pointerEvents === 'none') return false;
      return true;
    });
  }

  async isWardDropdownEnabled(): Promise<boolean> {
    return this.isButtonEnabled(this.wardDropdown);
  }

  async isStreetDropdownEnabled(): Promise<boolean> {
    return this.isButtonEnabled(this.streetDropdown);
  }

  async getProvinceValue(): Promise<string> {
    return (await this.provinceDropdown.textContent()) ?? '';
  }

  async getWardValue(): Promise<string> {
    const count = await this.wardDropdown.count();
    if (count === 0) return '';
    return (await this.wardDropdown.textContent()) ?? '';
  }

  async getStreetValue(): Promise<string> {
    const count = await this.streetDropdown.count();
    if (count === 0) return '';
    return (await this.streetDropdown.textContent()) ?? '';
  }

  async openOldAddressPopup(): Promise<void> {
    await this.oldAddressLink.click();
  }
}
