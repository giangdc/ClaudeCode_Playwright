# QA Automation Ecosystem

Đây là skill ecosystem cho QA automation — mục tiêu sinh framework/test cases cho người dùng, không phải test project thực tế.

## Cấu trúc

- `rules/` — Project rules, tự động load mỗi session (automation, playwright, selenium, appium, locator strategy)
- `skills/` — Skill definitions, load khi được gọi bởi slash command
- `commands/` — Slash commands (gõ `/tên-command` để dùng)
- `docs/` — Tài liệu tham khảo (không auto-load)

## Quy tắc cốt lõi

- Luôn tuân thủ rules trong `rules/` — đây là ground truth, không duplicate vào skills
- Output bằng Tiếng Việt trừ khi user yêu cầu khác
- Page Object Model bắt buộc cho mọi automation framework
- Không suy đoán locator — inspect DOM thực tế qua MCP hoặc screenshot

## Dự án hiện tại

Automation đang active: `auto-tongdaiwifi/04_automation/` — Playwright TypeScript
- Framework: Playwright + TypeScript + POM
- URL test: staging FPT Telecom "Đăng Ký Gói Giga"
- Test report: `04_automation/test-report.html`
- TC file: `03_test-cases/AI_ISC_DangKyGoiGiga_v1.3_TC_v1.0.xlsx`
