# PROJECT GUIDE — ClaudeCode Playwright Demo

> Tài liệu đầy đủ cho team QA và developer khi làm việc với project này.

---

## Phần 1 — Tổng quan project

### Project này làm gì?

ClaudeCode Playwright Demo là một **AI-powered QA Automation Ecosystem** — không phải một test project thông thường. Nó là hệ thống "não" cho Claude Code AI để thực hiện toàn bộ vòng đời QA automation:

```
Requirements → Test Cases → Automation Scripts → Execution → Reporting
      ↑                                                           ↓
   Jira/Xray ←←←←←←←←← Kết quả test ←←←←←←←←←←←←←←←←←←←←←←←←
```

### Kiến trúc tổng thể

```
┌─────────────────────────────────────────────────────────┐
│                    Claude Code AI                        │
│                                                          │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │    Rules    │    │   Skills    │    │  Commands   │  │
│  │  (5 files)  │    │ (9 modules) │    │ (16 files)  │  │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘  │
│         │                  │                  │          │
│         └──────────────────┴──────────────────┘          │
│                            │                             │
│                     Claude Agent                         │
└────────────────────────────┬────────────────────────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
     Playwright         Selenium        Appium
     Framework          Framework       Framework
     (TypeScript)       (Java)          (Java)
```

### Luồng làm việc (Flow)

**Flow 1: Từ requirements đến test cases**
```
1. Nhận requirements (Jira ticket / text / URL)
2. Gọi /generate_testcases_from_requirements hoặc /generate_manual_testcases_rbt
3. Nhận bảng test cases (Markdown)
4. Review và approve
```

**Flow 2: Từ test cases đến automation**
```
1. Có bảng test cases
2. Gọi /generate_automation_from_testcases
3. Claude đọc test cases + phân tích stack
4. Sinh Page Object classes + Test classes + Test data
5. Review code
6. Chạy và verify
```

**Flow 3: Từ UI trực tiếp**
```
1. Có URL cần test
2. Gọi /generate_automation_from_ui_flow
3. Claude mở browser, inspect DOM
4. Sinh locators từ DOM thực tế
5. Sinh automation scripts với locators đã verify
```

### Tech stack

| Layer | Technology |
|-------|-----------|
| AI Layer | Claude Code (claude-sonnet-4-6) |
| Web Automation | Playwright (TypeScript) hoặc Selenium (Java) |
| Mobile Automation | Appium (Java) |
| API Automation | REST Assured (Java) hoặc Playwright API (TypeScript) |
| Test Runner | Playwright Test hoặc TestNG |
| Build Tool | npm/npx (TypeScript) hoặc Maven (Java) |
| Reporting | Playwright HTML Reporter hoặc Allure |
| Test Management | Jira + Xray |

---

## Phần 2 — Giải thích cấu trúc thư mục

### `.claude/settings.json`

File cấu hình quyền cho Claude Code. Định nghĩa:
- Lệnh nào Claude được phép chạy tự động
- Lệnh nào cần hỏi người dùng xác nhận
- Tools nào được phép sử dụng

```json
// Ví dụ: Claude được phép chạy npm, npx, playwright
// Claude KHÔNG được phép xóa source files mà chưa xác nhận
```

### `.claude/rules/`

Đây là "luật" mà Claude PHẢI tuân theo khi sinh code. Có 5 file:

| File | Áp dụng khi |
|------|-------------|
| `automation_rules.md` | Mọi tác vụ automation (POM, naming, assertions) |
| `playwright_rules.md` | Viết Playwright TypeScript tests |
| `selenium_rules.md` | Viết Selenium Java tests |
| `appium_rules.md` | Viết Appium mobile tests |
| `locator_strategy.md` | Chọn locator cho bất kỳ framework nào |

**Quan trọng:** Khi bạn yêu cầu Claude viết Playwright test, nó sẽ tự động áp dụng `playwright_rules.md` và `automation_rules.md`. Không cần nhắc.

### `.claude/skills/`

9 module kỹ năng chuyên biệt — mỗi module là một "chuyên gia" cho một lĩnh vực:

```
skills/
├── qa_automation_engineer/     # Điều phối viên — routing đến skill phù hợp
├── rbt_manual_testing/         # Chuyên gia sinh test cases (AI-RBT method)
├── framework_architect/        # Kiến trúc sư framework
├── smart_locator_agent/        # Chuyên gia locator
├── test_data_generator/        # Chuyên gia sinh test data
├── flaky_test_analyzer/        # Chuyên gia debug flaky tests
├── ui_debug_agent/             # Chuyên gia inspect browser DOM
├── requirements_analyzer/      # Chuyên gia phân tích requirements
└── jira_integration/           # Chuyên gia tích hợp Jira
```

Khi bạn dùng lệnh `/generate_locator`, Claude sẽ activate skill `smart_locator_agent` và follow đúng workflow của nó.

### `.claude/commands/`

16 workflow files định nghĩa chi tiết từng slash command. Khi bạn gõ `/generate_automation_framework`, Claude đọc file `generate_automation_framework.md` để biết phải làm gì từng bước.

---

## Phần 3 — Quy trình onboarding (< 30 phút)

### Phút 1-5: Hiểu project

Đọc `README.md` và file này.

### Phút 5-15: Thử sinh test cases

```
# Mở Claude Code
claude

# Thử sinh test cases nhanh
/generate_testcases_from_requirements

# Paste requirements vào khi được hỏi
```

### Phút 15-25: Thử sinh automation framework

```
/generate_automation_framework

# Trả lời các câu hỏi:
# - Platform: Web
# - Framework: Playwright
# - Language: TypeScript
# - URL: https://your-app.com
```

### Phút 25-30: Review rules

Đọc `.claude/rules/playwright_rules.md` để hiểu convention.

---

## Phần 4 — Cấu hình môi trường

### Cho dự án Playwright TypeScript được sinh ra

```bash
# .env.example (cần tạo .env từ file này)
BASE_URL=https://your-app.com
TEST_USERNAME=testuser@example.com
TEST_PASSWORD=TestPass@123
HEADLESS=true
```

### Cho dự án Selenium/Appium Java được sinh ra

```properties
# config.properties
base.url=https://your-app.com
browser=chrome
headless=false
implicit.wait=10
explicit.wait=15
```

---

## Phần 5 — Làm việc với Jira

### Setup môi trường

```env
JIRA_BASE_URL=https://your-company.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your-api-token-here
XRAY_CLIENT_ID=your-xray-client-id
XRAY_CLIENT_SECRET=your-xray-client-secret
```

### Lấy requirements từ Jira

```bash
# Dùng slash command trong Claude Code
/fetch_jira_requirements

# Hoặc chạy script trực tiếp
node scripts/integrations/jira/jira_fetcher.js --issue PROJ-123
```

### Đẩy kết quả lên Xray

```bash
/import_test_results_xray

# Hoặc
node scripts/integrations/jira/xray_importer.js --format playwright --file ./test-results.json
```

---

## Phần 6 — Troubleshooting thường gặp

### Claude không follow convention?

Kiểm tra xem bạn đang ở đúng thư mục project không. Rules chỉ áp dụng khi Claude Code được mở trong project directory.

```bash
cd E:\AI\ClaudeCode_Playwright_Demo
claude  # Mở từ đây mới đọc .claude/rules/
```

### Skill không hoạt động?

```bash
# Liệt kê skills available
/help

# Thử activate skill trực tiếp
Tôi muốn dùng skill smart_locator_agent để tìm locator cho...
```

### Cần debug browser thực tế?

```
# Yêu cầu Claude dùng Playwright MCP
Hãy mở browser, navigate đến https://example.com và inspect DOM để tìm locator cho nút đăng nhập
```

---

*Xem thêm: `.claude/docs/PLAYWRIGHT_BEGINNER_GUIDE.md` cho hướng dẫn Playwright chi tiết*
