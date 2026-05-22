# Automation Generation Progress — DangKyGoiGiga v1.3

## Checklist

- [x] Bước 1: Phân tích test cases (68 TCs từ Excel)
- [x] Bước 2: Khảo sát UI (từ screenshots + URD §7.3)
- [x] Bước 3: Thiết kế POM
- [x] Bước 4: Chuẩn bị test data
- [x] Bước 5: Sinh automation scripts
- [ ] Bước 6: Chạy test + Auto-heal

## Locator Collection (Verified từ screenshots + URD)

| Page | Element | Locator | Verified |
|------|---------|---------|---------|
| RegisterPage | Họ tên input | `getByLabel('Họ tên')` | ✅ screenshot |
| RegisterPage | Số điện thoại input | `getByLabel('Số điện thoại')` | ✅ screenshot |
| RegisterPage | Tỉnh/TP dropdown | `locator('button[aria-label="Chọn tỉnh thành phố"]')` | ✅ URD §7.3 |
| RegisterPage | Phường/Xã dropdown | `locator('button[aria-label="Chọn phường/xã"]')` | ✅ URD §7.3 |
| RegisterPage | Tên đường dropdown | `locator('button[aria-label="Chọn tên đường"]')` | ✅ URD §7.3 |
| RegisterPage | Số nhà input | `getByLabel('Số nhà')` | ✅ screenshot |
| RegisterPage | Link địa chỉ cũ | `getByText('Địa chỉ trước sáp nhập')` | ✅ screenshot |
| RegisterPage | Submit "Tiếp tục" | `getByRole('button', { name: 'Tiếp tục' })` | ✅ screenshot |
| PaymentPage | Thẻ ATM radio | `locator('input[value="DOMESTIC-Online"]')` | ✅ URD §3.2 |
| PaymentPage | COD radio | `locator('input[value="COD-COD"]')` | ✅ URD §3.2 |
| PaymentPage | Ví MoMo radio | `locator('input[value="MOMO-Online"]')` | ✅ URD §3.2 |
| PaymentPage | VietQR radio | `locator('input[value="VIETQR-Online"]')` | ✅ URD §3.2 |
| PaymentPage | Xem thêm button | `getByRole('button', { name: /Xem thêm/ })` | ✅ screenshot |
| PaymentPage | Submit "Thanh toán" | `getByRole('button', { name: 'Thanh toán' })` | ✅ screenshot |
| PaymentPage | Back link | `getByText('Quay lại')` | ✅ screenshot |
| FoxPayPage | Số thẻ | `locator('#card-number')` | ✅ URD §7.3 |
| FoxPayPage | Tên in trên thẻ | `locator('#card-name')` | ✅ URD §7.3 |
| FoxPayPage | Ngày hiệu lực | `locator('#issue-date')` | ✅ URD §7.3 |
| FoxPayPage | Ngày hết hạn | `locator('#expiration-date')` | ✅ URD §7.3 |
| FoxPayPage | SĐT thẻ | `locator('#phone-number')` | ✅ URD §7.3 |
| FoxPayPage | Submit thanh toán | `locator('button[type="submit"]')` | ✅ screenshot |
| FoxPayPage | Nút X đóng | `locator('.close-btn')` | ✅ URD §7.3 |
| FoxPayPage | Timer text | `getByText(/Giao dịch hết hạn trong/)` | ✅ screenshot |
| FoxPayPage | Popup "Có" | `getByRole('button', { name: 'Có' })` | ✅ URD §4.3 |
| FoxPayPage | Popup "Không" | `getByRole('button', { name: 'Không' })` | ✅ URD §4.3 |
| ResultPage | Tiêu đề /failed | `getByText('Thanh toán thất bại')` | ✅ screenshot |
| ResultPage | Xác nhận button | `getByRole('button', { name: 'Xác nhận' })` | ✅ screenshot |
| ResultPage | Theo dõi ĐH | `getByText('Theo dõi ĐH')` | ✅ screenshot |
| ResultPage | Mã đơn hàng | `getByText(/Mã đơn hàng:/)` | ✅ screenshot |

## TC Status

| TC ID | Title | Status | Note |
|-------|-------|--------|------|
| TC_B1.01 | Hiển thị tổng thể B1 | ⏳ | |
| TC_B1.02 | Submit hợp lệ → B2 | ⏳ | |
| TC_B1.03 | Submit trống Họ tên | ⏳ | |
| TC_B1.04 | Submit trống SĐT | ⏳ | |
| TC_B1.05 | SĐT sai format | ⏳ | |
| TC_B1.06 | Không chọn Tỉnh/TP | ⏳ | |
| TC_B1.07 | Không chọn Phường/Xã | ⏳ | |
| TC_B1.08 | Không chọn Tên đường | ⏳ | |
| TC_B1.09 | Trống Số nhà | ⏳ | |
| TC_B1.10 | Trống toàn bộ form | ⏳ | |
| TC_B1.11 | Phường/Xã disabled | ⏳ | |
| TC_B1.12 | Tên đường disabled | ⏳ | |
| TC_B1.13 | Cascade reset Tỉnh → Phường/Đường | ⏳ | |
| TC_B1.14 | Cascade reset Phường → Đường | ⏳ | |
| TC_B1.15 | Tìm kiếm Tên đường | ⏳ | |
| TC_B1.16 | Popup địa chỉ cũ mở | ⏳ | |
| TC_B1.17 | Popup xác nhận → form tự điền | ⏳ | |
| TC_B1.18 | Cascade reset trong popup | ⏳ | |
| TC_B1.19 | Đóng popup không confirm | ⏳ | |
| TC_B1.20 | Public form không cần login | ⏳ | |
| TC_B1.21 | Responsive mobile | ⏳ | |
| TC_B1.22 | API error state | ⏸️ SKIP | BLOCKED - needs network mock |
| TC_B2.01 | Hiển thị tổng thể B2 | ⏳ | |
| TC_B2.02 | Thông tin gói + phí | ⏳ | |
| TC_B2.03 | 4 PTTT mặc định | ⏳ | |
| TC_B2.04 | Xem thêm PTTT ẩn | ⏳ | |
| TC_B2.05 | Chọn COD + submit | ⏳ | |
| TC_B2.06 | Chọn ATM + submit → FoxPay | ⏳ | |
| TC_B2.07 | Chọn MoMo + submit | ⏳ | |
| TC_B2.08 | Chọn VietQR + submit | ⏳ | |
| TC_B2.09 | Chọn CK nhanh + submit | ⏳ | |
| TC_B2.10 | Chọn Zalopay + submit | ⏳ | |
| TC_B2.11 | Chọn Thẻ quốc tế + submit | ⏳ | |
| TC_B2.12 | Quay lại B1 | ⏳ | |
| TC_B2.13 | Responsive B2 | ⏳ | |
| TC_FP.01 | Hiển thị tổng thể FoxPay | ⏳ | |
| TC_FP.02 | Timer đếm ngược | ⏳ | |
| TC_FP.03 | Auto-detect bank | ⏳ | |
| TC_FP.04 | Masked card number | ⏳ | |
| TC_FP.05 | Submit thẻ hợp lệ → OTP | ⏸️ SKIP | Cần test card hợp lệ + OTP |
| TC_FP.06 | Click X → popup hủy | ⏳ | |
| TC_FP.07 | Popup 'Có' → /failed | ⏳ | |
| TC_FP.08 | Popup 'Không' → tiếp tục | ⏳ | |
| TC_FP.09 | Submit trống Số thẻ | ⏳ | |
| TC_FP.10 | Submit trống Tên thẻ | ⏳ | |
| TC_FP.11 | Submit trống Ngày HLực | ⏳ | |
| TC_FP.12 | Submit trống Ngày HHạn | ⏳ | |
| TC_FP.13 | Submit trống SĐT thẻ | ⏳ | |
| TC_FP.14 | Submit toàn bộ trống | ⏳ | |
| TC_FP.15 | Ngày hết hạn quá hạn | ⏳ | |
| TC_FP.16 | Session 15 phút hết hạn | ⏸️ SKIP | 15-min wait impractical |
| TC_FP.17 | OTP đúng → /success | ⏸️ SKIP | Cần real SMS OTP |
| TC_FP.18 | OTP sai → lỗi | ⏸️ SKIP | BLOCKED |
| TC_FP.19 | OTP hết hạn | ⏸️ SKIP | BLOCKED |
| TC_B3.01 | Hiển thị /failed | ⏳ | Via E2E.02 |
| TC_B3.02 | Thông tin /failed khớp | ⏳ | Via E2E.02 |
| TC_B3.03 | Mã đơn hàng /failed | ⏳ | Via E2E.02 |
| TC_B3.04 | Nội dung thông báo lỗi | ⏳ | Via E2E.02 |
| TC_B3.05 | Nút Xác nhận /failed | ⏸️ SKIP | BLOCKED - behavior undefined |
| TC_B3.06 | Nút Theo dõi ĐH /failed | ⏸️ SKIP | BLOCKED - URL undefined |
| TC_B3.07 | Hiển thị /success | ⏸️ SKIP | Cần real payment |
| TC_B3.08 | Thông tin /success | ⏸️ SKIP | Cần real payment |
| TC_B3.09 | Nút Theo dõi /success | ⏸️ SKIP | BLOCKED |
| TC_B3.10 | Stepper Bước 3 | ⏳ | Via E2E.02 |
| TC_B3.11 | Responsive B3 | ⏳ | Via E2E.02 |
| TC_E2E.01 | E2E COD flow | ⏳ | Staging: ends at FoxPay |
| TC_E2E.02 | E2E ATM + Hủy → /failed | ⏳ | |
| TC_E2E.03 | E2E ATM + OTP → /success | ⏸️ SKIP | Cần real OTP |

## Files Created

- src/pages/RegisterPage.ts
- src/pages/OldAddressPopupPage.ts
- src/pages/PaymentPage.ts
- src/pages/FoxPayPage.ts
- src/pages/ResultPage.ts
- src/data/TestData.ts
- src/helpers/FlowHelper.ts
- tests/buoc1-dang-ky.spec.ts
- tests/buoc2-thanh-toan.spec.ts
- tests/foxpay.spec.ts
- tests/buoc3-hoan-tat.spec.ts
- tests/e2e.spec.ts
