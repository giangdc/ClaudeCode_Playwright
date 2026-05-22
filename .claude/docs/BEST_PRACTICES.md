# BEST PRACTICES & ANTI-PATTERNS

> Hướng dẫn viết Playwright tests chất lượng cao — bao gồm patterns nên follow và anti-patterns cần tránh.

---

## Phần 1 — Locator Best Practices

### ✅ DO: Dùng semantic locators

Semantic locators phản ánh cách người dùng thực sự nhìn và tương tác với UI.

```typescript
// ✅ Tốt nhất — getByRole
page.getByRole('button', { name: 'Đăng nhập' })
page.getByRole('link', { name: 'Về trang chủ' })
page.getByRole('heading', { name: 'Dashboard' })
page.getByRole('textbox', { name: 'Email' })
page.getByRole('checkbox', { name: 'Nhớ mật khẩu' })

// ✅ Tốt — getByLabel (form fields)
page.getByLabel('Email')
page.getByLabel('Mật khẩu')

// ✅ Tốt — getByPlaceholder
page.getByPlaceholder('Tìm kiếm sản phẩm...')

// ✅ Tốt — getByTestId (khi dev đã thêm data-testid)
page.getByTestId('submit-button')
page.getByTestId('user-avatar')
```

### ❌ DON'T: Locator không ổn định

```typescript
// ❌ CSS class động — thay đổi theo build
page.locator('.css-1a2b3c-button')
page.locator('.MuiButton-root.jss42')

// ❌ XPath tuyệt đối — break khi DOM thay đổi
page.locator('//html/body/div[1]/div[2]/form/button[1]')

// ❌ nth-child khi có cách tốt hơn
page.locator('button').nth(2)
page.locator('li:nth-child(3)')

// ❌ Auto-generated IDs — thay đổi mỗi build
page.locator('#comp-kj2938a')
page.locator('#react-select-2-option-0')
```

### Khi nào dùng CSS selector?

Dùng CSS selector khi:
- Element không có role, label, hoặc testid
- Cần filter theo attribute ổn định (name, type, data-*)

```typescript
// ✅ CSS selector ổn định
page.locator('input[name="search"]')
page.locator('input[type="checkbox"]')
page.locator('[data-qa="filter-button"]')
page.locator('[aria-label="Close dialog"]')
```

---

## Phần 2 — Wait Strategy Best Practices

### ✅ DO: Dùng web-first assertions

Playwright tự động retry assertion cho đến khi pass hoặc timeout.

```typescript
// ✅ Chờ element visible
await expect(page.getByRole('alert')).toBeVisible();

// ✅ Chờ element có text
await expect(page.getByRole('status')).toHaveText('Lưu thành công');

// ✅ Chờ URL thay đổi
await expect(page).toHaveURL('/dashboard');
await expect(page).toHaveURL(/\/dashboard/);

// ✅ Chờ element enabled
await expect(page.getByRole('button', { name: 'Submit' })).toBeEnabled();

// ✅ Chờ sau action (Playwright tự auto-wait)
await page.getByRole('button', { name: 'Submit' }).click();
// Không cần chờ gì thêm — Playwright đợi button clickable rồi mới click
```

### ❌ DON'T: Hard sleep

```typescript
// ❌ TUYỆT ĐỐI KHÔNG
await page.waitForTimeout(3000);
await page.waitForTimeout(1000);  // Dù 1 giây cũng không

// ❌ Self-made sleep
await new Promise(resolve => setTimeout(resolve, 2000));

// ❌ Thread.sleep() kiểu JavaScript
function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }
await sleep(1500);  // Vẫn là anti-pattern
```

### Tại sao hard sleep là anti-pattern?

**Ví dụ thực tế:**
- App load trong 0.3s ở local → test mất 3s vì `waitForTimeout(3000)`
- App load trong 4s ở CI server chậm → test fail dù sleep 3s
- Hard sleep làm test không deterministic → flaky

**Thay thế đúng:**
```typescript
// Chờ API response
await page.waitForResponse(resp =>
  resp.url().includes('/api/users') && resp.status() === 200
);

// Chờ navigation
await page.waitForURL('/success');

// Chờ element cụ thể
await expect(page.getByRole('status')).toBeVisible();
```

---

## Phần 3 — Test Data Best Practices

### ✅ DO: Sinh data động với format traceable

```typescript
// Format: auto_[testName]_[timestamp]@test.com
const email = DataGenerator.generateEmail('register');
// → "auto_register_1712049200123@test.com"

// Có thể trace: nhìn vào DB biết test 'register' sinh ra lúc nào
```

### ❌ DON'T: Hardcode hoặc dùng data tĩnh cho unique fields

```typescript
// ❌ Hardcode email — conflict khi chạy lại test
await page.getByLabel('Email').fill('test@example.com');

// ❌ Dùng data file tĩnh cho unique fields
const email = testData.registerEmail;  // Dùng xong thì đăng ký rồi, chạy lại fail!
```

### Nguyên tắc chọn loại data

| Trường hợp | Cách tạo data |
|-----------|---------------|
| Email/Username đăng ký mới | `DataGenerator.generateEmail()` — mỗi lần unique |
| Password | `DataGenerator.generatePassword()` — format đúng pattern |
| Số điện thoại | `DataGenerator.generateVietnamesePhone()` |
| Tên người dùng | `faker.person.fullName()` |
| Dữ liệu đọc (không tạo mới) | Static JSON trong `src/data/` |
| Credentials đăng nhập | `.env` file — không hardcode, không trong JSON |

---

## Phần 4 — Test Independence Best Practices

### ✅ DO: Mỗi test tự setup data của mình

```typescript
test('mua hàng thành công', async ({ page }) => {
  // Setup: tạo user mới cho test này
  const email = DataGenerator.generateEmail('purchase');
  await apiHelper.createUser({ email, password: 'Test@123' });

  // Act
  await loginPage.login(email, 'Test@123');
  await checkoutPage.purchaseItem('Product A');

  // Assert
  await expect(page.getByText('Đặt hàng thành công')).toBeVisible();
});
```

### ❌ DON'T: Test phụ thuộc thứ tự chạy

```typescript
// ❌ Test 2 giả định test 1 đã chạy
let createdUserId: string;

test('test 1: tạo user', async ({ page }) => {
  createdUserId = await createUser();  // Side effect
});

test('test 2: xóa user', async ({ page }) => {
  await deleteUser(createdUserId);  // Phụ thuộc test 1!
});
```

### ✅ DO: Cleanup data sau test nếu cần

```typescript
test.afterEach(async ({ page }) => {
  // Cleanup: xóa data test đã tạo
  if (createdEmail) {
    await apiHelper.deleteUserByEmail(createdEmail);
  }
});
```

---

## Phần 5 — Assertion Best Practices

### ✅ DO: Assertion cụ thể và mô tả

```typescript
// ✅ Tốt — kiểm tra URL chính xác
await expect(page).toHaveURL('/dashboard');

// ✅ Tốt — kiểm tra title
await expect(page).toHaveTitle('Dashboard | My App');

// ✅ Tốt — kiểm tra text của element cụ thể
await expect(page.getByRole('alert')).toHaveText('Email đã tồn tại');

// ✅ Tốt — kiểm tra element visible
await expect(page.getByRole('heading', { name: 'Chào mừng' })).toBeVisible();

// ✅ Tốt — kiểm tra count
await expect(page.getByRole('listitem')).toHaveCount(5);

// ✅ Tốt — soft assertions (report tất cả failures trong một test)
await expect.soft(page.getByTestId('total-price')).toHaveText('$99.00');
await expect.soft(page.getByTestId('item-count')).toHaveText('3 items');
```

### ❌ DON'T: Assertion mơ hồ hoặc thiếu

```typescript
// ❌ Assertion không có ý nghĩa
expect(true).toBe(true);

// ❌ Không có assertion — test luôn pass dù app broken
test('test mua hàng', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('button', { name: 'Buy' }).click();
  // Không assert gì cả — test luôn pass!
});

// ❌ Assert quá chung chung
await expect(page.locator('body')).toBeVisible();  // Body luôn visible
```

---

## Phần 6 — Page Object Best Practices

### ✅ DO: Page Object trả về Page Object mới sau navigation

```typescript
// src/pages/LoginPage.ts
export class LoginPage {
  async login(email: string, password: string): Promise<DashboardPage> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    // Trả về Page Object của trang tiếp theo
    return new DashboardPage(this.page);
  }
}

// Trong test:
const dashboardPage = await loginPage.login(email, password);
await expect(dashboardPage.welcomeHeading).toBeVisible();
```

### ❌ DON'T: Assertion trong Page Object

```typescript
// ❌ Page Object chứa assertion
export class LoginPage {
  async login(email: string, password: string) {
    await this.loginButton.click();
    // KHÔNG LÀM NÀY trong Page Object!
    await expect(this.page).toHaveURL('/dashboard');
  }
}
```

**Tại sao?** Page Object là "cách tương tác với trang", không phải "kiểm tra trang". Nếu đặt assertion trong Page Object, bạn không thể dùng method đó cho test negative (test xem login FAIL).

### ✅ DO: Tách biệt rõ ràng

```typescript
// Page Object: chỉ chứa action
async login(email: string, password: string) {
  await this.emailInput.fill(email);
  await this.passwordInput.fill(password);
  await this.loginButton.click();
}

// Test: assertion ở đây
test('login thành công', async ({ page }) => {
  await loginPage.login(validEmail, validPassword);
  await expect(page).toHaveURL('/dashboard');  // Assert trong test
});

test('login thất bại', async ({ page }) => {
  await loginPage.login(validEmail, 'wrong-password');
  await expect(page.getByRole('alert')).toBeVisible();  // Assert trong test
});
```

---

## Phần 7 — Parallel Execution Best Practices

### ✅ DO: Tests độc lập để chạy parallel

```typescript
// playwright.config.ts
export default defineConfig({
  fullyParallel: true,  // Chạy tất cả tests song song
  workers: 4,           // 4 worker threads
});
```

### ✅ DO: Test data isolation

```typescript
// Mỗi test có email riêng — không conflict khi chạy parallel
test('test A', async ({ page }) => {
  const email = DataGenerator.generateEmail('testA');
  // email = "auto_testA_1712049200001@test.com"
});

test('test B', async ({ page }) => {
  const email = DataGenerator.generateEmail('testB');
  // email = "auto_testB_1712049200002@test.com"
});
```

### ❌ DON'T: Shared mutable state giữa tests

```typescript
// ❌ Shared state — race condition khi parallel
let sharedUserId: string;

test('test A', async () => {
  sharedUserId = await createUser();
});

test('test B', async () => {
  await deleteUser(sharedUserId);  // Race condition!
});
```

---

## Phần 8 — Recommended Refactors

> Các vấn đề thường gặp trong Playwright projects và cách sửa.

### Vấn đề 1: Locators bị duplicate

```typescript
// ❌ Trước — locator lặp ở nhiều test
test('test 1', async ({ page }) => {
  await page.locator('#submit-btn').click();
});
test('test 2', async ({ page }) => {
  await page.locator('#submit-btn').click();  // Duplicate!
});

// ✅ Sau — locator trong Page Object
// src/pages/FormPage.ts
export class FormPage {
  readonly submitButton = this.page.locator('#submit-btn');
}
// Trong test: await formPage.submitButton.click();
```

### Vấn đề 2: Quá nhiều `waitForTimeout`

```typescript
// ❌ Trước
await page.waitForTimeout(2000);
await page.click('#submit');
await page.waitForTimeout(1000);
expect(await page.isVisible('.success')).toBe(true);

// ✅ Sau
await page.getByRole('button', { name: 'Submit' }).click();
await expect(page.locator('.success')).toBeVisible();
```

### Vấn đề 3: Không dùng baseURL

```typescript
// ❌ Trước — hardcode full URL
await page.goto('https://staging.myapp.com/login');
await page.goto('https://staging.myapp.com/dashboard');

// ✅ Sau — dùng relative path với baseURL trong config
await page.goto('/login');
await page.goto('/dashboard');
```

### Vấn đề 4: Test data hardcoded

```typescript
// ❌ Trước
await page.getByLabel('Email').fill('john@example.com');

// ✅ Sau
const email = DataGenerator.generateEmail('login');
await page.getByLabel('Email').fill(email);
```

### Vấn đề 5: Không dùng soft assertions cho form validation

```typescript
// ❌ Trước — dừng tại lỗi đầu tiên
await expect(page.getByTestId('name-error')).toHaveText('Tên không được để trống');
await expect(page.getByTestId('email-error')).toHaveText('Email không hợp lệ');
// Nếu test trên fail thì test dưới không chạy

// ✅ Sau — soft assertions báo cáo tất cả failures
await expect.soft(page.getByTestId('name-error')).toHaveText('Tên không được để trống');
await expect.soft(page.getByTestId('email-error')).toHaveText('Email không hợp lệ');
await expect.soft(page.getByTestId('phone-error')).toHaveText('Số điện thoại không hợp lệ');
// Tất cả được kiểm tra, failures được báo cáo đầy đủ
```

---

## Phần 9 — AI-Friendly Instructions

> Hướng dẫn cho AI assistants khi sinh test mới cho project này.

### Quy tắc sinh test

Khi được yêu cầu sinh Playwright test, AI PHẢI:

**1. Inspect DOM trước khi sinh locators**
```
- Không đoán locators
- Dùng Playwright MCP để mở browser và inspect thực tế
- Luôn resize về 1920x1080 ngay sau navigate
```

**2. Áp dụng thứ tự ưu tiên locator**
```
1. getByRole() → 2. getByLabel() → 3. getByPlaceholder() → 4. getByText() → 5. getByTestId() → 6. CSS selector
```

**3. Sinh test data theo format**
```typescript
DataGenerator.generateEmail('[testName]')
// → "auto_[testName]_[timestamp]@test.com"
```

**4. Cấu trúc test theo pattern**
```typescript
test.describe('[Module]', () => {
  test.beforeEach(async ({ page }) => { /* setup */ });

  test('[behavior]', async ({ page }) => {
    // Arrange — khởi tạo, setup data
    // Act — thực hiện action
    // Assert — kiểm tra kết quả với web-first assertions
  });
});
```

**5. Đặt tên file**
```
tests/[module]/[feature].spec.ts
Ví dụ: tests/auth/login.spec.ts
        tests/products/product-create.spec.ts
```

**6. KHÔNG sinh code có**
- `waitForTimeout()` hoặc `setTimeout()`
- Hardcoded URL đầy đủ (dùng `/path` thay vì `https://...`)
- Hardcoded credentials (dùng `process.env.TEST_USERNAME`)
- Assertions trong Page Object classes
- Locators inline trong test file (phải nằm trong Page Object)

### Template nhanh để AI sinh test

```typescript
// File: tests/[module]/[feature].spec.ts
import { test, expect } from '@playwright/test';
import { [Feature]Page } from '../../src/pages/[Feature]Page';
import { DataGenerator } from '../../src/utils/DataGenerator';

test.describe('[Tên module/feature]', () => {

  test.beforeEach(async ({ page }) => {
    const featurePage = new [Feature]Page(page);
    await featurePage.navigate();
  });

  test('[happy path behavior]', async ({ page }) => {
    // Arrange
    const featurePage = new [Feature]Page(page);
    const testEmail = DataGenerator.generateEmail('[testName]');

    // Act
    await featurePage.[action](testEmail);

    // Assert
    await expect(page).[assertion];
  });
});
```

---

## Quick Reference Card

```
LOCATORS (thứ tự ưu tiên):
  ✅ getByRole > getByLabel > getByPlaceholder > getByText > getByTestId > CSS selector
  ❌ XPath tuyệt đối, CSS class động, nth-child

WAITS:
  ✅ expect().toBeVisible() | toHaveText() | toHaveURL()
  ❌ waitForTimeout() | setTimeout()

TEST DATA:
  ✅ DataGenerator.generateEmail('testName')
  ❌ Hardcoded email trong test

TEST INDEPENDENCE:
  ✅ Mỗi test tự setup data
  ❌ Test phụ thuộc test khác

ASSERTIONS:
  ✅ Trong test file, rõ ràng, web-first
  ❌ Trong Page Object

FILE NAMING:
  ✅ login.spec.ts | LoginPage.ts | DataGenerator.ts
  ❌ test_login.ts | login_page.ts | data_gen.ts
```
