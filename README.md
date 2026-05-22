# ClaudeCode Playwright Demo

> Một hệ sinh thái tự động hóa QA được hỗ trợ bởi AI — dành cho Web, Mobile và API testing.

---

## Đây là gì?

Project này là một **framework blueprint + skill library** được thiết kế để Claude Code AI có thể:

- Sinh test cases (manual và automation) từ requirements
- Scaffold toàn bộ automation framework (Playwright, Selenium, Appium)
- Debug và tìm locator trực tiếp trên browser thực
- Phân tích và sửa flaky tests
- Tích hợp với Jira / Xray

**Quan trọng:** Project này không chứa test files thực tế. Nó định nghĩa *cách* AI nên làm việc để sinh ra các test projects chuẩn.

---

## Cấu trúc project

```
ClaudeCode_Playwright_Demo/
├── .claude/
│   ├── settings.json          # Quyền hạn, allow/deny list cho Claude
│   ├── rules/                 # Quy tắc automation cho từng framework
│   │   ├── automation_rules.md      # Quy tắc chung (POM, naming, assertions)
│   │   ├── playwright_rules.md      # Quy tắc Playwright cụ thể
│   │   ├── selenium_rules.md        # Quy tắc Selenium WebDriver
│   │   ├── appium_rules.md          # Quy tắc Appium Mobile
│   │   └── locator_strategy.md      # Chiến lược chọn locator
│   ├── skills/                # 9 module kỹ năng chuyên biệt
│   │   ├── qa_automation_engineer/  # Master skill điều phối
│   │   ├── rbt_manual_testing/      # Sinh manual test cases (AI-RBT)
│   │   ├── framework_architect/     # Thiết kế & scaffold framework
│   │   ├── smart_locator_agent/     # Sinh locator ổn định
│   │   ├── test_data_generator/     # Sinh test data
│   │   ├── flaky_test_analyzer/     # Phân tích & sửa flaky tests
│   │   ├── ui_debug_agent/          # Debug UI qua browser
│   │   ├── requirements_analyzer/   # Phân tích requirements từ web
│   │   └── jira_integration/        # Tích hợp Jira / Xray
│   └── commands/              # 16 workflow định nghĩa slash commands
├── README.md                  # File này
└── (generated projects)       # Framework được sinh ra sẽ nằm ở đây
```

---

## Quick Start — Sinh automation framework mới

### Bước 1: Mở Claude Code trong thư mục này

```bash
cd E:\AI\ClaudeCode_Playwright_Demo
claude
```

### Bước 2: Chọn skill và yêu cầu

```
/generate_automation_framework
```

Hoặc mô tả trực tiếp:

```
Tạo Playwright TypeScript framework cho web app tại https://example.com
```

### Bước 3: Sinh test cases từ requirements

```
/generate_testcases_from_requirements
```

### Bước 4: Chuyển test cases thành automation scripts

```
/generate_automation_from_testcases
```

---

## Các lệnh quan trọng (Slash Commands)

| Lệnh | Mục đích |
|------|----------|
| `/generate_automation_framework` | Scaffold toàn bộ framework mới |
| `/generate_testcases_from_requirements` | Sinh test cases nhanh từ requirements |
| `/generate_manual_testcases_rbt` | Sinh test cases đầy đủ theo quy trình AI-RBT 6 bước |
| `/generate_automation_from_testcases` | Convert manual tests → automation scripts |
| `/generate_automation_from_ui_flow` | Tự động hóa UI flow trên browser thực |
| `/generate_api_tests_from_swagger` | Sinh API tests từ Swagger/OpenAPI |
| `/generate_locator` | Sinh locator ổn định cho UI element |
| `/analyze_flaky_tests` | Phân tích và sửa flaky tests |
| `/generate_test_data` | Sinh test data (positive/negative/boundary/edge) |
| `/fetch_jira_requirements` | Lấy requirements từ Jira ticket |
| `/import_test_results_xray` | Đẩy kết quả test lên Xray |

---

## Stack mặc định cho projects được sinh ra

| Loại | Framework | Language | Runner |
|------|-----------|----------|--------|
| Web UI | Playwright | TypeScript | Playwright Test |
| Web UI (alt) | Selenium | Java | TestNG + Maven |
| Mobile | Appium | Java | TestNG + Maven |
| API | REST Assured | Java | TestNG + Maven |

---

## Tài liệu bổ sung

- `.claude/PLAYWRIGHT_BEGINNER_GUIDE.md` — Hướng dẫn Playwright từ A đến Z
- `.claude/PROJECT_GUIDE.md` — Hướng dẫn đầy đủ cho project này
- `.claude/TEST_STRUCTURE.md` — Giải thích cấu trúc test project
- `.claude/BEST_PRACTICES.md` — Best practices và anti-patterns
- `.claude/rules/` — Quy tắc chi tiết cho từng framework

---

## Yêu cầu môi trường

- Node.js 18+ (cho Playwright TypeScript projects)
- Java 11+ (cho Selenium/Appium/REST Assured projects)
- Claude Code CLI

---

*Được xây dựng trên Claude Code — AI-powered QA Automation Ecosystem*
