const { chromium } = require('playwright');
const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const URL_B1 = 'https://staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi';

const shot = async (p, n) => { try { await p.screenshot({ path: IMG + n }); console.log('📸', n); } catch(e){} };
const full = async (p, n) => { try { await p.screenshot({ path: IMG + n, fullPage: true }); console.log('📸[F]', n); } catch(e){} };
const dump = (l, d) => { console.log('\n══', l, '══\n', typeof d === 'string' ? d : JSON.stringify(d, null, 2)); };

async function gotoPayment(browser) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  for (let i = 1; i <= 3; i++) {
    try { await page.goto(URL_B1, { waitUntil: 'domcontentloaded', timeout: 25000 }); await page.waitForTimeout(3000); break; }
    catch(e) { if (i<3) await page.waitForTimeout(2000); }
  }
  try { await page.locator('button').filter({ hasText: /^Đồng ý$/ }).click({ timeout: 3000 }); await page.waitForTimeout(400); } catch(e){}
  await page.locator('input[name="full_name"]').fill('Nguyễn Thị Lan');
  await page.locator('input[name="phone"]').fill('0912345678');
  await page.locator('button[aria-label="Chọn tỉnh thành phố"]').first().click();
  await page.waitForTimeout(1200);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Hồ Chí Minh').first().click({ force: true });
  await page.waitForTimeout(1500);
  await page.locator('button[aria-label="Chọn phường/xã"]').first().click({ timeout: 3000 });
  await page.waitForTimeout(1200);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Phường An Hội Đông').first().click({ force: true });
  await page.waitForTimeout(1200);
  await page.locator('button[aria-label="Chọn tên đường"]').first().click({ timeout: 3000 });
  await page.waitForTimeout(1200);
  await page.locator('input[placeholder="Nhập thông tin"]').first().fill('Lê Đức Thọ', { timeout: 5000 });
  await page.waitForTimeout(800);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Lê Đức Thọ').first().click({ force: true });
  await page.waitForTimeout(1000);
  await page.locator('input[name="detailAddress"]').fill('12');
  try { await page.keyboard.press('Escape'); await page.waitForTimeout(300); } catch(e){}
  try { await page.keyboard.press('Escape'); await page.waitForTimeout(300); } catch(e){}
  // Submit B1
  const navP = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(()=>null);
  await page.evaluate(() => document.querySelector('button[type="submit"]')?.click());
  await navP;
  await page.waitForTimeout(3000);
  console.log('B1 → URL:', page.url());
  if (page.url().includes('/payment')) {
    try { await page.locator('button').filter({ hasText: /^Đồng ý$/ }).click({ timeout: 3000 }); await page.waitForTimeout(400); } catch(e){}
  }
  return page;
}

async function gotoFoxPay(page, pttt = 'DOMESTIC-Online') {
  if (!page.url().includes('/payment')) throw new Error('Not on payment page: ' + page.url());
  await page.locator(`input[value="${pttt}"]`).click({ force: true }).catch(()=>{});
  await page.waitForTimeout(400);
  await shot(page, `fp_${pttt}_b2.png`);

  const navP = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(()=>null);
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button[type="submit"]')];
    const btn = btns.find(b => b.textContent?.trim() === 'Tiếp tục') || btns[0];
    if (btn) btn.click();
  });
  await navP;
  await page.waitForTimeout(3000);
  console.log('FoxPay URL:', page.url());
  return page;
}

// ─── CASE 1: COD → FoxPay → Capture B3 via COD ─────────────────
async function case1_cod(browser) {
  console.log('\n╔═══ CASE 1: COD → Bước 3 ═══╗');
  const page = await gotoPayment(browser);
  await gotoFoxPay(page, 'COD-COD');

  await shot(page, 'c1_foxpay_cod.png');
  await full(page, 'c1_foxpay_cod_full.png');

  const data = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, type: e.type, placeholder: e.placeholder })),
    buttons: [...document.querySelectorAll('button, input[type="submit"]')].map(b => b.textContent?.trim() || b.value).filter(Boolean),
  }));
  dump('C1 COD FOXPAY URL', data.url);
  dump('C1 COD FOXPAY TITLE', data.title);
  dump('C1 COD FOXPAY BODY', data.body);
  dump('C1 COD FOXPAY INPUTS', data.inputs);
  dump('C1 COD FOXPAY BUTTONS', data.buttons);

  // For COD: check if there's a "Tiếp tục" or "Xác nhận" button to proceed without card
  const codProceed = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button, input[type="submit"]')];
    const btn = btns.find(b => {
      const t = (b.textContent || b.value || '').trim().toLowerCase();
      return t === 'tiếp tục' || t.includes('xác nhận') || t.includes('cod');
    });
    if (btn) { btn.click(); return btn.textContent?.trim() || btn.value; }
    return null;
  });
  console.log('C1 COD proceed clicked:', codProceed);
  if (codProceed) {
    await page.waitForTimeout(5000);
    await shot(page, 'c1_b3_result.png');
    await full(page, 'c1_b3_result_full.png');
    const b3Data = await page.evaluate(() => ({ url: location.href, body: document.body.innerText.substring(0, 4000), headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean) }));
    dump('C1 B3 URL', b3Data.url);
    dump('C1 B3 HEADINGS', b3Data.headings);
    dump('C1 B3 BODY', b3Data.body);
  }
  await page.close().catch(()=>{});
}

// ─── CASE 2: ATM → FoxPay → X → Có → Result ───────────────────
async function case2_cancel(browser) {
  console.log('\n╔═══ CASE 2: ATM → FoxPay → X → Có ═══╗');
  const page = await gotoPayment(browser);
  await gotoFoxPay(page, 'DOMESTIC-Online');

  await shot(page, 'c2_foxpay_atm_open.png');
  await full(page, 'c2_foxpay_atm_open_full.png');

  // Capture FoxPay ATM form details
  const fpData = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 2000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({
      id: e.id, name: e.name, type: e.type, placeholder: e.placeholder, maxlength: e.maxLength,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim() || e.closest('.form-group, .field, [class*="field"]')?.querySelector('label,h3,h4')?.innerText?.trim()
    })),
    timer: document.body.innerText.match(/hết hạn trong.*?(\d+\s*:\s*\d+)/)?.[1],
  }));
  dump('C2 FOXPAY ATM DATA', fpData);

  // Click X (close button)
  const closeBtn = page.locator('.close-btn, [class*="close"], button[class*="close"]').first();
  const closeBtnCount = await closeBtn.count();
  console.log('Close button count:', closeBtnCount);

  if (closeBtnCount > 0) {
    await closeBtn.click({ timeout: 3000 });
    await page.waitForTimeout(1500);
    console.log('✅ Clicked X');
    await shot(page, 'c2_after_x_click.png');

    const confirmDialog = await page.evaluate(() => ({
      body: document.body.innerText.substring(0, 1000),
      coBtn: !!([...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Có')),
      buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
    }));
    dump('C2 CONFIRM DIALOG', confirmDialog);

    // Click "Có"
    await page.locator('button').filter({ hasText: /^Có$/ }).click({ timeout: 3000 });
    console.log('✅ Clicked Có');
    await page.waitForTimeout(5000);

    await shot(page, 'c2_after_co.png');
    await full(page, 'c2_after_co_full.png');

    const afterCo = await page.evaluate(() => ({
      url: location.href, body: document.body.innerText.substring(0, 3000),
      headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    }));
    dump('C2 AFTER CÓ URL', afterCo.url);
    dump('C2 AFTER CÓ HEADINGS', afterCo.headings);
    dump('C2 AFTER CÓ BODY', afterCo.body);

    // If redirected back to FPT, capture Bước 3 failure state
    if (afterCo.url.includes('fpt.vn') || afterCo.url.includes('staging')) {
      await page.waitForTimeout(3000);
      await shot(page, 'c2_b3_fail.png');
      await full(page, 'c2_b3_fail_full.png');
      const b3Fail = await page.evaluate(() => ({ url: location.href, body: document.body.innerText.substring(0, 4000), headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean) }));
      dump('C2 B3 FAIL URL', b3Fail.url);
      dump('C2 B3 FAIL HEADINGS', b3Fail.headings);
      dump('C2 B3 FAIL BODY', b3Fail.body);
    }
  } else {
    console.log('⚠ Close button not found — try finding by evaluate');
    const found = await page.evaluate(() => {
      const candidates = [...document.querySelectorAll('[class*="close"], [class*="Close"], button')];
      const info = candidates.map(e => ({ tag: e.tagName, text: e.textContent?.trim().substring(0, 30), className: (e.className?.toString() || '').substring(0, 80) })).filter(e => e.text || e.className.includes('close'));
      return info;
    });
    dump('C2 CLOSE CANDIDATES', found);
  }
  await page.close().catch(()=>{});
}

// ─── CASE 3: ATM → FoxPay → Fill Card → OTP → Success ─────────
async function case3_success(browser) {
  console.log('\n╔═══ CASE 3: ATM → FoxPay → Card → OTP → Success ═══╗');
  const page = await gotoPayment(browser);
  await gotoFoxPay(page, 'DOMESTIC-Online');

  await shot(page, 'c3_foxpay_open.png');
  await full(page, 'c3_foxpay_open_full.png');

  // Fill card fields individually using Playwright API
  // Số thẻ: 9704 0000 0000 0018
  await page.locator('#card-number').fill('9704000000000018', { timeout: 5000 });
  await page.waitForTimeout(300);

  // Tên in trên thẻ: NGUYEN VAN A
  await page.locator('#card-name').fill('NGUYEN VAN A', { timeout: 5000 });
  await page.waitForTimeout(300);

  // Ngày hiệu lực (issue date): để trống hoặc 03/07
  // Thử để trống trước
  // await page.locator('#issue-date').fill('', { timeout: 3000 }).catch(()=>{});

  // Ngày hết hạn (expiry): 03/07
  await page.locator('#expiration-date').fill('03/07', { timeout: 5000 });
  await page.waitForTimeout(300);

  // Số điện thoại
  await page.locator('#phone-number').fill('0912345678', { timeout: 5000 });
  await page.waitForTimeout(300);

  await shot(page, 'c3_foxpay_filled.png');
  await full(page, 'c3_foxpay_filled_full.png');

  // Inspect current state
  const filledState = await page.evaluate(() => ({
    body: document.body.innerText.substring(0, 2000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, value: e.value, placeholder: e.placeholder })),
  }));
  dump('C3 FOXPAY FILLED STATE', filledState);

  // Click "Thanh toán" button (type=submit in FoxPay)
  console.log('C3: Clicking Thanh toán on FoxPay...');
  const navP3 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(()=>null);
  await page.locator('button[type="submit"]').first().click({ timeout: 5000 });
  await navP3;
  await page.waitForTimeout(4000);

  await shot(page, 'c3_after_card_submit.png');
  await full(page, 'c3_after_card_submit_full.png');

  const step2 = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, type: e.type, placeholder: e.placeholder, label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim() })),
    buttons: [...document.querySelectorAll('button, input[type="submit"]')].map(b => b.textContent?.trim() || b.value).filter(Boolean),
  }));
  dump('C3 AFTER CARD SUBMIT URL', step2.url);
  dump('C3 AFTER CARD SUBMIT TITLE', step2.title);
  dump('C3 AFTER CARD SUBMIT HEADINGS', step2.headings);
  dump('C3 AFTER CARD SUBMIT BODY', step2.body);
  dump('C3 AFTER CARD SUBMIT INPUTS', step2.inputs);

  // OTP page
  if (step2.inputs.some(i => (i.placeholder || i.id || i.name || '').toLowerCase().includes('otp'))) {
    console.log('✅ C3: OTP page detected!');
    // Fill OTP
    const otpInput = page.locator('input[placeholder*="OTP"], input[id*="otp"], input[name*="otp"], input[placeholder*="mã"]').first();
    await otpInput.fill('otp', { timeout: 5000 });
    await page.waitForTimeout(300);
    await shot(page, 'c3_otp_page.png');
    await full(page, 'c3_otp_page_full.png');

    // Submit OTP
    const otpNavP = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(()=>null);
    await page.locator('button[type="submit"]').first().click({ timeout: 5000 });
    await otpNavP;
    await page.waitForTimeout(5000);

    await shot(page, 'c3_after_otp.png');
    await full(page, 'c3_after_otp_full.png');
  }

  const c3Final = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 5000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
  }));
  dump('C3 FINAL URL', c3Final.url);
  dump('C3 FINAL TITLE', c3Final.title);
  dump('C3 FINAL HEADINGS', c3Final.headings);
  dump('C3 FINAL BODY', c3Final.body);
  dump('C3 FINAL BUTTONS', c3Final.buttons);

  await page.close().catch(()=>{});
}

// ─── CASE 4: Capture all gateway types ─────────────────────────
async function case4_gateways(browser) {
  console.log('\n╔═══ CASE 4: Gateway screenshots ═══╗');

  // MoMo
  const p1 = await gotoPayment(browser);
  await gotoFoxPay(p1, 'MOMO-Online');
  await full(p1, 'c4_momo_foxpay.png');
  const momoData = await p1.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 2000),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, placeholder: e.placeholder })),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C4 MOMO URL', momoData.url);
  dump('C4 MOMO TITLE', momoData.title);
  dump('C4 MOMO HEADINGS', momoData.headings);
  dump('C4 MOMO BODY', momoData.body);
  dump('C4 MOMO INPUTS', momoData.inputs);
  await p1.close().catch(()=>{});

  // VietQR
  const p2 = await gotoPayment(browser);
  await gotoFoxPay(p2, 'VIETQR-Online');
  await full(p2, 'c4_vietqr_foxpay.png');
  const vqData = await p2.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 2000),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, placeholder: e.placeholder })),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C4 VIETQR URL', vqData.url);
  dump('C4 VIETQR TITLE', vqData.title);
  dump('C4 VIETQR HEADINGS', vqData.headings);
  dump('C4 VIETQR BODY', vqData.body);
  dump('C4 VIETQR INPUTS', vqData.inputs);
  await p2.close().catch(()=>{});

  // Chuyển khoản nhanh
  const p3 = await gotoPayment(browser);
  await gotoFoxPay(p3, 'BANK_TRANSFER-Online');
  await full(p3, 'c4_banktransfer_foxpay.png');
  const btData = await p3.evaluate(() => ({ url: location.href, title: document.title, body: document.body.innerText.substring(0, 2000), headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean) }));
  dump('C4 BANK_TRANSFER URL', btData.url);
  dump('C4 BANK_TRANSFER TITLE', btData.title);
  dump('C4 BANK_TRANSFER HEADINGS', btData.headings);
  dump('C4 BANK_TRANSFER BODY', btData.body);
  await p3.close().catch(()=>{});

  // Zalopay
  const p4 = await gotoPayment(browser);
  await gotoFoxPay(p4, 'ZALO_PAY-Online');
  await full(p4, 'c4_zalopay_foxpay.png');
  const zpData = await p4.evaluate(() => ({ url: location.href, title: document.title, body: document.body.innerText.substring(0, 2000), headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean) }));
  dump('C4 ZALOPAY URL', zpData.url);
  dump('C4 ZALOPAY TITLE', zpData.title);
  dump('C4 ZALOPAY HEADINGS', zpData.headings);
  dump('C4 ZALOPAY BODY', zpData.body);
  await p4.close().catch(()=>{});

  // Thẻ tín dụng
  const p5 = await gotoPayment(browser);
  await gotoFoxPay(p5, 'INTERNATIONAL-Online');
  await full(p5, 'c4_international_foxpay.png');
  const intData = await p5.evaluate(() => ({ url: location.href, title: document.title, body: document.body.innerText.substring(0, 2000), headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean), inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, placeholder: e.placeholder })) }));
  dump('C4 INTL URL', intData.url);
  dump('C4 INTL TITLE', intData.title);
  dump('C4 INTL HEADINGS', intData.headings);
  dump('C4 INTL BODY', intData.body);
  dump('C4 INTL INPUTS', intData.inputs);
  await p5.close().catch(()=>{});
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    await case1_cod(browser);
    await case2_cancel(browser);
    await case3_success(browser);
    await case4_gateways(browser);
  } finally {
    await browser.close();
    console.log('\n✅ All done!');
  }
})();
