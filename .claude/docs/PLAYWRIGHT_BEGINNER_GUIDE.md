# PLAYWRIGHT BEGINNER GUIDE

> Hướng dẫn toàn diện dành cho người mới học Playwright — dựa trên conventions của project này.

---

## Phần 1 — Playwright là gì và tại sao dùng nó?

### Playwright là gì?

Playwright là một thư viện open-source của Microsoft dùng để tự động hóa trình duyệt web. Nó cho phép bạn viết code để:

- Mở trình duyệt (Chrome, Firefox, Safari)
- Click vào các element trên trang web
- Điền form, upload file, kéo thả
- Chụp ảnh màn hình, quay video
- Chạy tests và kiểm tra kết quả

### Tại sao dùng Playwright thay vì Selenium?

| Tiêu chí | Playwright | Selenium |
|----------|------------|---------|
| Tốc độ | ✅ Nhanh hơn | Chậm hơn |
| Auto-wait | ✅ Tự động chờ element | Phải viết wait thủ công |
| TypeScript | ✅ Tích hợp sẵn | Cần cấu hình thêm |
| Debugging | ✅ Trace viewer, screenshot | Khó debug hơn |
| Cross-browser | ✅ Chromium, Firefox, Safari | Chrome tốt, Firefox/Safari hay lỗi |
| API Testing | ✅ Tích hợp sẵn | Cần thư viện khác |

**Kết luận:** Playwright phù hợp hơn cho projects TypeScript/JavaScript hiện đại.

---

## Phần 2 — Setup môi trường từ đầu

### Bước 1: Cài Node.js

Download Node.js 18+ từ https://nodejs.org (chọn LTS version).

Kiểm tra cài thành công:
```bash
node --version   # Phải >= 18.0.0
npm --version    # Phải >= 8.0.0
```

### Bước 2: Tạo project Playwright mới

```bash
# Tạo thư mục project
mkdir my-playwright-project
cd my-playwright-project

# Khởi tạo Playwright
npm init playwright@latest
```

Playwright sẽ hỏi một số câu — trả lời như sau:

```
✔ Do you want to use TypeScript or JavaScript? → TypeScript
✔ Where to put your end-to-end tests? → tests
✔ Add a GitHub Actions workflow? → false (trả lời sau)
✔ Install Playwright browsers? → true
```

### Bước 3: Cấu trúc thư mục sau khi khởi tạo

```
my-playwright-project/
├── playwright.config.ts    ← File cấu hình quan trọng nhất
├── package.json
├── package-lock.json
├── tests/
│   └── example.spec.ts     ← Test mẫu
└── tests-examples/
    └── demo-todo-app.spec.ts
```

### Bước 4: Cài thêm packages cần thiết

```bash
# Faker để sinh test data
npm install --save-dev @faker-js/faker

# dotenv để đọc file .env
npm install dotenv
```

### Bước 5: Tạo file `.env`

```bash
# Tạo file .env trong thư mục gốc
BASE_URL=https://your-app.com
TEST_USERNAME=test@example.com
TEST_PASSWORD=TestPass@123
```

**Quan trọng:** Thêm `.env` vào `.gitignore` để không commit credentials lên Git.

```gitignore
# .gitignore
.env
node_modules/
test-results/
playwright-report/
```

### Bước 6: Chạy test đầu tiên

```bash
# Chạy tất cả tests
npx playwright test

# Chạy và xem kết quả ngay trên terminal
npx playwright test --reporter=list

# Mở báo cáo HTML sau khi chạy
npx playwright show-report
```

---

## Phần 3 — Hiểu file `playwright.config.ts`

Đây là file quan trọng nhất — nó điều khiển cách Playwright chạy tests.

### Cấu hình chuẩn theo project này

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load biến môi trường từ .env
dotenv.config();

export default defineConfig({
  // Thư mục chứa test files
  testDir: './tests',

  // Chạy tests song song
  fullyParallel: true,

  // Ngăn chặn test.only bị push lên CI
  forbidOnly: !!process.env.CI,

  // Số lần retry khi test fail
  // CI: retry 2 lần, local: không retry
  retries: process.env.CI ? 2 : 0,

  // Số worker chạy song song
  // CI: 1 worker (an toàn hơn), local: tự động
  workers: process.env.CI ? 1 : undefined,

  // Reporter — cách hiển thị kết quả
  reporter: [
    ['html'],          // Báo cáo HTML đẹp
    ['list'],          // Hiển thị trên terminal
  ],

  // Cấu hình chung cho tất cả tests
  use: {
    // URL gốc — lấy từ .env
    baseURL: process.env.BASE_URL,

    // Viewport desktop 1920x1080 (theo quy tắc project)
    viewport: { width: 1920, height: 1080 },

    // Tự động chụp trace khi test fail lần đầu retry
    trace: 'on-first-retry',

    // Chụp ảnh khi test fail
    screenshot: 'only-on-failure',

    // Quay video khi test fail
    video: 'retain-on-failure',
  },

  // Cấu hình các browser
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // Bỏ comment nếu cần test đa browser
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

### Giải thích từng phần quan trọng

**`baseURL`:** Khi set baseURL, bạn có thể dùng đường dẫn tương đối trong tests:
```typescript
// Thay vì:
await page.goto('https://your-app.com/login');

// Có thể viết:
await page.goto('/login');  // Playwright tự thêm baseURL
```

**`trace: 'on-first-retry'`:** Khi test fail và retry, Playwright ghi lại video + network log + DOM snapshot. Rất hữu ích khi debug.

**`screenshot: 'only-on-failure'`:** Chỉ chụp ảnh khi test fail — tiết kiệm disk space.

---

## Phần 4 — Cấu trúc project theo chuẩn này

### Cấu trúc khuyến nghị

```
my-playwright-project/
├── playwright.config.ts
├── package.json
├── .env                        ← KHÔNG commit lên Git
├── .env.example                ← Template, có thể commit
├── .gitignore
│
├── src/
│   ├── pages/                  ← Page Object classes
│   │   ├── BasePage.ts         ← Class cha chứa common methods
│   │   ├── LoginPage.ts
│   │   └── DashboardPage.ts
│   │
│   ├── fixtures/               ← Custom fixtures (auth, data setup)
│   │   ├── base.fixture.ts
│   │   └── auth.fixture.ts
│   │
│   ├── utils/                  ← Các hàm tiện ích
│   │   ├── DataGenerator.ts    ← Sinh test data
│   │   └── helpers.ts          ← Common helper functions
│   │
│   └── data/                   ← Test data tĩnh (JSON files)
│       └── users.json
│
├── tests/                      ← Test files
│   ├── auth/
│   │   ├── login.spec.ts
│   │   └── logout.spec.ts
│   └── dashboard/
│       └── dashboard.spec.ts
│
└── test-results/               ← Kết quả test (tự sinh, không commit)
```

### Giải thích từng thư mục

#### `src/pages/` — Page Objects

Mỗi file đại diện cho một trang web hoặc component lớn. Chứa:
- Locators (khai báo một lần, dùng nhiều lần)
- Methods tương tác với trang (click, fill, navigate)
- KHÔNG chứa assertions

```typescript
// src/pages/LoginPage.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  // Khai báo locators
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(private page: Page) {
    // Sử dụng semantic locators theo thứ tự ưu tiên
    this.emailInput = page.getByLabel('Email');           // Ưu tiên 1: getByLabel
    this.passwordInput = page.getByLabel('Mật khẩu');
    this.loginButton = page.getByRole('button', { name: 'Đăng nhập' }); // Ưu tiên 1: getByRole
    this.errorMessage = page.getByRole('alert');
  }

  async navigate() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async getErrorMessage(): Promise<string> {
    return await this.errorMessage.textContent() ?? '';
  }
}
```

#### `src/fixtures/` — Custom Fixtures

Fixtures là cơ chế của Playwright để tái sử dụng setup/teardown code.

```typescript
// src/fixtures/auth.fixture.ts
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

// Mở rộng base test với fixture đăng nhập
export const test = base.extend<{
  authenticatedPage: void;
}>({
  authenticatedPage: async ({ page }, use) => {
    // Setup: Đăng nhập trước mỗi test
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(
      process.env.TEST_USERNAME!,
      process.env.TEST_PASSWORD!
    );
    // Chạy test
    await use();
    // Teardown: (nếu cần)
  },
});
```

#### `src/utils/DataGenerator.ts` — Sinh Test Data

```typescript
// src/utils/DataGenerator.ts
import { faker } from '@faker-js/faker';

export class DataGenerator {
  // Sinh email unique, traceable
  // Format: auto_[testName]_[timestamp]@test.com
  static generateEmail(testName: string): string {
    const timestamp = Date.now();
    return `auto_${testName}_${timestamp}@test.com`;
  }

  // Sinh username unique
  static generateUsername(prefix: string): string {
    const timestamp = Date.now();
    return `${prefix}_${timestamp}`;
  }

  // Sinh số điện thoại Việt Nam hợp lệ
  static generateVietnamesePhone(): string {
    const prefixes = ['090', '091', '093', '094', '096', '097', '098'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    return `${prefix}${suffix}`;
  }
}
```

#### `tests/` — Test Files

Mỗi file test = một feature/module. Đặt tên theo kebab-case + `.spec.ts`.

```typescript
// tests/auth/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { DataGenerator } from '../../src/utils/DataGenerator';

test.describe('Tính năng Đăng nhập', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('đăng nhập thành công với credentials hợp lệ', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    const email = process.env.TEST_USERNAME!;
    const password = process.env.TEST_PASSWORD!;

    // Act
    await loginPage.login(email, password);

    // Assert
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('hiển thị lỗi khi mật khẩu sai', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    const email = process.env.TEST_USERNAME!;

    // Act
    await loginPage.login(email, 'wrong-password');

    // Assert
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveText(/Sai thông tin đăng nhập/);
  });

  test('hiển thị lỗi khi email trống', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);

    // Act
    await loginPage.login('', 'any-password');

    // Assert
    await expect(page.getByText('Email không được để trống')).toBeVisible();
  });
});
```

---

## Phần 5 — Locators — Cách tìm element đúng cách

### Thứ tự ưu tiên trong project này

```typescript
// ✅ 1. getByRole — Tốt nhất cho buttons, links, headings
page.getByRole('button', { name: 'Đăng nhập' })
page.getByRole('link', { name: 'Quên mật khẩu?' })
page.getByRole('heading', { name: 'Dashboard' })
page.getByRole('textbox', { name: 'Email' })

// ✅ 2. getByLabel — Tốt nhất cho form inputs có label
page.getByLabel('Email')
page.getByLabel('Mật khẩu')
page.getByLabel('Số điện thoại')

// ✅ 3. getByPlaceholder — Khi input có placeholder text
page.getByPlaceholder('Nhập email của bạn')
page.getByPlaceholder('Tìm kiếm...')

// ✅ 4. getByText — Tốt cho text content
page.getByText('Chào mừng trở lại')
page.getByText('Đăng xuất')

// ✅ 5. getByTestId — Khi element có data-testid
page.getByTestId('submit-button')
page.getByTestId('user-profile')

// ⚠️ 6. CSS selector — Chỉ dùng khi không có cách nào tốt hơn
page.locator('input[name="email"]')
page.locator('[data-qa="login-btn"]')

// ❌ KHÔNG dùng — XPath / CSS class động
page.locator('//div[3]/div[2]/form/button')       // XPath tuyệt đối
page.locator('.css-1a2b3c-button')                 // Class hash động
page.locator('.MuiButton-root:nth-child(2)')       // Positional + dynamic class
```

### Cách verify locator trước khi dùng

**Bước 1:** Mở terminal trong thư mục project

**Bước 2:** Chạy Playwright Inspector

```bash
npx playwright test --debug tests/auth/login.spec.ts
```

**Bước 3:** Trong cửa sổ trình duyệt mở ra, dùng nút "Pick locator" để chọn element và xem Playwright gợi ý locator tốt nhất.

**Bước 4:** Kiểm tra locator chỉ match 1 element

```typescript
// Trong terminal Playwright Inspector, bạn có thể gõ:
>> locator('button', { name: 'Đăng nhập' }).count()
// Phải trả về 1
```

---

## Phần 6 — Chờ đợi đúng cách (Wait Strategy)

### NGHIÊM CẤM

```typescript
// ❌ KHÔNG BAO GIỜ dùng
await page.waitForTimeout(3000);          // Hard sleep
await new Promise(r => setTimeout(r, 2000)); // Cũng là hard sleep
```

### SỬ DỤNG

```typescript
// ✅ Web-first assertions — Playwright tự chờ tối đa timeout
await expect(locator).toBeVisible();       // Chờ đến khi visible
await expect(locator).toBeEnabled();       // Chờ đến khi clickable
await expect(locator).toHaveText('OK');    // Chờ đến khi có text
await expect(page).toHaveURL(/dashboard/); // Chờ đến khi URL đúng

// ✅ Playwright auto-wait — hầu hết actions tự chờ
await locator.click();     // Tự chờ element visible + enabled
await locator.fill('text'); // Tự chờ element editable

// ✅ Chờ network request xong (khi cần)
await page.waitForResponse(resp => resp.url().includes('/api/login'));

// ✅ Chờ navigation xong
await page.waitForURL('/dashboard');
```

### Tại sao không dùng `waitForTimeout`?

Bởi vì:
1. **Chậm:** Nếu app load trong 0.5s nhưng bạn sleep 3s → lãng phí 2.5s mỗi test
2. **Không ổn định (flaky):** Trên CI server chậm hơn, 3s có thể không đủ → test fail
3. **Không thể hiện logic:** `expect(x).toBeVisible()` rõ ràng hơn `sleep(3000)`

---

## Phần 7 — Chạy tests theo nhiều cách

### Chạy tất cả tests

```bash
npx playwright test
```

### Chạy một file cụ thể

```bash
npx playwright test tests/auth/login.spec.ts
```

### Chạy tests có tên chứa keyword

```bash
npx playwright test -g "đăng nhập thành công"
```

### Chạy với browser hiển thị (headed mode) — cho debug

```bash
npx playwright test --headed
```

### Chạy ở chế độ debug — dừng tại từng bước

```bash
npx playwright test --debug tests/auth/login.spec.ts
```

### Chạy một browser cụ thể

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
```

### Xem báo cáo HTML sau khi chạy

```bash
npx playwright show-report
```

---

## Phần 8 — Debugging khi test fail

### Phương pháp 1: Xem trace

Trace là bản ghi đầy đủ của test (video + DOM + network). Playwright tự động tạo khi test fail (nếu config `trace: 'on-first-retry'`).

```bash
# Chạy với trace
npx playwright test --trace on

# Xem trace file
npx playwright show-trace test-results/[test-name]/trace.zip
```

Trace viewer hiển thị:
- Video recording của test
- DOM snapshot tại mỗi bước
- Network requests
- Console logs
- Thời gian từng action

### Phương pháp 2: Chạy debug mode

```bash
npx playwright test --debug tests/auth/login.spec.ts
```

Khi debug mode:
- Browser mở hiển thị
- Test dừng tại dòng đầu tiên
- Bạn có thể dùng toolbar để step through
- Có thể dùng "Pick locator" để test locators

### Phương pháp 3: Thêm `page.pause()`

```typescript
test('my test', async ({ page }) => {
  await page.goto('/login');
  await page.pause();  // Test dừng tại đây, bạn inspect browser
  await loginPage.login(email, password);
});
```

### Phương pháp 4: Xem screenshots

Khi config `screenshot: 'only-on-failure'`, Playwright chụp ảnh tự động khi fail.

```
test-results/
└── auth-login-đăng-nhập-thành-công-chromium/
    ├── test-failed-1.png    ← Screenshot lúc fail
    └── trace.zip            ← Trace file
```

### Phương pháp 5: Console logs trong test

```typescript
test('my test', async ({ page }) => {
  // Lắng nghe console của trang web
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.error('Browser error:', msg.text());
    }
  });

  // Lắng nghe network errors
  page.on('requestfailed', request => {
    console.error('Request failed:', request.url());
  });
});
```

---

## Phần 9 — Viết test mới step-by-step

### Bước 1: Xác định page/feature cần test

Ví dụ: Tính năng đăng ký tài khoản mới tại `/register`.

### Bước 2: Tạo Page Object

```typescript
// src/pages/RegisterPage.ts
import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly registerButton: Locator;
  private readonly successMessage: Locator;

  constructor(private page: Page) {
    this.nameInput = page.getByLabel('Họ và tên');
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Mật khẩu');
    this.confirmPasswordInput = page.getByLabel('Xác nhận mật khẩu');
    this.registerButton = page.getByRole('button', { name: 'Đăng ký' });
    this.successMessage = page.getByRole('alert', { name: /thành công/i });
  }

  async navigate() {
    await this.page.goto('/register');
  }

  async register(name: string, email: string, password: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.registerButton.click();
  }
}
```

### Bước 3: Tạo test file

```typescript
// tests/auth/register.spec.ts
import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../src/pages/RegisterPage';
import { DataGenerator } from '../../src/utils/DataGenerator';

test.describe('Tính năng Đăng ký', () => {

  test.beforeEach(async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate();
  });

  test('đăng ký thành công với thông tin hợp lệ', async ({ page }) => {
    // Arrange
    const registerPage = new RegisterPage(page);
    const email = DataGenerator.generateEmail('register');  // Sinh email unique
    const password = 'TestPass@123';

    // Act
    await registerPage.register('Nguyễn Văn A', email, password);

    // Assert
    await expect(page).toHaveURL(/login|success/);
    // Hoặc kiểm tra message thành công
  });

  test('hiển thị lỗi khi email đã tồn tại', async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.register(
      'Test User',
      'existing@example.com',  // Email đã tồn tại
      'TestPass@123'
    );

    await expect(page.getByText('Email đã được sử dụng')).toBeVisible();
  });

  test('hiển thị lỗi khi mật khẩu không khớp', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const email = DataGenerator.generateEmail('register');

    await page.getByLabel('Họ và tên').fill('Test User');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Mật khẩu').fill('TestPass@123');
    await page.getByLabel('Xác nhận mật khẩu').fill('DifferentPass@456');
    await page.getByRole('button', { name: 'Đăng ký' }).click();

    await expect(page.getByText('Mật khẩu không khớp')).toBeVisible();
  });
});
```

### Bước 4: Chạy và verify

```bash
# Chạy headed để xem visual
npx playwright test tests/auth/register.spec.ts --headed

# Chạy debug nếu có vấn đề
npx playwright test tests/auth/register.spec.ts --debug
```

---

## Phần 10 — Anti-patterns cần tránh

### ❌ Anti-pattern 1: Locator inline trong test

```typescript
// SAI — locator trùng lặp ở nhiều test
test('test 1', async ({ page }) => {
  await page.locator('#email-input').fill('test@test.com');
});
test('test 2', async ({ page }) => {
  await page.locator('#email-input').fill('other@test.com');  // Duplicate!
});

// ĐÚNG — locator chỉ khai báo một lần trong Page Object
test('test 1', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillEmail('test@test.com');
});
```

### ❌ Anti-pattern 2: Dùng index/position

```typescript
// SAI — dễ bị break khi UI thay đổi
await page.locator('button').nth(2).click();
await page.locator('li').first().click();

// ĐÚNG — dùng text hoặc role
await page.getByRole('button', { name: 'Submit' }).click();
await page.getByRole('listitem', { name: 'Item Name' }).click();
```

### ❌ Anti-pattern 3: Assertion không rõ ràng

```typescript
// SAI — không biết đang assert cái gì
expect(true).toBe(true);
expect(page.url()).not.toBeNull();

// ĐÚNG — rõ ràng behavior
await expect(page).toHaveURL(/dashboard/);
await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
```

### ❌ Anti-pattern 4: Test phụ thuộc nhau

```typescript
// SAI — test 2 phụ thuộc test 1 đã tạo data
test('test 1: tạo user', async ({ page }) => {
  await createUser('test@test.com');
});

test('test 2: đăng nhập user vừa tạo', async ({ page }) => {
  await loginWith('test@test.com');  // Fail nếu test 1 bị skip!
});

// ĐÚNG — mỗi test độc lập
test('test 2: đăng nhập', async ({ page }) => {
  // Setup data ngay trong test này
  await createUser('test2_unique@test.com');
  await loginWith('test2_unique@test.com');
});
```

### ❌ Anti-pattern 5: Hardcode credentials

```typescript
// SAI
await loginPage.login('admin@company.com', 'Admin123!');

// ĐÚNG
await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!);
```

---

## Phần 11 — Chạy tests trên CI/CD (GitHub Actions)

### Tạo workflow file

```yaml
# .github/workflows/playwright.yml
name: Playwright Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run tests
        run: npx playwright test
        env:
          BASE_URL: ${{ secrets.BASE_URL }}
          TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
          CI: true

      - name: Upload test report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

---

## Tóm tắt checklist viết test mới

- [ ] Tạo Page Object class trong `src/pages/`
- [ ] Khai báo locators dùng `getByRole`, `getByLabel`, `getByPlaceholder` (theo thứ tự ưu tiên)
- [ ] Tạo test file trong `tests/[module]/[feature].spec.ts`
- [ ] Dùng `DataGenerator.generateEmail()` cho email test data
- [ ] Có ít nhất 1 assertion rõ ràng
- [ ] Không dùng `waitForTimeout()`
- [ ] Không hardcode credentials
- [ ] Mỗi test độc lập
- [ ] Chạy headed mode để verify trước khi commit
