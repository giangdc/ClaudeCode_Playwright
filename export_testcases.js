const ExcelJS = require('exceljs');
const path = require('path');

const OUT = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\03_test-cases\\GIGA_TestCases_v1.0.xlsx';

const TC = [
  // ─── M2: Bước 2 ──────────────────────────────────────────────────────
  {
    id: 'GIGA_B2_TC_001', module: 'Bước 2 — Giá tiền', risk: 'High',
    title: 'Verify hiển thị đúng phí lắp đặt, thiết bị và tổng thanh toán',
    pre: 'Đã hoàn thành Bước 1 hợp lệ, đang ở trang Bước 2',
    steps: '1. Quan sát sidebar "Thông tin thanh toán"\n2. Kiểm tra dòng "Thiết bị đi kèm Net"\n3. Kiểm tra dòng "Phí lắp đặt"\n4. Kiểm tra note bên dưới phí lắp đặt\n5. Kiểm tra dòng "Tổng thanh toán"',
    expected: '1. Section hiển thị đầy đủ\n2. Thiết bị đi kèm Net = 0đ\n3. Phí lắp đặt = 299.000đ\n4. Note: "Phí lắp đặt áp dụng khi khách hàng đăng ký lắp đặt dịch vụ Internet lần đầu tiên."\n5. Tổng thanh toán (Đã bao gồm VAT) = 299.000đ',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh',
  },
  {
    id: 'GIGA_B2_TC_002', module: 'Bước 2 — PTTT', risk: 'High',
    title: 'Verify 4 PTTT mặc định hiển thị đúng tên, đủ số lượng',
    pre: 'Đang ở trang Bước 2, chưa click "Xem thêm"',
    steps: '1. Quan sát danh sách PTTT\n2. Đếm số lượng hiển thị\n3. Đọc tên từng PTTT\n4. Quan sát bên dưới danh sách',
    expected: '1. Hiển thị đúng 4 PTTT: Thẻ ATM nội địa, Thanh toán khi triển khai, Ví MoMo, VietQR\n2. Mỗi PTTT có radio button\n3. Button "Xem thêm" hiển thị bên dưới',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_B2_TC_003', module: 'Bước 2 — PTTT', risk: 'High',
    title: 'Click "Xem thêm" → 3 PTTT ẩn hiện ra đầy đủ',
    pre: 'Đang ở trang Bước 2',
    steps: '1. Ghi nhận 4 PTTT + button "Xem thêm"\n2. Click "Xem thêm"\n3. Đếm và đọc tên toàn bộ PTTT',
    expected: '1. Sau click: 7 PTTT hiển thị: Thẻ ATM nội địa, Thanh toán khi triển khai, Ví MoMo, VietQR, Chuyển khoản nhanh, Zalopay, Thẻ quốc tế\n2. Button "Xem thêm" ẩn đi hoặc đổi thành "Ẩn bớt"',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_B2_TC_004', module: 'Bước 2 — PTTT', risk: 'High',
    title: 'Radio button — chỉ chọn được 1 PTTT tại 1 thời điểm',
    pre: 'Đang ở Bước 2, đã click "Xem thêm"',
    steps: '1. Click chọn "Thẻ ATM nội địa"\n2. Quan sát trạng thái radio\n3. Click chọn "Ví MoMo"\n4. Kiểm tra cả 2 radio',
    expected: '1. ATM: radio filled/selected\n2. Chỉ 1 radio selected tại 1 thời điểm\n3. Sau click MoMo: MoMo selected, ATM deselected\n4. Không thể có 2 radio cùng được chọn',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_B2_TC_005', module: 'Bước 2 — COD', risk: 'High',
    title: 'Chọn COD → click Tiếp tục → redirect /success "Chưa thanh toán", không qua gateway',
    pre: 'Đang ở Bước 2',
    steps: '1. Click chọn "Thanh toán khi triển khai"\n2. Click "Tiếp tục"\n3. Quan sát URL sau redirect\n4. Kiểm tra FoxPay có xuất hiện không\n5. Kiểm tra trạng thái thanh toán',
    expected: '1. Radio COD selected\n2. Hệ thống redirect\n3. URL: /checkout/{orderCode}/success\n4. FoxPay KHÔNG xuất hiện\n5. Trạng thái: "Chưa thanh toán"',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh',
  },
  {
    id: 'GIGA_B2_TC_006', module: 'Bước 2 — ATM', risk: 'High',
    title: 'Chọn Thẻ ATM → click Tiếp tục → mở FoxPay đúng URL và hiển thị số tiền',
    pre: 'Đang ở Bước 2',
    steps: '1. Click chọn "Thẻ ATM nội địa"\n2. Click "Tiếp tục"\n3. Kiểm tra URL\n4. Kiểm tra tiêu đề FoxPay\n5. Kiểm tra số tiền trên button\n6. Kiểm tra timer',
    expected: '1. Radio ATM selected\n2. Redirect đến FoxPay\n3. URL: portal-v2-staging.foxpay.vn/payment/domestic/card\n4. Tiêu đề: "Thanh toán qua thẻ nội địa"\n5. Button: "Thanh toán 299.000 VNĐ"\n6. Timer đếm ngược từ ~15:00',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh',
  },
  {
    id: 'GIGA_B2_TC_007', module: 'Bước 2 — PTTT', risk: 'High',
    title: 'Không chọn PTTT → button Tiếp tục không submit được',
    pre: 'Đang ở Bước 2, không chọn PTTT',
    steps: '1. Đảm bảo không có PTTT nào được chọn\n2. Click "Tiếp tục"\n3. Quan sát URL',
    expected: '1. Submit không thực hiện hoặc hiển thị yêu cầu chọn PTTT\n2. Không redirect\n3. Vẫn ở trang Bước 2',
    priority: 'Medium', data: 'N/A',
  },
  // ─── M3: FoxPay ──────────────────────────────────────────────────────
  {
    id: 'GIGA_FP_TC_001', module: 'FoxPay — Form thẻ', risk: 'High',
    title: 'Nhập đủ 5 fields thẻ ATM hợp lệ → submit → trang OTP xuất hiện',
    pre: 'Đang ở trang FoxPay (chọn Thẻ ATM → Tiếp tục ở Bước 2)',
    steps: '1. Nhập Số thẻ: 9704 0000 0000 0018\n2. Quan sát auto-detect ngân hàng\n3. Nhập Tên: NGUYEN VAN A\n4. Nhập Ngày hiệu lực: 01/07\n5. Nhập Ngày hết hạn: (theo card test)\n6. Nhập SĐT: 0912345678\n7. Click "Thanh toán 299.000 VNĐ"',
    expected: '1. Số thẻ masked: 9704 00●● ●●●● 0018\n2. Auto-detect: "SaigonBank" hiển thị\n3-6. Fields nhận giá trị\n7. Trang OTP xuất hiện, có trường nhập mã OTP',
    priority: 'Critical', data: 'Số thẻ: 9704 0000 0000 0018 | Tên: NGUYEN VAN A | Ngày hiệu lực: 01/07 | Ngày hết hạn: (theo card) | SĐT: 0912345678',
  },
  {
    id: 'GIGA_FP_TC_002', module: 'FoxPay — Validation', risk: 'High',
    title: 'Để trống Số thẻ → submit → validation error',
    pre: 'Đang ở FoxPay',
    steps: '1. Để trống Số thẻ\n2. Điền đầy đủ 4 fields còn lại\n3. Click "Thanh toán 299.000 VNĐ"',
    expected: '1. Submit không thực hiện\n2. Hiển thị lỗi tại field Số thẻ: "Vui lòng nhập số thẻ"',
    priority: 'High', data: 'Tên: NGUYEN VAN A | Ngày hiệu lực: 01/07 | Ngày hết hạn: 03/07 | SĐT: 0912345678',
  },
  {
    id: 'GIGA_FP_TC_003', module: 'FoxPay — Validation', risk: 'High',
    title: 'Để trống Ngày hiệu lực → submit → validation error "Vui lòng nhập ngày hiệu lực"',
    pre: 'Đang ở FoxPay',
    steps: '1. Điền Số thẻ, Tên, Ngày hết hạn, SĐT\n2. Để trống Ngày hiệu lực\n3. Click "Thanh toán 299.000 VNĐ"',
    expected: '1. Submit không thực hiện\n2. Thông báo lỗi: "Vui lòng nhập ngày hiệu lực"',
    priority: 'High', data: 'Số thẻ: 9704 0000 0000 0018 | Tên: NGUYEN VAN A | Ngày hết hạn: 03/07 | SĐT: 0912345678',
  },
  {
    id: 'GIGA_FP_TC_004', module: 'FoxPay — Validation', risk: 'High',
    title: 'Nhập Ngày hết hạn sai format → validation error',
    pre: 'Đang ở FoxPay',
    steps: '1. Điền đủ 4 fields, Ngày hết hạn nhập: ABCDE\n2. Click "Thanh toán 299.000 VNĐ"',
    expected: '1. Submit không thực hiện\n2. Lỗi: "Sai thông tin ngày hết hạn thẻ."',
    priority: 'High', data: 'Số thẻ: 9704 0000 0000 0018 | Tên: NGUYEN VAN A | Ngày hiệu lực: 01/07 | Ngày hết hạn: ABCDE | SĐT: 0912345678',
  },
  {
    id: 'GIGA_FP_TC_005', module: 'FoxPay — OTP', risk: 'High',
    title: 'Nhập đúng OTP → redirect /success "Đã thanh toán"',
    pre: 'Đã nhập thẻ hợp lệ, đang ở trang OTP',
    steps: '1. Nhập OTP: otp vào field OTP\n2. Click nút submit OTP\n3. Quan sát URL và trạng thái',
    expected: '1. Hệ thống xử lý\n2. Redirect: /checkout/{orderCode}/success\n3. Trạng thái: "Đã thanh toán"\n4. Mã đơn hàng hiển thị',
    priority: 'Critical', data: 'OTP: otp (test value)',
  },
  {
    id: 'GIGA_FP_TC_006', module: 'FoxPay — Hủy', risk: 'High',
    title: 'Click X → popup xác nhận hủy hiển thị đúng nội dung và 2 nút',
    pre: 'Đang ở FoxPay',
    steps: '1. Click nút X (close button)\n2. Đọc nội dung popup\n3. Kiểm tra các nút\n4. Kiểm tra giao dịch có bị hủy tự động chưa',
    expected: '1. Popup xác nhận xuất hiện\n2. Nội dung: "Bạn có chắc chắn muốn hủy giao dịch?"\n3. Có đúng 2 nút: "Có" và "Không"\n4. Giao dịch chưa bị hủy',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_FP_TC_007', module: 'FoxPay — Hủy', risk: 'High',
    title: 'Popup hủy → click "Có" → redirect /failed',
    pre: 'Popup xác nhận hủy đang mở',
    steps: '1. Click "Có"\n2. Quan sát redirect\n3. Kiểm tra heading\n4. Kiểm tra thông báo lỗi\n5. Kiểm tra hotline',
    expected: '1. Popup đóng\n2. URL: /checkout/{orderCode}/failed\n3. Heading: "Thanh toán thất bại"\n4. Thông báo: "Đăng ký không thành công! Giao dịch của bạn đã hết thời gian hiệu lực..."\n5. Hotline: 1900 6600',
    priority: 'Critical', data: 'N/A',
  },
  {
    id: 'GIGA_FP_TC_008', module: 'FoxPay — Hủy', risk: 'High',
    title: 'Popup hủy → click "Không" → popup đóng, giao dịch tiếp tục',
    pre: 'Popup xác nhận hủy đang mở',
    steps: '1. Click "Không"\n2. Quan sát trang FoxPay\n3. Kiểm tra timer\n4. Kiểm tra fields đã nhập',
    expected: '1. Popup đóng\n2. Trang FoxPay vẫn hiển thị\n3. Timer tiếp tục đếm ngược\n4. Giá trị các field được giữ nguyên',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_FP_TC_009', module: 'FoxPay — Timer', risk: 'Medium',
    title: 'Timer FoxPay hết 15 phút → tự động redirect /failed',
    pre: 'Đang ở FoxPay, không thao tác',
    steps: '1. Mở FoxPay, quan sát timer\n2. Đợi/mock timer về 00:00\n3. Quan sát hành vi hệ thống\n4. Kiểm tra trang đích',
    expected: '1. Timer hiển thị và đếm ngược từ ~15:00\n2. Timer về 00:00\n3. Tự động redirect — không cần user thao tác\n4. URL: /checkout/{orderCode}/failed, nội dung đề cập "hết thời gian hiệu lực"',
    priority: 'Medium', data: 'N/A',
  },
  // ─── M4: Bước 3 ──────────────────────────────────────────────────────
  {
    id: 'GIGA_B3_TC_001', module: 'Bước 3 — /success COD', risk: 'High',
    title: '/success COD — trạng thái "Chưa thanh toán", mã ĐH và thông tin đầy đủ',
    pre: 'Đã chọn COD ở Bước 2 và submit thành công',
    steps: '1. Quan sát URL\n2. Kiểm tra trạng thái thanh toán\n3. Kiểm tra mã đơn hàng\n4. Kiểm tra phần "Thông tin lắp đặt"\n5. Kiểm tra phần "Thông tin thanh toán"',
    expected: '1. URL: /checkout/{orderCode}/success\n2. Trạng thái: "Chưa thanh toán"\n3. Mã ĐH hiển thị (format 0000XXXXXXXX)\n4. Họ tên = Nguyễn Văn An, SĐT = 0912345678, Địa chỉ = 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh\n5. Phí lắp đặt = 299.000đ, Tổng = 299.000đ',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh | PTTT: COD',
  },
  {
    id: 'GIGA_B3_TC_002', module: 'Bước 3 — /success Online', risk: 'High',
    title: '/success Online — trạng thái "Đã thanh toán", mã ĐH và thông tin đầy đủ',
    pre: 'Đã thanh toán online thành công qua FoxPay (OTP đúng)',
    steps: '1. Quan sát URL\n2. Kiểm tra trạng thái\n3. Kiểm tra mã đơn hàng\n4. Kiểm tra "Thông tin lắp đặt"\n5. Kiểm tra "Thông tin thanh toán"',
    expected: '1. URL: /checkout/{orderCode}/success\n2. Trạng thái: "Đã thanh toán"\n3. Mã ĐH hiển thị\n4. Thông tin lắp đặt khớp dữ liệu Bước 1\n5. Phí lắp đặt = 299.000đ, Tổng = 299.000đ',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh | PTTT: DOMESTIC-Online',
  },
  {
    id: 'GIGA_B3_TC_003', module: 'Bước 3 — /failed', risk: 'High',
    title: '/failed — verify heading, thông báo lỗi đầy đủ và nút hành động',
    pre: 'Giao dịch thất bại (hủy tại FoxPay hoặc timer hết)',
    steps: '1. Quan sát URL\n2. Kiểm tra tiêu đề\n3. Đọc toàn bộ thông báo lỗi\n4. Kiểm tra nút "Theo dõi ĐH"\n5. Kiểm tra mã đơn hàng',
    expected: '1. URL: /checkout/{orderCode}/failed\n2. Tiêu đề: "Thanh toán thất bại"\n3. Thông báo: "Đăng ký không thành công! Giao dịch của bạn đã hết thời gian hiệu lực và chưa hoàn tất do hệ thống chưa nhận được xác nhận thanh toán thành công. Vui lòng thử lại hoặc kiểm tra phương thức thanh toán của bạn. Mọi thắc mắc, vui lòng liên hệ 1900 6600 để được giải đáp. Xin cảm ơn!"\n4. Nút "Theo dõi ĐH" hiển thị và click được\n5. Mã ĐH hiển thị đúng',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_B3_TC_004', module: 'Bước 3 — Data', risk: 'High',
    title: '/success — thông tin lắp đặt khớp chính xác với dữ liệu nhập ở Bước 1',
    pre: 'Đã hoàn thành flow với dữ liệu cụ thể, đang ở /success',
    steps: '1. Tại Bước 1 nhập: Họ tên = Nguyễn Thị Lan, SĐT = 0987654321, Địa chỉ = 15, Nguyễn Trãi, Phường 2, Hồ Chí Minh\n2. Hoàn thành Bước 2 COD → submit\n3. Tại /success, kiểm tra "Thông tin lắp đặt"\n4. So sánh từng trường',
    expected: '1. Dữ liệu nhập thành công\n2. Redirect /success\n3. Họ tên = Nguyễn Thị Lan (không bị cắt/sai)\n4. SĐT = 0987654321\n5. Địa chỉ = 15, Nguyễn Trãi, Phường 2, Hồ Chí Minh',
    priority: 'Critical', data: 'Họ tên: Nguyễn Thị Lan | SĐT: 0987654321 | Địa chỉ: 15, Nguyễn Trãi, Phường 2, Hồ Chí Minh',
  },
  {
    id: 'GIGA_B3_TC_005', module: 'Bước 3 — Data', risk: 'High',
    title: '/success — tổng thanh toán khớp chính xác với giá hiển thị ở Bước 2',
    pre: 'Đang ở /success sau khi hoàn thành flow',
    steps: '1. Ghi nhận giá tại Bước 2: Phí lắp đặt 299.000đ, Tổng 299.000đ\n2. Tại /success, kiểm tra "Thông tin thanh toán"\n3. So sánh Phí lắp đặt\n4. So sánh Tổng thanh toán',
    expected: '1. Đã ghi nhận giá Bước 2\n2. Section hiển thị\n3. Phí lắp đặt = 299.000đ (khớp Bước 2)\n4. Tổng = 299.000đ (khớp Bước 2, không sai lệch)',
    priority: 'Critical', data: 'Giá Bước 2: Phí 299.000đ, Tổng 299.000đ',
  },
  // ─── M1: Bước 1 ──────────────────────────────────────────────────────
  {
    id: 'GIGA_B1_TC_001', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập họ tên hợp lệ (chữ cái có dấu Việt + khoảng trắng) → valid',
    pre: 'Đang ở Bước 1',
    steps: '1. Click vào field Họ tên\n2. Nhập: Nguyễn Thị Hương Giang\n3. Click ra ngoài field',
    expected: '1. Field được focus\n2. Field nhận giá trị\n3. Không có validation error',
    priority: 'High', data: 'Nguyễn Thị Hương Giang',
  },
  {
    id: 'GIGA_B1_TC_002', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Để trống Họ tên → submit → hiển thị lỗi bắt buộc',
    pre: 'Đang ở Bước 1, các field khác hợp lệ',
    steps: '1. Để trống Họ tên, điền đầy đủ fields còn lại\n2. Click "Tiếp tục"\n3. Quan sát field Họ tên',
    expected: '1. Fields khác có giá trị\n2. Submit không thực hiện\n3. Hiển thị lỗi bắt buộc tại Họ tên',
    priority: 'High', data: 'Họ tên: (trống)',
  },
  {
    id: 'GIGA_B1_TC_003', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập số vào Họ tên → invalid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 0912345678 vào field Họ tên\n2. Click ra ngoài hoặc submit',
    expected: '1. Field nhận input\n2. Hiển thị lỗi: không chấp nhận ký tự số',
    priority: 'Medium', data: '0912345678',
  },
  {
    id: 'GIGA_B1_TC_004', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập ký tự đặc biệt / XSS vào Họ tên → invalid, không trigger script',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập: Nguyễn <script>alert(1)</script>\n2. Click ra ngoài hoặc submit',
    expected: '1. Hiển thị lỗi: không chấp nhận ký tự đặc biệt\n2. Không có alert JS nào bị trigger\n3. Submit không thực hiện',
    priority: 'Medium', data: 'Nguyễn <script>alert(1)</script>',
  },
  {
    id: 'GIGA_B1_TC_005', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập whitespace-only vào Họ tên → invalid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 5 khoảng trắng vào Họ tên\n2. Click "Tiếp tục"',
    expected: '1. Hệ thống coi như trường trống\n2. Hiển thị lỗi bắt buộc',
    priority: 'Medium', data: '"     " (5 khoảng trắng)',
  },
  {
    id: 'GIGA_B1_TC_006', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập đúng 100 ký tự → valid (BVA boundary max)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập chuỗi đúng 100 ký tự vào Họ tên\n2. Click ra ngoài\n3. Submit form',
    expected: '1. Field nhận đủ 100 ký tự\n2. Không có lỗi\n3. Submit thành công',
    priority: 'Medium', data: '(chuỗi 100 ký tự chữ Việt có dấu)',
  },
  {
    id: 'GIGA_B1_TC_007', module: 'Bước 1 — Họ tên', risk: 'Medium',
    title: 'Nhập 101 ký tự → không nhận ký tự thứ 101 (BVA max+1)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập chuỗi 101 ký tự vào Họ tên\n2. Kiểm tra độ dài giá trị trong field',
    expected: '1. Field chỉ nhận tối đa 100 ký tự (ký tự thứ 101 không được nhập) HOẶC hiển thị lỗi vượt max\n2. Giá trị field ≤ 100 ký tự',
    priority: 'Medium', data: '(chuỗi 101 ký tự)',
  },
  {
    id: 'GIGA_B1_TC_008', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Nhập SĐT 10 số hợp lệ bắt đầu bằng 0 → valid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 0912345678 vào field SĐT\n2. Click ra ngoài',
    expected: '1. Field nhận giá trị\n2. Không có lỗi validation',
    priority: 'High', data: '0912345678',
  },
  {
    id: 'GIGA_B1_TC_009', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Để trống SĐT → submit → lỗi bắt buộc',
    pre: 'Đang ở Bước 1, các field khác hợp lệ',
    steps: '1. Để trống SĐT, điền đủ fields còn lại\n2. Click "Tiếp tục"',
    expected: '1. Submit không thực hiện\n2. Hiển thị lỗi bắt buộc tại field SĐT',
    priority: 'High', data: 'SĐT: (trống)',
  },
  {
    id: 'GIGA_B1_TC_010', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Nhập SĐT format +84 → invalid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập +84912345678 vào field SĐT\n2. Click ra ngoài hoặc submit',
    expected: '1. Hiển thị lỗi: không chấp nhận format +84\n2. Submit không thực hiện',
    priority: 'High', data: '+84912345678',
  },
  {
    id: 'GIGA_B1_TC_011', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Nhập SĐT 9 số → quá ngắn, invalid (BVA min-1)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 091234567 (9 số)\n2. Submit hoặc click ra ngoài',
    expected: '1. Hiển thị lỗi: SĐT không hợp lệ (quá ngắn)',
    priority: 'Medium', data: '091234567 (9 số)',
  },
  {
    id: 'GIGA_B1_TC_012', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Nhập SĐT 11 số → không nhận ký tự thứ 11 (BVA max+1)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 09123456789 (11 số)\n2. Kiểm tra giá trị field',
    expected: '1. Field chỉ nhận tối đa 10 số (ký tự thứ 11 không được nhập) HOẶC hiển thị lỗi\n2. Giá trị field ≤ 10 ký tự',
    priority: 'Medium', data: '09123456789 (11 số)',
  },
  {
    id: 'GIGA_B1_TC_013', module: 'Bước 1 — SĐT', risk: 'Medium',
    title: 'Nhập chữ cái xen lẫn số trong SĐT → invalid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 091abc5678\n2. Submit',
    expected: '1. Field không nhận ký tự chữ cái HOẶC hiển thị lỗi\n2. Thông báo: SĐT chỉ chấp nhận số',
    priority: 'Medium', data: '091abc5678',
  },
  {
    id: 'GIGA_B1_TC_014', module: 'Bước 1 — Tỉnh/TP', risk: 'Medium',
    title: 'Mở dropdown Tỉnh, chọn "Hồ Chí Minh" → hiển thị đúng',
    pre: 'Đang ở Bước 1',
    steps: '1. Click button dropdown "Chọn tỉnh thành phố"\n2. Scroll/tìm "Hồ Chí Minh"\n3. Click chọn',
    expected: '1. Dropdown mở, hiển thị danh sách tỉnh thành\n2. Danh sách có "Hồ Chí Minh"\n3. Dropdown đóng, button hiển thị "Hồ Chí Minh"',
    priority: 'High', data: 'Tỉnh: Hồ Chí Minh',
  },
  {
    id: 'GIGA_B1_TC_015', module: 'Bước 1 — Tỉnh/TP', risk: 'Medium',
    title: 'Không chọn Tỉnh → submit → lỗi bắt buộc',
    pre: 'Đang ở Bước 1, Tỉnh chưa chọn, fields khác hợp lệ',
    steps: '1. Điền Họ tên, SĐT, Số nhà, bỏ qua Tỉnh\n2. Click "Tiếp tục"',
    expected: '1. Submit không thực hiện\n2. Hiển thị lỗi bắt buộc tại Tỉnh/TP',
    priority: 'High', data: 'Tỉnh: (chưa chọn)',
  },
  {
    id: 'GIGA_B1_TC_016', module: 'Bước 1 — Phường (Cascade)', risk: 'Medium',
    title: 'Chưa chọn Tỉnh → dropdown Phường bị disabled',
    pre: 'Đang ở Bước 1, chưa chọn Tỉnh',
    steps: '1. Quan sát trạng thái dropdown Phường\n2. Thử click vào dropdown Phường',
    expected: '1. Dropdown Phường bị disabled/greyed out\n2. Không mở được HOẶC hiển thị tooltip "Vui lòng chọn tỉnh trước"',
    priority: 'High', data: 'N/A',
  },
  {
    id: 'GIGA_B1_TC_017', module: 'Bước 1 — Phường (Cascade)', risk: 'Medium',
    title: 'Chọn Tỉnh → Phường kích hoạt, hiển thị đúng phường theo tỉnh',
    pre: 'Đang ở Bước 1',
    steps: '1. Chọn Tỉnh: Hồ Chí Minh\n2. Click dropdown Phường\n3. Quan sát danh sách',
    expected: '1. Tỉnh được chọn\n2. Dropdown Phường được kích hoạt\n3. Danh sách phường/xã thuộc HCM hiển thị',
    priority: 'High', data: 'Tỉnh: Hồ Chí Minh',
  },
  {
    id: 'GIGA_B1_TC_018', module: 'Bước 1 — Phường (Cascade)', risk: 'Medium',
    title: 'Đổi Tỉnh sau khi đã chọn Phường + Đường → cả 2 bị reset',
    pre: 'Đã chọn: Tỉnh = Hồ Chí Minh, Phường = Phường An Hội Đông, Đường = Lê Đức Thọ',
    steps: '1. Ghi nhận trạng thái hiện tại\n2. Đổi Tỉnh sang Hà Nội\n3. Kiểm tra Phường\n4. Kiểm tra Đường',
    expected: '1. Trạng thái ban đầu: HCM/An Hội Đông/Lê Đức Thọ\n2. Tỉnh cập nhật thành Hà Nội\n3. Phường reset về "Chọn phường/xã"\n4. Đường reset về "Chọn tên đường"',
    priority: 'High', data: 'Tỉnh mới: Hà Nội',
  },
  {
    id: 'GIGA_B1_TC_019', module: 'Bước 1 — Tên đường', risk: 'Medium',
    title: 'Chưa chọn Phường → dropdown Đường bị disabled',
    pre: 'Đã chọn Tỉnh, chưa chọn Phường',
    steps: '1. Quan sát trạng thái dropdown Tên đường\n2. Thử click vào dropdown Tên đường',
    expected: '1. Dropdown Đường bị disabled/greyed out\n2. Không mở được',
    priority: 'Medium', data: 'N/A',
  },
  {
    id: 'GIGA_B1_TC_020', module: 'Bước 1 — Tên đường', risk: 'Medium',
    title: 'Mở dropdown Đường, nhập keyword → danh sách lọc đúng',
    pre: 'Đã chọn Tỉnh = Hồ Chí Minh và Phường = Phường An Hội Đông',
    steps: '1. Click dropdown Tên đường\n2. Quan sát input search\n3. Nhập keyword: Lê Đức\n4. Click chọn Lê Đức Thọ',
    expected: '1. Dropdown mở\n2. Input search hiển thị placeholder="Nhập thông tin"\n3. Danh sách lọc, hiển thị các đường chứa "Lê Đức"\n4. Dropdown đóng, hiển thị "Lê Đức Thọ"',
    priority: 'High', data: 'Tỉnh: Hồ Chí Minh | Phường: Phường An Hội Đông | Keyword: Lê Đức',
  },
  {
    id: 'GIGA_B1_TC_021', module: 'Bước 1 — Tên đường', risk: 'Medium',
    title: 'Search keyword không khớp → danh sách rỗng / không có kết quả',
    pre: 'Dropdown Tên đường đang mở',
    steps: '1. Nhập ZZZZNOTEXIST vào ô search\n2. Quan sát danh sách kết quả',
    expected: '1. Danh sách rỗng HOẶC hiển thị thông báo "Không tìm thấy kết quả"\n2. Không chọn được đường nào',
    priority: 'Medium', data: 'Keyword: ZZZZNOTEXIST',
  },
  {
    id: 'GIGA_B1_TC_022', module: 'Bước 1 — Số nhà', risk: 'Medium',
    title: 'Nhập số nhà hợp lệ (chữ + số + dấu phân cách) → valid',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập 12A, ngõ 5/Hẻm 3 vào field Số nhà\n2. Click ra ngoài',
    expected: '1. Field nhận giá trị\n2. Không có lỗi validation',
    priority: 'Medium', data: '12A, ngõ 5/Hẻm 3',
  },
  {
    id: 'GIGA_B1_TC_023', module: 'Bước 1 — Số nhà', risk: 'Medium',
    title: 'Để trống Số nhà → submit → lỗi bắt buộc',
    pre: 'Đang ở Bước 1, các field khác hợp lệ',
    steps: '1. Để trống Số nhà, điền đủ fields còn lại\n2. Click "Tiếp tục"',
    expected: '1. Submit không thực hiện\n2. Hiển thị lỗi bắt buộc tại field Số nhà',
    priority: 'High', data: 'Số nhà: (trống)',
  },
  {
    id: 'GIGA_B1_TC_024', module: 'Bước 1 — Số nhà', risk: 'Medium',
    title: 'Nhập đúng 30 ký tự → valid (BVA boundary max)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập chuỗi đúng 30 ký tự vào Số nhà\n2. Click ra ngoài',
    expected: '1. Field nhận đủ 30 ký tự\n2. Không có lỗi — hợp lệ',
    priority: 'Medium', data: '(chuỗi 30 ký tự bất kỳ)',
  },
  {
    id: 'GIGA_B1_TC_025', module: 'Bước 1 — Số nhà', risk: 'Medium',
    title: 'Nhập 31 ký tự → không nhận ký tự thứ 31 (BVA max+1)',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập chuỗi 31 ký tự vào Số nhà\n2. Kiểm tra độ dài giá trị trong field',
    expected: '1. Field chỉ nhận tối đa 30 ký tự (ký tự thứ 31 không được nhập) HOẶC hiển thị lỗi vượt max\n2. Giá trị field ≤ 30 ký tự',
    priority: 'Medium', data: '(chuỗi 31 ký tự)',
  },
  {
    id: 'GIGA_B1_TC_026', module: 'Bước 1 — Popup địa chỉ', risk: 'Medium',
    title: 'Click "Địa chỉ trước sáp nhập" → popup mở đúng cấu trúc 4 dropdown',
    pre: 'Đang ở Bước 1, đã chọn Tỉnh Hồ Chí Minh',
    steps: '1. Chọn Tỉnh Hồ Chí Minh\n2. Quan sát link "Địa chỉ trước sáp nhập"\n3. Click link',
    expected: '1. Link hiện ra bên dưới dropdown Tỉnh\n2. Popup "Địa chỉ hành chính cũ" mở ra\n3. Popup có 4 dropdown: Tỉnh/TP cũ, Quận/Huyện, Phường/Xã cũ, Tên đường cũ',
    priority: 'Medium', data: 'Tỉnh: Hồ Chí Minh',
  },
  {
    id: 'GIGA_B1_TC_027', module: 'Bước 1 — Popup địa chỉ', risk: 'Medium',
    title: 'Popup — chọn đủ 4 cấp → Xác nhận → form chính tự động điền địa chỉ mới',
    pre: 'Popup địa chỉ hành chính cũ đang mở',
    steps: '1. Chọn Tỉnh/TP cũ trong popup\n2. Chọn Quận/Huyện\n3. Chọn Phường/Xã cũ\n4. Chọn Tên đường cũ\n5. Click "Xác nhận"',
    expected: '1. Sau chọn Tỉnh: Quận/Huyện kích hoạt\n2. Sau chọn Quận: Phường/Xã kích hoạt\n3. Sau chọn Phường: Tên đường kích hoạt\n4. Nút "Xác nhận" sáng lên\n5. Popup đóng, form chính tự động điền Tỉnh/Phường/Đường theo địa chỉ mới',
    priority: 'High', data: 'Tỉnh cũ: Hồ Chí Minh | Quận: Quận Gò Vấp | Phường cũ: (bất kỳ) | Đường cũ: (bất kỳ)',
  },
  {
    id: 'GIGA_B1_TC_028', module: 'Bước 1 — Popup địa chỉ', risk: 'Medium',
    title: 'Mở popup → đóng không Xác nhận → form chính không thay đổi',
    pre: 'Popup mở, form chính đang có dữ liệu Tỉnh = Hồ Chí Minh, Phường = Phường An Hội Đông',
    steps: '1. Ghi nhận dữ liệu form chính\n2. Mở popup, chọn một số options\n3. Đóng popup (nhấn X hoặc Escape, không click Xác nhận)\n4. Kiểm tra form chính',
    expected: '1. Trạng thái ban đầu ghi nhận\n2. Popup mở\n3. Popup đóng\n4. Form chính: Tỉnh và Phường vẫn giữ nguyên — không bị thay đổi',
    priority: 'Medium', data: 'Form: Tỉnh = Hồ Chí Minh | Phường = Phường An Hội Đông',
  },
  {
    id: 'GIGA_B1_TC_029', module: 'Bước 1 — Submit', risk: 'Medium',
    title: 'Điền đầy đủ tất cả fields hợp lệ → click Tiếp tục → chuyển Bước 2',
    pre: 'Đang ở Bước 1',
    steps: '1. Nhập Họ tên: Nguyễn Văn An\n2. Nhập SĐT: 0912345678\n3. Chọn Tỉnh: Hồ Chí Minh\n4. Chọn Phường: Phường An Hội Đông\n5. Tìm và chọn Đường: Lê Đức Thọ\n6. Nhập Số nhà: 12\n7. Click "Tiếp tục"',
    expected: '1-6. Tất cả fields nhận giá trị, không có lỗi\n7. Redirect đến trang Bước 2 /checkout/{orderCode}/payment\n8. URL chứa mã đơn hàng hợp lệ',
    priority: 'Critical', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Tỉnh: Hồ Chí Minh | Phường: Phường An Hội Đông | Đường: Lê Đức Thọ | Số nhà: 12',
  },
  {
    id: 'GIGA_B1_TC_030', module: 'Bước 1 — Submit', risk: 'Medium',
    title: 'Để trống 1 field bắt buộc → submit → validation error, không redirect',
    pre: 'Đang ở Bước 1',
    steps: '1. Điền đủ Họ tên, Tỉnh, Phường, Đường, Số nhà\n2. Để trống SĐT\n3. Click "Tiếp tục"\n4. Quan sát trang',
    expected: '1. Fields khác có giá trị\n2. SĐT trống\n3. Submit không thực hiện\n4. Vẫn ở Bước 1, hiển thị lỗi validation tại field SĐT',
    priority: 'High', data: 'SĐT: (trống)',
  },
  {
    id: 'GIGA_B1_TC_031', module: 'Bước 1 — Navigation', risk: 'Medium',
    title: 'Back từ Bước 2 về Bước 1 → form Bước 1 còn đầy đủ dữ liệu',
    pre: 'Đã hoàn thành Bước 1, đang ở Bước 2',
    steps: '1. Ghi nhận dữ liệu đã nhập ở Bước 1\n2. Đang ở Bước 2, click nút Back trình duyệt\n3. Kiểm tra form Bước 1',
    expected: '1. Dữ liệu ban đầu ghi nhận\n2. Quay về trang Bước 1\n3. Tất cả fields vẫn còn dữ liệu khớp với dữ liệu đã nhập',
    priority: 'Medium', data: 'Họ tên: Nguyễn Văn An | SĐT: 0912345678 | Địa chỉ: 12, Lê Đức Thọ, Phường An Hội Đông, Hồ Chí Minh',
  },
  // ─── M5: Other PTTT ──────────────────────────────────────────────────
  {
    id: 'GIGA_M5_TC_001', module: 'M5 — Ví MoMo', risk: 'Medium',
    title: 'Chọn Ví MoMo → Tiếp tục → redirect đến gateway MoMo',
    pre: 'Đang ở Bước 2',
    steps: '1. Click chọn "Ví MoMo"\n2. Click "Tiếp tục"\n3. Quan sát trang gateway',
    expected: '1. Radio MoMo selected\n2. Redirect xảy ra\n3. Trang thanh toán MoMo hiển thị (QR code hoặc redirect app MoMo)',
    priority: 'High', data: 'PTTT: MOMO-Online',
  },
  {
    id: 'GIGA_M5_TC_002', module: 'M5 — VietQR', risk: 'Medium',
    title: 'Chọn VietQR → Tiếp tục → redirect đến gateway VietQR',
    pre: 'Đang ở Bước 2',
    steps: '1. Click chọn "VietQR"\n2. Click "Tiếp tục"\n3. Quan sát trang',
    expected: '1. Radio VietQR selected\n2. Redirect xảy ra\n3. Hiển thị mã QR Interbank để quét bằng app ngân hàng',
    priority: 'High', data: 'PTTT: VIETQR-Online',
  },
  {
    id: 'GIGA_M5_TC_003', module: 'M5 — CK Nhanh', risk: 'Medium',
    title: 'Chọn Chuyển khoản nhanh → Tiếp tục → redirect đến gateway CK nhanh',
    pre: 'Đang ở Bước 2, đã click "Xem thêm"',
    steps: '1. Click "Xem thêm"\n2. Chọn "Chuyển khoản nhanh"\n3. Click "Tiếp tục"\n4. Quan sát trang',
    expected: '1. 3 PTTT ẩn hiện ra\n2. Radio CK Nhanh selected\n3. Redirect xảy ra\n4. Hiển thị thông tin tài khoản ngân hàng FPT để chuyển khoản',
    priority: 'High', data: 'PTTT: BANK_TRANSFER-Online',
  },
  {
    id: 'GIGA_M5_TC_004', module: 'M5 — Zalopay', risk: 'Medium',
    title: 'Chọn Zalopay → Tiếp tục → redirect đến gateway Zalopay',
    pre: 'Đang ở Bước 2, đã click "Xem thêm"',
    steps: '1. Click "Xem thêm"\n2. Chọn "Zalopay"\n3. Click "Tiếp tục"\n4. Quan sát trang',
    expected: '1. 3 PTTT ẩn hiện ra\n2. Radio Zalopay selected\n3. Redirect xảy ra\n4. Trang thanh toán Zalopay hiển thị',
    priority: 'High', data: 'PTTT: ZALO_PAY-Online',
  },
  {
    id: 'GIGA_M5_TC_005', module: 'M5 — Thẻ quốc tế', risk: 'Medium',
    title: 'Chọn Thẻ quốc tế → Tiếp tục → redirect đến gateway thẻ quốc tế',
    pre: 'Đang ở Bước 2, đã click "Xem thêm"',
    steps: '1. Click "Xem thêm"\n2. Chọn "Thẻ quốc tế"\n3. Click "Tiếp tục"\n4. Quan sát trang',
    expected: '1. 3 PTTT ẩn hiện ra\n2. Radio Thẻ QT selected\n3. Redirect xảy ra\n4. Form nhập thẻ Visa/Mastercard hiển thị (số thẻ 16 số, CVV, ngày hết hạn)',
    priority: 'High', data: 'PTTT: INTERNATIONAL-Online',
  },
  {
    id: 'GIGA_M5_TC_006', module: 'M5 — /success Online', risk: 'Medium',
    title: 'Gateway Other PTTT — thanh toán thành công → callback /success "Đã thanh toán"',
    pre: 'Đã chọn 1 PTTT online (MoMo/VietQR/CKNhanh/Zalopay/Thẻ QT), đang ở trang gateway',
    steps: '1. Thực hiện thanh toán thành công trên gateway (dùng tài khoản test tương ứng)\n2. Quan sát redirect sau gateway confirm\n3. Kiểm tra trạng thái\n4. Kiểm tra thông tin đơn hàng',
    expected: '1. Gateway xử lý và gửi callback\n2. Redirect về /checkout/{orderCode}/success\n3. Trạng thái: "Đã thanh toán"\n4. Mã đơn hàng, thông tin lắp đặt, tổng tiền hiển thị đúng',
    priority: 'Critical', data: 'Dùng tài khoản/thẻ test của từng gateway tương ứng',
  },
];

const PRIORITY_COLOR = {
  Critical: 'FFDD0000',
  High:     'FFFF6600',
  Medium:   'FFFFC000',
  Low:      'FF00B050',
};
const RISK_COLOR = {
  High:   'FFFFC7CE',
  Medium: 'FFFFFFED',
  Low:    'FFC6EFCE',
};
const HDR_FILL  = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1565C0' } };
const HDR_FONT  = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };

async function main() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Claude AI';
  wb.created = new Date();

  // ── Sheet 1: All TCs ──────────────────────────────────────────────────
  const ws = wb.addWorksheet('Test Cases', { views: [{ state: 'frozen', ySplit: 1 }] });

  ws.columns = [
    { header: 'TC ID',          key: 'id',       width: 22 },
    { header: 'Module',         key: 'module',   width: 30 },
    { header: 'Risk Level',     key: 'risk',     width: 12 },
    { header: 'Test Title',     key: 'title',    width: 55 },
    { header: 'Pre-Condition',  key: 'pre',      width: 40 },
    { header: 'Test Steps',     key: 'steps',    width: 60 },
    { header: 'Expected Result',key: 'expected', width: 60 },
    { header: 'Priority',       key: 'priority', width: 12 },
    { header: 'Test Data',      key: 'data',     width: 55 },
  ];

  // Header row styling
  const hdr = ws.getRow(1);
  hdr.eachCell(cell => {
    cell.fill = HDR_FILL;
    cell.font = HDR_FONT;
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } } };
  });
  hdr.height = 28;

  // Data rows
  TC.forEach((tc, i) => {
    const row = ws.addRow(tc);
    row.height = 90;
    row.eachCell(cell => {
      cell.alignment = { vertical: 'top', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
        right: { style: 'thin', color: { argb: 'FFD0D0D0' } },
      };
    });
    // Stripe rows
    if (i % 2 === 1) {
      row.eachCell(cell => {
        if (!cell.fill || cell.fill.fgColor?.argb === 'FFFFFFFF' || !cell.fill.fgColor) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F8FF' } };
        }
      });
    }
    // Priority color
    const pCell = row.getCell('priority');
    const pColor = PRIORITY_COLOR[tc.priority];
    if (pColor) {
      pCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: pColor } };
      pCell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      pCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    }
    // Risk color
    const rCell = row.getCell('risk');
    const rColor = RISK_COLOR[tc.risk];
    if (rColor) {
      rCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rColor } };
      rCell.font = { bold: true, size: 10 };
      rCell.alignment = { vertical: 'middle', horizontal: 'center' };
    }
    // TC ID bold
    const idCell = row.getCell('id');
    idCell.font = { bold: true, size: 10 };
  });

  // ── Sheet 2: Summary ──────────────────────────────────────────────────
  const ws2 = wb.addWorksheet('Summary');
  ws2.columns = [
    { header: 'Module',    key: 'module',    width: 35 },
    { header: 'Số TC',     key: 'count',     width: 10 },
    { header: 'Risk',      key: 'risk',      width: 12 },
    { header: 'Critical',  key: 'critical',  width: 12 },
    { header: 'High',      key: 'high',      width: 10 },
    { header: 'Medium',    key: 'medium',    width: 10 },
  ];
  const s2hdr = ws2.getRow(1);
  s2hdr.eachCell(c => { c.fill = HDR_FILL; c.font = HDR_FONT; c.alignment = { vertical: 'middle', horizontal: 'center' }; });
  s2hdr.height = 26;

  const summary = [
    { module: 'M2 — Bước 2: Giá tiền + PTTT', count: 7,  risk: 'High',   critical: 3, high: 3, medium: 1 },
    { module: 'M3 — FoxPay Gateway',           count: 9,  risk: 'High',   critical: 3, high: 5, medium: 1 },
    { module: 'M4 — Bước 3: Hoàn tất',         count: 5,  risk: 'High',   critical: 5, high: 0, medium: 0 },
    { module: 'M1 — Bước 1: Form đăng ký',     count: 31, risk: 'Medium', critical: 2, high: 10, medium: 19 },
    { module: 'M5 — Other PTTT Gateways',      count: 6,  risk: 'Medium', critical: 2, high: 4, medium: 0 },
    { module: 'TỔNG CỘNG',                     count: 58, risk: '—',      critical: 15, high: 22, medium: 21 },
  ];
  summary.forEach((s, i) => {
    const row = ws2.addRow(s);
    row.height = 22;
    if (i === summary.length - 1) {
      row.eachCell(c => { c.font = { bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3F2FD' } }; });
    }
    row.eachCell(c => { c.alignment = { vertical: 'middle', horizontal: 'center' }; });
    row.getCell('module').alignment = { vertical: 'middle', horizontal: 'left' };
  });

  await wb.xlsx.writeFile(OUT);
  console.log('✅ Excel exported:', OUT);
  console.log('   Sheets: "Test Cases" (' + TC.length + ' rows) + "Summary"');
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
