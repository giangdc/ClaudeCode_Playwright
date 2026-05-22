import { Page, Locator, expect } from '@playwright/test';

export class OldAddressPopupPage {
  readonly page: Page;

  readonly dialog: Locator;
  readonly provinceDropdown: Locator;
  readonly districtDropdown: Locator;
  readonly wardDropdown: Locator;
  readonly streetDropdown: Locator;
  readonly confirmButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.locator('[role="dialog"]');
    // Dropdown triggers use aria-haspopup="dialog" scoped to dialog
    this.provinceDropdown = this.dialog.locator('button[aria-haspopup="dialog"]').nth(0);
    this.districtDropdown = this.dialog.locator('button[aria-haspopup="dialog"]').nth(1);
    this.wardDropdown = this.dialog.locator('button[aria-haspopup="dialog"]').nth(2);
    this.streetDropdown = this.dialog.locator('button[aria-haspopup="dialog"]').nth(3);
    this.confirmButton = this.dialog.getByRole('button', { name: 'Xác nhận' });
    this.closeButton = this.dialog.locator('button').filter({ hasNotText: /Xác nhận/ }).first();
  }

  async waitForVisible(): Promise<void> {
    await expect(this.dialog).toBeVisible();
  }

  private async selectFromDropdown(button: Locator, optionText: string): Promise<void> {
    await button.click();
    const searchInput = this.dialog.locator('input[placeholder="Nhập thông tin"]').last();
    await expect(searchInput).toBeVisible({ timeout: 5000 });
    await searchInput.fill(optionText);
    // p.cursor-pointer targets dropdown option items only — main form uses <button>, not <p>
    const escaped = optionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const option = this.page.locator('p.cursor-pointer').filter({ hasText: new RegExp(`^${escaped}$`) }).first();
    await expect(option).toBeVisible({ timeout: 5000 });
    // dispatchEvent bypasses Playwright stability check — safe for React virtual list items
    await option.dispatchEvent('click');
  }

  async selectProvince(provinceName: string): Promise<void> {
    await this.selectFromDropdown(this.provinceDropdown, provinceName);
  }

  async selectDistrict(districtName: string): Promise<void> {
    await expect(this.districtDropdown).toBeVisible({ timeout: 10000 });
    await this.selectFromDropdown(this.districtDropdown, districtName);
  }

  async selectWard(wardName: string): Promise<void> {
    await expect(this.wardDropdown).toBeVisible({ timeout: 10000 });
    await this.selectFromDropdown(this.wardDropdown, wardName);
  }

  async selectStreet(streetName: string): Promise<void> {
    await expect(this.streetDropdown).toBeVisible({ timeout: 10000 });
    await this.selectFromDropdown(this.streetDropdown, streetName);
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
    await expect(this.dialog).not.toBeVisible();
  }

  async close(): Promise<void> {
    // Escape key closes Radix UI dialogs reliably
    await this.page.keyboard.press('Escape');
  }

  async isVisible(): Promise<boolean> {
    return this.dialog.isVisible();
  }

  async getProvinceValue(): Promise<string> {
    const count = await this.provinceDropdown.count();
    if (count === 0) return '';
    return (await this.provinceDropdown.textContent()) ?? '';
  }

  async getDistrictValue(): Promise<string> {
    const count = await this.districtDropdown.count();
    if (count === 0) return '';
    return (await this.districtDropdown.textContent()) ?? '';
  }
}
