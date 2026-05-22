# TEST STRUCTURE GUIDE

> Giải thích chi tiết cấu trúc thư mục và vai trò của từng thành phần trong một Playwright test project.

---

## Cấu trúc chuẩn được sinh ra từ project này

```
generated-playwright-project/
│
├── playwright.config.ts          # Cấu hình Playwright (browser, timeout, reporter)
├── package.json                  # Dependencies và scripts
├── tsconfig.json                 # TypeScript config
├── .env                          # Biến môi trường (KHÔNG commit)
├── .env.example                  # Template .env (commit được)
├── .gitignore
│
├── src/                          # Source code (pages, fixtures, utils)
│   ├── pages/                    # Page Object classes
│   ├── fixtures/                 # Custom Playwright fixtures
│   ├── utils/                    # Utility functions
│   └── data/                     # Static test data
│
├── tests/                        # Test files (spec files)
│   ├── auth/
│   ├── dashboard/
│   └── ...
│
├── test-results/                 # Kết quả test (auto-generated, không commit)
└── playwright-report/            # HTML report (auto-generated, không commit)
```

---

## `src/pages/` — Page Object Model

### Mục đích

Mỗi file đại diện cho một **trang web** hoặc **component lớn**. Page Objects tách biệt:
- **Locators** (tìm element ở đâu)
- **Actions** (làm gì với element đó)

khỏi **test logic** (kiểm tra kết quả).

### Khi nào tạo file mới?

- Mỗi URL riêng biệt = 1 Page Object
- Modal/dialog lớn = 1 Page Object
- Sidebar/navigation = 1 Page Object dùng chung

### Ví dụ thực tế

```typescript
// src/pages/BasePage.ts
// Class cha — chứa các method dùng chung cho mọi trang
import { Page } from '@playwright/test';

export class BasePage {
  constructor(protected page: Page) {}

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }
}
```

```typescript
// src/pages/LoginPage.ts
// Đại diện cho trang /login
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Locators — khai báo private, readonly
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorAlert: Locator;
  private readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page);
    // Semantic locators theo thứ tự ưu tiên
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Mật khẩu');
    this.loginButton = page.getByRole('button', { name: 'Đăng nhập' });
    this.errorAlert = page.getByRole('alert');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Quên mật khẩu?' });
  }

  // Navigation method
  async navigate() {
    await this.page.goto('/login');
  }

  // Action methods — trả về void hoặc Page Object mới
  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  // Getter methods — trả về data
  async getErrorMessage(): Promise<string> {
    return await this.errorAlert.textContent() ?? '';
  }

  async isErrorDisplayed(): Promise<boolean> {
    return await this.errorAlert.isVisible();
  }
}
```

```typescript
// src/pages/DashboardPage.ts
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  private readonly welcomeHeading: Locator;
  private readonly userMenu: Locator;
  private readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeHeading = page.getByRole('heading', { name: /Chào/ });
    this.userMenu = page.getByRole('button', { name: /User Menu/ });
    this.logoutButton = page.getByRole('menuitem', { name: 'Đăng xuất' });
  }

  async isDisplayed(): Promise<boolean> {
    return await this.welcomeHeading.isVisible();
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutButton.click();
  }
}
```

### Quy tắc đặt tên

| Thành phần | Quy tắc | Ví dụ |
|-----------|---------|-------|
| File | PascalCase + `Page.ts` | `LoginPage.ts`, `CheckoutPage.ts` |
| Class | PascalCase + `Page` | `class LoginPage` |
| Locator | `private readonly` + lowerCamelCase | `loginButton`, `emailInput` |
| Method | lowerCamelCase, mô tả action | `login()`, `clickSubmit()`, `getErrorMessage()` |

---

## `src/fixtures/` — Custom Fixtures

### Mục đích

Fixtures là cách Playwright cho phép bạn **tái sử dụng setup code** giữa các tests. Thay vì viết `login()` trong mỗi `beforeEach`, bạn đóng gói vào fixture và dùng như dependency injection.

### Khi nào dùng fixture?

- Authentication cần cho nhiều test suites
- Database setup/cleanup phức tạp
- Khởi tạo Page Objects dùng chung
- API authentication tokens

### Ví dụ

```typescript
// src/fixtures/base.fixture.ts
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

// Định nghĩa interface cho custom fixtures
type CustomFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  loggedInPage: Page;
};

// Mở rộng base test
export const test = base.extend<CustomFixtures>({

  // Fixture: loginPage
  // Tự động tạo LoginPage instance cho test
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await use(loginPage);
  },

  // Fixture: loggedInPage
  // Tự động login trước khi chạy test
  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(
      process.env.TEST_USERNAME!,
      process.env.TEST_PASSWORD!
    );
    // Chờ đến khi thực sự vào dashboard
    await page.waitForURL(/dashboard/);
    // Chạy test với page đã đăng nhập
    await use(page);
    // Teardown sau test (nếu cần)
  },
});

// Re-export expect để dùng cùng với custom test
export { expect } from '@playwright/test';
```

### Cách dùng fixture trong test

```typescript
// tests/dashboard/dashboard.spec.ts

// Import custom test thay vì base test
import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('Dashboard', () => {

  // test nhận 'loggedInPage' fixture — đã tự động login
  test('hiển thị dashboard sau khi đăng nhập', async ({ loggedInPage }) => {
    await expect(loggedInPage.getByRole('heading', { name: /Dashboard/ })).toBeVisible();
  });

  // test dùng custom loginPage fixture
  test('form đăng nhập hiển thị đúng', async ({ loginPage }) => {
    await expect(loginPage.page.getByLabel('Email')).toBeVisible();
    await expect(loginPage.page.getByLabel('Mật khẩu')).toBeVisible();
  });
});
```

---

## `src/utils/` — Utility Functions

### Mục đích

Chứa các hàm helper dùng nhiều nơi, không gắn với trang cụ thể nào.

### Các utils thường gặp

```typescript
// src/utils/DataGenerator.ts
// Sinh test data unique và traceable
import { faker } from '@faker-js/faker';

export class DataGenerator {
  // Email: auto_[testName]_[timestamp]@test.com
  static generateEmail(testName: string): string {
    const timestamp = Date.now();
    const cleanName = testName.replace(/[^a-zA-Z0-9]/g, '_');
    return `auto_${cleanName}_${timestamp}@test.com`;
  }

  static generateUsername(prefix: string): string {
    return `${prefix}_${Date.now()}`;
  }

  static generatePassword(): string {
    return `Test@${Date.now().toString().slice(-6)}`;
  }

  static generateFullName(): string {
    return faker.person.fullName();
  }

  static generateVietnamesePhone(): string {
    const prefixes = ['090', '091', '093', '094', '096', '097', '098', '032', '033', '034'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Math.floor(Math.random() * 9000000 + 1000000).toString();
    return `${prefix}${suffix}`;
  }
}
```

```typescript
// src/utils/helpers.ts
// Các helper function chung
import { Page } from '@playwright/test';

export async function waitForNetworkIdle(page: Page) {
  await page.waitForLoadState('networkidle');
}

export async function scrollToBottom(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
}

export function getTimestampSuffix(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
```

---

## `src/data/` — Static Test Data

### Mục đích

Chứa dữ liệu test tĩnh được tái sử dụng nhiều lần — không cần sinh mới mỗi lần.

### Ví dụ

```json
// src/data/users.json
{
  "admin": {
    "email": "admin@test.com",
    "password": "Admin@123",
    "role": "admin"
  },
  "standardUser": {
    "email": "user@test.com",
    "password": "User@123",
    "role": "user"
  }
}
```

```typescript
// Cách dùng trong test
import users from '../../src/data/users.json';

test('admin thấy được menu settings', async ({ page }) => {
  await loginPage.login(users.admin.email, users.admin.password);
  await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();
});
```

**Lưu ý:** Dữ liệu trong JSON file là tĩnh — nếu cần unique data (như email đăng ký mới), hãy dùng `DataGenerator`.

---

## `tests/` — Test Files

### Tổ chức theo module

```
tests/
├── auth/
│   ├── login.spec.ts        # Tính năng đăng nhập
│   ├── logout.spec.ts       # Tính năng đăng xuất
│   └── register.spec.ts     # Tính năng đăng ký
│
├── dashboard/
│   └── dashboard.spec.ts    # Dashboard chính
│
├── products/
│   ├── product-list.spec.ts
│   ├── product-detail.spec.ts
│   └── product-create.spec.ts
│
└── checkout/
    └── checkout-flow.spec.ts
```

### Anatomy của một test file

```typescript
// tests/auth/login.spec.ts

// 1. Imports
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { DashboardPage } from '../../src/pages/DashboardPage';
import { DataGenerator } from '../../src/utils/DataGenerator';

// 2. Test suite — nhóm theo module/feature
test.describe('Tính năng Đăng nhập', () => {

  // 3. Variables chia sẻ trong suite
  let loginPage: LoginPage;

  // 4. Setup — chạy trước mỗi test
  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  // 5. Happy path test
  test('đăng nhập thành công với email và mật khẩu hợp lệ', async ({ page }) => {
    // Arrange
    const email = process.env.TEST_USERNAME!;
    const password = process.env.TEST_PASSWORD!;

    // Act
    await loginPage.login(email, password);

    // Assert
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: /Dashboard/ })).toBeVisible();
  });

  // 6. Negative test
  test('hiển thị thông báo lỗi khi mật khẩu không đúng', async ({ page }) => {
    await loginPage.login('valid@email.com', 'wrong-password');

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Sai thông tin đăng nhập');
  });

  // 7. Boundary test
  test('hiển thị lỗi validation khi email không đúng định dạng', async ({ page }) => {
    await loginPage.login('not-an-email', 'AnyPassword@123');

    await expect(page.getByText('Email không đúng định dạng')).toBeVisible();
  });

  // 8. Teardown (nếu cần)
  test.afterEach(async ({ page }) => {
    // Cleanup nếu cần
  });
});
```

---

## Sơ đồ phụ thuộc giữa các thư mục

```
tests/
  └── import → src/fixtures/ (custom test + fixtures)
  └── import → src/pages/    (page objects)
  └── import → src/utils/    (data generators, helpers)
  └── import → src/data/     (static test data)

src/fixtures/
  └── import → src/pages/    (khởi tạo page objects)

src/pages/
  └── import → @playwright/test (Page, Locator)
  └── extends → BasePage

src/utils/
  └── import → @faker-js/faker (data generation)
```

---

## Checklist khi thêm feature mới

1. **Tạo/cập nhật Page Object** trong `src/pages/[Feature]Page.ts`
   - Khai báo tất cả locators cần dùng
   - Viết action methods

2. **Cập nhật fixtures** (nếu cần setup mới) trong `src/fixtures/`

3. **Tạo test file** trong `tests/[module]/[feature].spec.ts`
   - Happy path test
   - Negative tests
   - Boundary tests

4. **Chạy verify** với `--headed` để xem visual

5. **Check independence:** Test có thể chạy độc lập không?
