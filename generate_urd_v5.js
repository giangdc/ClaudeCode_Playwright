const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun,
  PageBreak, ShadingType, convertInchesToTwip
} = require('docx');
const fs = require('fs');

const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const OUT = IMG + 'URD_FPT_DangKy_GoiGiga_v1.3.docx';

const loadImg = (name) => {
  const p = IMG + name;
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p);
};

const img = (name, w = 580, h = 340) => {
  const buf = loadImg(name);
  if (!buf) return text(`[Screenshot: ${name} - not found]`, { color: 'CC0000', italics: true });
  return new Paragraph({
    children: [new ImageRun({ data: buf, transformation: { width: w, height: h }, type: 'png' })],
    spacing: { after: 160 },
  });
};

const h1 = (t) => new Paragraph({
  text: t, heading: HeadingLevel.HEADING_1,
  spacing: { before: 480, after: 160 },
  pageBreakBefore: true,
});

const h2 = (t) => new Paragraph({
  text: t, heading: HeadingLevel.HEADING_2,
  spacing: { before: 320, after: 120 },
});

const h3 = (t) => new Paragraph({
  text: t, heading: HeadingLevel.HEADING_3,
  spacing: { before: 240, after: 80 },
});

const p = (t, opts = {}) => new Paragraph({
  children: [new TextRun({ text: t, ...opts })],
  spacing: { after: 120 },
});

const text = (t, opts = {}) => new Paragraph({
  children: [new TextRun({ text: t, ...opts })],
  spacing: { after: 80 },
});

const bold = (t) => p(t, { bold: true });

const bullet = (t, level = 0) => new Paragraph({
  text: t,
  bullet: { level },
  spacing: { after: 80 },
});

const note = (t) => new Paragraph({
  children: [new TextRun({ text: '📝 Ghi chú: ' + t, italics: true, color: '1565C0' })],
  spacing: { after: 120 },
  indent: { left: convertInchesToTwip(0.3) },
});

const warn = (t) => new Paragraph({
  children: [new TextRun({ text: '⚠ Lưu ý Staging: ' + t, italics: true, color: 'B36A00' })],
  spacing: { after: 120 },
  indent: { left: convertInchesToTwip(0.3) },
});

const sep = () => new Paragraph({ text: '', spacing: { after: 80 } });

const fieldTable = (rows) => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({
      tableHeader: true,
      children: ['Trường dữ liệu', 'Loại', 'Bắt buộc', 'Ràng buộc / Ghi chú'].map(t =>
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
          shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
          width: { size: 25, type: WidthType.PERCENTAGE },
        })
      ),
    }),
    ...rows.map(row => new TableRow({
      children: row.map(t =>
        new TableCell({
          children: [new Paragraph({ text: t })],
          width: { size: 25, type: WidthType.PERCENTAGE },
        })
      ),
    })),
  ],
});

const stepTable = (steps) => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({
      tableHeader: true,
      children: ['Bước', 'Hành động', 'Kết quả mong đợi'].map(t =>
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
          shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
        })
      ),
    }),
    ...steps.map(([stt, action, result]) => new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ text: stt })], width: { size: 8, type: WidthType.PERCENTAGE } }),
        new TableCell({ children: [new Paragraph({ text: action })], width: { size: 46, type: WidthType.PERCENTAGE } }),
        new TableCell({ children: [new Paragraph({ text: result })], width: { size: 46, type: WidthType.PERCENTAGE } }),
      ],
    })),
  ],
});

const ptttTable = () => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({
      tableHeader: true,
      children: ['#', 'Tên phương thức', 'Giá trị (value)', 'Hiển thị mặc định', 'Ghi chú'].map(t =>
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
          shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
        })
      ),
    }),
    ...[
      ['1', 'Thẻ ATM nội địa', 'DOMESTIC-Online', 'Có', 'FoxPay domestic/card'],
      ['2', 'Thanh toán khi triển khai', 'COD-COD', 'Có', 'Trả tiền mặt khi lắp đặt'],
      ['3', 'Ví MoMo', 'MOMO-Online', 'Có', 'Ẩn sau "Xem thêm" nếu quá 3'],
      ['4', 'VietQR', 'VIETQR-Online', 'Có', ''],
      ['5', 'Chuyển khoản nhanh', 'BANK_TRANSFER-Online', 'Không (Xem thêm)', ''],
      ['6', 'Zalopay', 'ZALO_PAY-Online', 'Không (Xem thêm)', ''],
      ['7', 'Thẻ quốc tế', 'INTERNATIONAL-Online', 'Không (Xem thêm)', ''],
    ].map(row => new TableRow({
      children: row.map((t, i) =>
        new TableCell({ children: [new Paragraph({ text: t })] })
      ),
    })),
  ],
});

async function main() {
  const doc = new Document({
    styles: {
      paragraphStyles: [
        {
          id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal',
          run: { bold: true, size: 28, color: '1565C0' },
          paragraph: { spacing: { before: 480, after: 160 } },
        },
        {
          id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal',
          run: { bold: true, size: 24, color: '0D47A1' },
          paragraph: { spacing: { before: 320, after: 120 } },
        },
        {
          id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal',
          run: { bold: true, size: 22, color: '1976D2' },
          paragraph: { spacing: { before: 240, after: 80 } },
        },
      ],
    },
    sections: [
      {
        children: [
          // ─── COVER ───────────────────────────────────────────────
          new Paragraph({
            children: [new TextRun({ text: 'TÀI LIỆU YÊU CẦU NGHIỆP VỤ (URD)', bold: true, size: 40, color: '0D47A1' })],
            alignment: AlignmentType.CENTER,
            spacing: { before: 1440, after: 320 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Module: Đăng Ký Gói Giga – FPT Telecom', bold: true, size: 32, color: '1565C0' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 160 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Phiên bản: 1.3', bold: true, size: 26 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Ngày: 20/05/2026', size: 24 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 800 },
          }),

          // ─── CHANGELOG ───────────────────────────────────────────
          h1('LỊCH SỬ THAY ĐỔI'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: ['Phiên bản', 'Ngày', 'Nội dung thay đổi', 'Tác giả'].map(t =>
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
                    shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
                  })
                ),
              }),
              ...[
                ['v1.0', '2026-05-18', 'Tạo tài liệu ban đầu – Bước 1 đăng ký thông tin', 'Claude AI'],
                ['v1.1', '2026-05-18', 'Bổ sung Q&A từ phân tích thực tế DOM', 'Claude AI'],
                ['v1.2', '2026-05-19', 'Bổ sung Popup địa chỉ hành chính cũ + Bước 2 thanh toán', 'Claude AI'],
                ['v1.3', '2026-05-20', 'Bổ sung 4 luồng nghiệp vụ thanh toán + Bước 3 hoàn tất', 'Claude AI'],
              ].map(row => new TableRow({
                children: row.map(t => new TableCell({ children: [new Paragraph({ text: t })] })),
              })),
            ],
          }),

          // ─── SECTION 1: TỔNG QUAN ────────────────────────────────
          h1('1. TỔNG QUAN MODULE'),
          h2('1.1 Mục đích'),
          p('Module cho phép khách hàng đăng ký dịch vụ Internet gói Giga của FPT Telecom thông qua kênh phân phối Tổng đài Wifi (tongdaiwifi). Quy trình gồm 3 bước: Đăng ký thông tin → Thanh toán → Hoàn tất đơn hàng.'),

          h2('1.2 Thông tin kỹ thuật'),
          fieldTable([
            ['URL Staging', 'Text', '—', 'staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi'],
            ['Kênh phân phối', 'Parameter', '—', 'salechannelcode=tongdaiwifi'],
            ['Framework', 'Text', '—', 'React + Radix UI'],
            ['Cổng thanh toán', 'Text', '—', 'FoxPay (portal-v2-staging.foxpay.vn)'],
            ['Gói dịch vụ', 'Text', '—', 'Gói Giga Internet + Truyền hình'],
          ]),

          h2('1.3 Luồng xử lý tổng quát'),
          bullet('Bước 1: Điền thông tin khách hàng + địa chỉ lắp đặt → Click "Tiếp tục"'),
          bullet('Bước 2: Chọn gói dịch vụ + phương thức thanh toán → Click "Tiếp tục"'),
          bullet('Bước 2b: (Nếu thanh toán online) → Chuyển đến cổng FoxPay → Nhập thông tin thẻ/ví'),
          bullet('Bước 3: Hiển thị kết quả (Thành công / Thất bại)'),

          // ─── SECTION 2: BƯỚC 1 ───────────────────────────────────
          h1('2. BƯỚC 1 – ĐĂNG KÝ THÔNG TIN'),
          h2('2.1 Thông tin cá nhân'),
          fieldTable([
            ['Họ và tên', 'TextInput', 'Có', 'Tên đầy đủ, name="full_name"'],
            ['Số điện thoại', 'TextInput', 'Có', 'Số điện thoại Việt Nam, name="phone"'],
          ]),
          sep(),
          img('v4_16_ready_submit.png', 580, 380),

          h2('2.2 Địa chỉ lắp đặt – Dropdowns dạng cascade'),
          p('Hệ thống sử dụng 3 dropdown cascading theo thứ tự: Tỉnh/Thành phố → Phường/Xã → Tên đường. Khi chọn Tỉnh, Phường được reset. Khi chọn Phường, Đường được reset.'),
          fieldTable([
            ['Tỉnh/Thành phố', 'Dropdown (Radix)', 'Có', 'aria-label="Chọn tỉnh thành phố". 63 tỉnh thành'],
            ['Phường/Xã', 'Dropdown (Radix)', 'Có', 'aria-label="Chọn phường/xã". Kích hoạt sau khi chọn tỉnh'],
            ['Tên đường', 'Dropdown + Search', 'Có', 'aria-label="Chọn tên đường". Input tìm kiếm bên trong'],
            ['Số nhà', 'TextInput', 'Có', 'name="detailAddress". Nhập số nhà, ngõ, hẻm'],
          ]),

          h2('2.3 Validation Bước 1'),
          bullet('Tất cả trường bắt buộc phải điền trước khi submit'),
          bullet('Nút submit: button[type="submit"] đầu tiên trong form'),
          bullet('Khi submit hợp lệ: chuyển đến /checkout/{orderCode}/payment'),
          bullet('Khi submit thiếu thông tin: hiển thị lỗi inline tại từng trường'),

          h2('2.4 Popup Địa Chỉ Hành Chính Cũ'),
          p('Xuất hiện khi chọn tỉnh/thành phố có địa chỉ sau sáp nhập hành chính. Trigger: link "Địa chỉ trước sáp nhập" bên dưới dropdown Tỉnh/Thành phố.'),
          img('v4_02_popup_full.png', 580, 360),
          h3('Cấu trúc popup'),
          fieldTable([
            ['Tỉnh/Thành phố (cũ)', 'Dropdown (Radix)', 'Có', 'aria-label="Chọn tỉnh thành phố" (trong dialog)'],
            ['Quận/Huyện (cũ)', 'Dropdown (Radix)', 'Có', 'Kích hoạt sau khi chọn tỉnh cũ'],
            ['Phường/Xã (cũ)', 'Dropdown (Radix)', 'Có', 'Kích hoạt sau khi chọn quận cũ'],
            ['Tên đường (cũ)', 'Dropdown + Search', 'Có', 'Tìm kiếm đường cũ'],
          ]),
          h3('Hành vi sau confirm'),
          bullet('Click "Xác nhận" trong popup → Đóng popup'),
          bullet('Địa chỉ hành chính mới tự động điền vào form chính'),
          bullet('Dropdown Tỉnh/Thành phố, Phường/Xã, Đường được cập nhật theo địa chỉ mới'),
          img('v4_11_after_confirm.png', 580, 350),

          // ─── SECTION 3: BƯỚC 2 ───────────────────────────────────
          h1('3. BƯỚC 2 – CHỌN THANH TOÁN'),
          p('URL: staging.fpt.vn/checkout/{orderCode}/payment'),
          img('v4_17_post_submit.png', 580, 380),

          h2('3.1 Gói Dịch Vụ'),
          bullet('Gói Giga Internet: hiển thị tên gói, mô tả tốc độ, giá tháng'),
          bullet('Thiết bị đi kèm Net: 0 đồng (miễn phí)'),
          bullet('Phí lắp đặt: 299,000đ (áp dụng khi đăng ký lần đầu)'),
          bullet('Tổng thanh toán (đã bao gồm VAT): 299,000đ'),

          h2('3.2 Phương Thức Thanh Toán (PTTT)'),
          p('Danh sách PTTT hiển thị dưới dạng radio buttons. Mặc định hiển thị 4 phương thức. Các phương thức ẩn xuất hiện khi click "Xem thêm".'),
          ptttTable(),
          sep(),
          note('Trong môi trường staging, tất cả PTTT đều redirect đến cùng một trang FoxPay domestic/card. Production sẽ dẫn đến gateway tương ứng mỗi PTTT.'),

          h2('3.3 Nút Hành Động'),
          bullet('Button "Tiếp tục" (type=submit): submit form Bước 2, chuyển đến cổng thanh toán'),
          bullet('Button "Xem thêm": hiện thêm PTTT ẩn (BANK_TRANSFER, ZALO_PAY, INTERNATIONAL)'),
          bullet('Link quay lại: trở về Bước 1'),
          img('v4_18_final.png', 580, 380),

          // ─── SECTION 4: FOXPAY ───────────────────────────────────
          h1('4. CỔNG THANH TOÁN FOXPAY'),

          h2('4.1 Thông Tin Chung'),
          fieldTable([
            ['URL Staging', 'Text', '—', 'portal-v2-staging.foxpay.vn/payment/domestic/card'],
            ['Thời gian hiệu lực', 'Timer', '—', '15 phút kể từ khi mở cổng thanh toán'],
            ['Nút đóng', 'Button (X)', '—', 'Mở popup xác nhận hủy giao dịch'],
            ['Header', 'Text', '—', '"Thanh toán qua thẻ nội địa"'],
          ]),

          h2('4.2 Trang Nhập Thẻ Nội Địa'),
          img('c3_fp_open.png', 580, 380),
          p('Trang FoxPay cho phép nhập thông tin thẻ ATM nội địa để xử lý thanh toán qua cổng Napas.'),
          fieldTable([
            ['Số thẻ', 'TextInput (masked)', 'Có', 'id="card-number", name="". Định dạng 9704 ●●●● ●●●● 0018. Auto-detect ngân hàng (vd: SaigonBank)'],
            ['Tên in trên thẻ', 'TextInput', 'Có', 'id="card-name", name="cardName". Chữ in hoa'],
            ['Ngày hiệu lực thẻ', 'TextInput', 'Có', 'id="issue-date", name="cardIssueDate". Định dạng MM/YY'],
            ['Ngày hết hạn thẻ', 'TextInput', 'Có', 'id="expiration-date", name="cardExpireDate". Định dạng MM/YY'],
            ['Số điện thoại', 'TextInput', 'Có', 'id="phone-number", name="phoneNumber". SĐT đăng ký thẻ'],
          ]),
          sep(),
          img('c3_fp_filled.png', 580, 380),
          h3('Sidebar Chi tiết thanh toán'),
          bullet('Hiển thị tổng số tiền cần thanh toán: 299,000 VNĐ'),
          bullet('Đếm ngược thời gian giao dịch còn lại'),
          bullet('Button chính: "Thanh toán 299.000 VNĐ" (type=submit)'),

          h2('4.3 Popup Xác Nhận Hủy Giao Dịch'),
          img('c2_after_x.png', 580, 380),
          p('Trigger: Click nút X (close button) trên trang FoxPay.'),
          fieldTable([
            ['Nội dung', 'Text', '—', '"Bạn có chắc chắn muốn hủy giao dịch?"'],
            ['Nút "Có"', 'Button', '—', 'Xác nhận hủy → Redirect đến /failed'],
            ['Nút "Không"', 'Button', '—', 'Đóng popup, tiếp tục giao dịch'],
          ]),

          h2('4.4 Trang OTP (Sau khi submit thẻ hợp lệ)'),
          p('Sau khi nhập đầy đủ thông tin thẻ và click "Thanh toán", hệ thống gửi OTP qua SMS đến số điện thoại đăng ký thẻ.'),
          bullet('Trang OTP hiển thị trường nhập mã OTP'),
          bullet('OTP có hiệu lực trong thời gian giới hạn (thường 5 phút)'),
          bullet('Nhập OTP → Click "Xác nhận" → Hệ thống xử lý → Redirect Bước 3'),
          note('Trang OTP chưa capture được trong môi trường staging do test card cần ngày hết hạn hợp lệ.'),

          // ─── SECTION 5: BƯỚC 3 ───────────────────────────────────
          h1('5. BƯỚC 3 – HOÀN TẤT ĐƠN HÀNG'),
          p('Bước 3 hiển thị kết quả giao dịch. URL pattern: staging.fpt.vn/checkout/{orderCode}/failed hoặc /success.'),

          h2('5.1 Trạng Thái Thanh Toán Thất Bại (/failed)'),
          img('c2_after_co.png', 580, 400),
          fieldTable([
            ['URL', 'Text', '—', '/checkout/{orderCode}/failed'],
            ['Tiêu đề', 'Text', '—', '"Thanh toán thất bại"'],
            ['Thông báo lỗi', 'Text', '—', '"Đăng ký không thành công! Giao dịch của bạn đã hết thời gian hiệu lực và chưa hoàn tất..."'],
            ['Hotline hỗ trợ', 'Text', '—', '1900 6600'],
            ['Mã đơn hàng', 'Text', '—', 'Mã đơn hàng dạng 0000XXXXXXXX'],
            ['Nút "Xác nhận"', 'Button', '—', 'Xác nhận đã đọc thông báo'],
            ['Nút "Theo dõi ĐH"', 'Button', '—', 'Theo dõi trạng thái đơn hàng'],
          ]),
          h3('Thông tin hiển thị trên trang /failed'),
          bullet('Thông tin lắp đặt: Họ tên, Số điện thoại, Địa chỉ'),
          bullet('Thông tin thanh toán: Thiết bị đi kèm Net (0đ), Phí lắp đặt (299,000đ), Tổng (299,000đ)'),
          bullet('Ghi chú: "Phí lắp đặt áp dụng khi khách hàng đăng ký lắp đặt dịch vụ Internet lần đầu tiên"'),

          h2('5.2 Trạng Thái Thanh Toán Thành Công (/success)'),
          p('URL: staging.fpt.vn/checkout/{orderCode}/success'),
          bullet('Hiển thị thông báo đăng ký thành công'),
          bullet('Mã đơn hàng và thông tin xác nhận'),
          bullet('Thông tin lắp đặt và thanh toán tương tự trang /failed'),
          bullet('Nút "Theo dõi ĐH" để xem trạng thái đơn hàng'),
          note('Trạng thái /success chưa capture trong staging do giới hạn dữ liệu test.'),

          // ─── SECTION 6: 4 CASES ──────────────────────────────────
          h1('6. LUỒNG NGHIỆP VỤ – 4 TEST CASES'),

          // Case 1
          h2('6.1 Case 1: Thanh Toán Khi Triển Khai (COD)'),
          p('Khách hàng chọn phương thức "Thanh toán khi triển khai" (trả tiền mặt khi kỹ thuật viên đến lắp đặt). Không cần nhập thông tin thẻ/ví.'),
          img('c4_COD_selected.png', 580, 300),
          stepTable([
            ['1', 'Điền đầy đủ thông tin Bước 1 (họ tên, SĐT, địa chỉ)', 'Form hợp lệ, nút "Tiếp tục" được kích hoạt'],
            ['2', 'Click "Tiếp tục" ở Bước 1', 'Chuyển đến Bước 2 (/checkout/{orderCode}/payment)'],
            ['3', 'Chọn PTTT "Thanh toán khi triển khai" (COD-COD)', 'Radio được chọn, highlight option'],
            ['4', 'Click "Tiếp tục" ở Bước 2', '(Production) Chuyển trực tiếp đến Bước 3 thành công không qua cổng thanh toán'],
            ['5', 'Bước 3: Hoàn tất đơn hàng', 'Hiển thị xác nhận đăng ký, mã đơn hàng, thông tin lắp đặt'],
          ]),
          warn('Staging: COD redirect đến FoxPay (tương tự Thẻ ATM). Production: redirect trực tiếp đến /success.'),

          sep(),

          // Case 2
          h2('6.2 Case 2: Thẻ ATM – Hủy Giao Dịch'),
          p('Khách hàng chọn Thẻ ATM, vào FoxPay nhưng click X hủy, xác nhận hủy qua popup. Kết quả: đơn hàng ở trạng thái thất bại.'),
          img('c2_fp_open.png', 580, 340),
          stepTable([
            ['1', 'Bước 1: Điền thông tin, click "Tiếp tục"', 'Chuyển đến Bước 2'],
            ['2', 'Bước 2: Chọn "Thẻ ATM nội địa" (DOMESTIC-Online)', 'Radio được chọn'],
            ['3', 'Click "Tiếp tục"', 'Chuyển đến FoxPay (portal-v2-staging.foxpay.vn/payment/domestic/card)'],
            ['4', 'FoxPay mở – hiển thị form nhập thẻ', 'Timer 15 phút bắt đầu đếm ngược'],
            ['5', 'Click nút X (close-btn) trên FoxPay', 'Popup xác nhận hiện ra: "Bạn có chắc chắn muốn hủy giao dịch? / Có / Không"'],
            ['6', 'Click "Có" trên popup xác nhận', 'Redirect về staging.fpt.vn/checkout/{orderCode}/failed'],
            ['7', 'Bước 3: Thanh toán thất bại', 'Hiển thị: "Đăng ký không thành công! Giao dịch của bạn đã hết thời gian hiệu lực..."'],
          ]),
          img('c2_after_x.png', 580, 320),
          img('c2_after_co.png', 580, 400),

          sep(),

          // Case 3
          h2('6.3 Case 3: Thẻ ATM – Thanh Toán Thành Công'),
          p('Khách hàng nhập đầy đủ thông tin thẻ ATM, xác nhận OTP, hoàn tất thanh toán thành công.'),
          img('c3_fp_filled.png', 580, 360),
          stepTable([
            ['1', 'Bước 1: Điền thông tin, click "Tiếp tục"', 'Chuyển đến Bước 2'],
            ['2', 'Bước 2: Chọn "Thẻ ATM nội địa", click "Tiếp tục"', 'FoxPay mở'],
            ['3', 'Nhập Số thẻ: 9704 0000 0000 0018', 'Auto-detect ngân hàng: SaigonBank'],
            ['4', 'Nhập Tên in trên thẻ: NGUYEN VAN A', 'Điền chữ in hoa'],
            ['5', 'Nhập Ngày hiệu lực thẻ (MM/YY)', 'Ngày cấp thẻ'],
            ['6', 'Nhập Ngày hết hạn thẻ: 03/07 (MM/YY)', 'Ngày hết hạn thẻ'],
            ['7', 'Nhập Số điện thoại đăng ký thẻ', 'SĐT nhận OTP'],
            ['8', 'Click "Thanh toán 299.000 VNĐ"', 'FoxPay gọi API xác thực thẻ → Gửi OTP qua SMS'],
            ['9', 'Trang OTP hiển thị – nhập mã OTP nhận được', 'Nhập OTP trong thời gian hiệu lực'],
            ['10', 'Click "Xác nhận OTP"', 'FoxPay xử lý → Redirect đến /success'],
            ['11', 'Bước 3: Thanh toán thành công', 'Hiển thị xác nhận, mã đơn hàng, thông tin lắp đặt'],
          ]),
          note('Dữ liệu test card: Số thẻ 9704 0000 0000 0018 / NGUYEN VAN A / Ngày hết hạn theo card cụ thể / OTP test: otp'),

          sep(),

          // Case 4
          h2('6.4 Case 4: Các PTTT Khác (MoMo, VietQR, Chuyển khoản, Zalopay, Thẻ quốc tế)'),
          p('Tất cả PTTT ngoài COD đều trải qua cổng thanh toán tương ứng. Trong staging, tất cả redirect đến FoxPay domestic/card. Production routing sẽ khác nhau theo từng PTTT.'),
          img('c4_01_all_methods.png', 580, 360),
          h3('6.4.1 Ví MoMo (MOMO-Online)'),
          img('c4_MoMo_selected.png', 580, 300),
          bullet('Production: Redirect đến ứng dụng MoMo hoặc trang quét mã QR MoMo'),
          bullet('Khách hàng xác nhận thanh toán trong ứng dụng MoMo'),
          bullet('Kết quả được callback về FPT → Bước 3'),

          h3('6.4.2 VietQR (VIETQR-Online)'),
          img('c4_VietQR_selected.png', 580, 300),
          bullet('Production: Hiển thị mã QR Interbank của tài khoản FPT'),
          bullet('Khách hàng quét QR bằng ứng dụng ngân hàng bất kỳ'),
          bullet('Nhập đúng số tiền → Chuyển khoản → Kết quả callback'),

          h3('6.4.3 Chuyển khoản nhanh (BANK_TRANSFER-Online)'),
          img('c4_CKNhanh_selected.png', 580, 300),
          bullet('Production: Hiển thị thông tin tài khoản ngân hàng FPT'),
          bullet('Khách hàng chuyển khoản qua ứng dụng ngân hàng'),
          bullet('Nội dung chuyển khoản bao gồm mã đơn hàng'),

          h3('6.4.4 Zalopay (ZALO_PAY-Online)'),
          img('c4_ZaloPay_selected.png', 580, 300),
          bullet('Production: Redirect đến ứng dụng Zalopay hoặc trang QR Zalopay'),
          bullet('Khách hàng xác nhận trong app Zalopay'),

          h3('6.4.5 Thẻ quốc tế (INTERNATIONAL-Online)'),
          img('c4_TheQuocTe_selected.png', 580, 300),
          bullet('Production: Form nhập thẻ Visa/Mastercard (16 số, CVV, ngày hết hạn)'),
          bullet('Xử lý qua cổng thanh toán quốc tế 3D Secure'),
          bullet('OTP xác nhận (3DS) từ ngân hàng phát hành thẻ'),

          warn('Staging: Tất cả 5 PTTT này đều redirect đến portal-v2-staging.foxpay.vn/payment/domestic/card với form nhập thẻ ATM nội địa. Giao diện gateway thực tế cần verify trên production.'),

          // ─── SECTION 7: PHỤ LỤC ─────────────────────────────────
          h1('7. PHỤ LỤC'),

          h2('7.1 Danh Sách Màn Hình / Screenshots'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: ['File', 'Mô tả'].map(t =>
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
                    shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
                  })
                ),
              }),
              ...[
                ['v4_16_ready_submit.png', 'Form Bước 1 đã điền đầy đủ, sẵn sàng submit'],
                ['v4_02_popup_full.png', 'Popup địa chỉ hành chính cũ (full page)'],
                ['v4_11_after_confirm.png', 'Form Bước 1 sau khi xác nhận địa chỉ cũ'],
                ['v4_17_post_submit.png', 'Bước 2: trang chọn PTTT'],
                ['v4_18_final.png', 'Bước 2: form hoàn chỉnh'],
                ['c4_01_all_methods.png', 'Bước 2: tất cả PTTT (sau Xem thêm)'],
                ['c2_fp_open.png', 'FoxPay: trang nhập thẻ nội địa (trống)'],
                ['c3_fp_open.png', 'FoxPay: trang nhập thẻ nội địa (Case 3)'],
                ['c3_fp_filled.png', 'FoxPay: form đã điền thông tin thẻ'],
                ['c2_after_x.png', 'FoxPay: popup xác nhận hủy giao dịch'],
                ['c2_after_co.png', 'Bước 3: Thanh toán thất bại (/failed)'],
              ].map(([file, desc]) => new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ text: file })], width: { size: 35, type: WidthType.PERCENTAGE } }),
                  new TableCell({ children: [new Paragraph({ text: desc })], width: { size: 65, type: WidthType.PERCENTAGE } }),
                ],
              })),
            ],
          }),

          h2('7.2 Ghi Chú Môi Trường Staging'),
          bullet('Tất cả phương thức thanh toán (kể cả COD) đều redirect đến FoxPay domestic/card trong staging.'),
          bullet('FoxPay staging validate ngày hết hạn thẻ. Test card 9704 0000 0000 0018 với expiry 03/07 (March 2007) bị từ chối do đã hết hạn.'),
          bullet('Luồng OTP (Case 3) và trang /success chưa capture được trong môi trường staging.'),
          bullet('Thời gian mỗi session FoxPay: 15 phút. Hết hạn sẽ tự động redirect về /failed.'),
          bullet('Stepper hiển thị trên Bước 3: "Thông tin đăng ký > Thanh toán > Hoàn tất đơn hàng"'),

          h2('7.3 Locators Chính'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                tableHeader: true,
                children: ['Element', 'Locator', 'Notes'].map(t =>
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: t, bold: true })] })],
                    shading: { type: ShadingType.SOLID, color: '1565C0', fill: '1565C0' },
                  })
                ),
              }),
              ...[
                ['Submit Bước 1', 'button[type="submit"]:first', ''],
                ['Submit Bước 2', 'button[type="submit"]:first', 'Text: "Tiếp tục"'],
                ['Dropdown Tỉnh', 'button[aria-label="Chọn tỉnh thành phố"]', ''],
                ['Dropdown Phường', 'button[aria-label="Chọn phường/xã"]', ''],
                ['Dropdown Đường', 'button[aria-label="Chọn tên đường"]', ''],
                ['Search trong dropdown', 'input[placeholder="Nhập thông tin"]', ''],
                ['Scroll area items', '[data-radix-scroll-area-viewport]', 'Dùng .last() để lấy dropdown mới nhất'],
                ['PTTT radio', 'input[value="{pttt-value}"]', 'DOMESTIC-Online, COD-COD, ...'],
                ['Xem thêm PTTT', 'button:has-text("Xem thêm")', ''],
                ['FoxPay Số thẻ', '#card-number', 'Auto-detect bank'],
                ['FoxPay Tên thẻ', '#card-name', 'name=cardName'],
                ['FoxPay Ngày hiệu lực', '#issue-date', 'name=cardIssueDate, MM/YY'],
                ['FoxPay Ngày hết hạn', '#expiration-date', 'name=cardExpireDate, MM/YY'],
                ['FoxPay SĐT', '#phone-number', 'name=phoneNumber'],
                ['FoxPay Submit', 'button[type="submit"]', 'Text: "Thanh toán [amount] VNĐ"'],
                ['FoxPay Close', '.close-btn (hoặc button X)', 'Mở popup confirm hủy'],
                ['Popup Có', 'button:text("Có")', 'Xác nhận hủy giao dịch'],
              ].map(([el, loc, note]) => new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ text: el })], width: { size: 25, type: WidthType.PERCENTAGE } }),
                  new TableCell({ children: [new Paragraph({ text: loc })], width: { size: 45, type: WidthType.PERCENTAGE } }),
                  new TableCell({ children: [new Paragraph({ text: note })], width: { size: 30, type: WidthType.PERCENTAGE } }),
                ],
              })),
            ],
          }),
        ],
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buf);
  console.log('✅ URD v1.3 generated:', OUT, '(' + Math.round(buf.length / 1024) + ' KB)');
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
