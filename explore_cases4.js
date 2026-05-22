const { chromium } = require('playwright');
const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const URL_B1 = 'https://staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi';

const shot = async (p, n) => { try { await p.screenshot({ path: IMG + n }); console.log('📸', n); } catch(e){} };
const full = async (p, n) => { try { await p.screenshot({ path: IMG + n, fullPage: true }); console.log('📸[F]', n); } catch(e){} };
const dump = (l, d) => { console.log('\n══', l, '══\n', typeof d === 'string' ? d : JSON.stringify(d, null, 2)); };

async function gotoFoxPay(browser, pttt = 'DOMESTIC-Online') {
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
  try { await page.keyboard.press('Escape'); await page.waitForTimeout(200); } catch(e){}

  // Submit B1
  const nav1 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(()=>null);
  await page.evaluate(() => document.querySelector('button[type="submit"]')?.click());
  await nav1;
  await page.waitForTimeout(2000);
  if (!page.url().includes('/payment')) { console.log('⚠ Not on payment page:', page.url()); return page; }
  try { await page.locator('button').filter({ hasText: /^Đồng ý$/ }).click({ timeout: 2000 }); await page.waitForTimeout(300); } catch(e){}

  // Select PTTT & click Tiếp tục → FoxPay
  await page.locator(`input[value="${pttt}"]`).click({ force: true }).catch(()=>{});
  await page.waitForTimeout(300);

  // Expand Xem thêm if needed for hidden methods
  const hiddenMethods = ['BANK_TRANSFER-Online', 'ZALO_PAY-Online', 'INTERNATIONAL-Online'];
  if (hiddenMethods.includes(pttt)) {
    await page.locator('button').filter({ hasText: 'Xem thêm' }).click({ timeout: 2000 }).catch(()=>{});
    await page.waitForTimeout(500);
    await page.locator(`input[value="${pttt}"]`).click({ force: true }).catch(()=>{});
    await page.waitForTimeout(300);
  }

  const nav2 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(()=>null);
  await page.evaluate(() => document.querySelector('button[type="submit"]')?.click());
  await nav2;
  await page.waitForTimeout(3000);
  console.log(`[${pttt}] FoxPay URL:`, page.url());
  return page;
}

// ─── CASE 2: Close → Confirm dialog → Có ───────────────────────
async function case2_fix(browser) {
  console.log('\n╔═══ CASE 2: X → Confirm → Có ═══╗');
  const page = await gotoFoxPay(browser, 'DOMESTIC-Online');
  await shot(page, 'c2_fp_open.png');

  // Click close button
  await page.locator('.close-btn').first().click({ timeout: 5000 });
  await page.waitForTimeout(1500);
  await shot(page, 'c2_after_x.png');
  await full(page, 'c2_after_x_full.png');

  const dlg = await page.evaluate(() => ({
    body: document.body.innerText.substring(0, 1500),
    btnTexts: [...document.querySelectorAll('button')].map(b => `[${b.textContent?.trim()}]`).join(', '),
  }));
  dump('C2 CONFIRM DIALOG BODY', dlg.body);
  dump('C2 ALL BUTTONS', dlg.btnTexts);

  // Click Có by evaluate (bypass strict locator matching)
  const coResult = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')];
    const co = btns.find(b => b.textContent?.trim() === 'Có');
    if (co) { co.click(); return 'clicked Có'; }
    // Try by type=submit
    const submits = btns.filter(b => b.type === 'submit');
    console.log('Submit buttons:', submits.map(b => b.textContent?.trim()));
    return 'Có not found';
  });
  console.log('C2 Có click result:', coResult);
  await page.waitForTimeout(5000);

  await shot(page, 'c2_after_co.png');
  await full(page, 'c2_after_co_full.png');

  const afterCo = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C2 AFTER CÓ URL', afterCo.url);
  dump('C2 AFTER CÓ TITLE', afterCo.title);
  dump('C2 AFTER CÓ HEADINGS', afterCo.headings);
  dump('C2 AFTER CÓ BODY', afterCo.body);

  await page.close().catch(()=>{});
}

// ─── CASE 3: Fill card + OTP ────────────────────────────────────
async function case3_card(browser) {
  console.log('\n╔═══ CASE 3: ATM Card → OTP → Result ═══╗');
  const page = await gotoFoxPay(browser, 'DOMESTIC-Online');
  await shot(page, 'c3_fp_open.png');
  await full(page, 'c3_fp_open_full.png');

  // Fill all fields via evaluate to bypass visibility issues
  const fillField = async (id, value) => {
    await page.evaluate(({ id, value }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, { id, value });
    await page.waitForTimeout(300);
  };
  await fillField('card-number', '9704000000000018');
  await page.waitForTimeout(800); // wait for bank detection
  await fillField('card-name', 'NGUYEN VAN A');
  await fillField('issue-date', '01/07');
  await fillField('expiration-date', '03/07');
  await fillField('phone-number', '0912345678');

  await shot(page, 'c3_fp_filled.png');
  await full(page, 'c3_fp_filled_full.png');

  const filledState = await page.evaluate(() => ({
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, value: e.value, placeholder: e.placeholder })),
    body: document.body.innerText.substring(0, 2000),
  }));
  dump('C3 FILLED INPUTS', filledState.inputs);

  // Click Thanh toán (submit) on FoxPay
  console.log('C3: Clicking Thanh toán on FoxPay...');
  const nav3 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(()=>null);
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button[type="submit"], input[type="submit"]')];
    const btn = btns.find(b => (b.textContent || b.value || '').toLowerCase().includes('thanh toán') || (b.textContent || b.value || '').toLowerCase().includes('payment'));
    if (btn) btn.click();
    else if (btns[0]) btns[0].click();
  });
  await nav3;
  await page.waitForTimeout(5000);

  await shot(page, 'c3_after_submit.png');
  await full(page, 'c3_after_submit_full.png');

  const step2 = await page.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({
      id: e.id, name: e.name, type: e.type, placeholder: e.placeholder,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim() || e.closest('div')?.querySelector('h3,h4,label')?.innerText?.trim()
    })),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
  }));
  dump('C3 STEP 2 URL', step2.url);
  dump('C3 STEP 2 TITLE', step2.title);
  dump('C3 STEP 2 HEADINGS', step2.headings);
  dump('C3 STEP 2 BODY', step2.body);
  dump('C3 STEP 2 INPUTS', step2.inputs);

  // Check if OTP page
  const isOTP = step2.inputs.some(i => (i.id + i.name + i.placeholder + i.label).toLowerCase().includes('otp'));
  const hasOTPInBody = step2.body.toLowerCase().includes('otp') || step2.body.includes('mã xác');
  console.log('C3: OTP detected by inputs:', isOTP, '/ body:', hasOTPInBody);

  if (isOTP || hasOTPInBody) {
    console.log('✅ C3: On OTP page!');
    // Fill OTP
    const otpInput = page.locator('input').filter({ hasText: '' }).first();
    // Try filling by evaluate
    await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('input:not([type="hidden"])')];
      for (const el of inputs) {
        const hint = (el.id + el.name + el.placeholder + (el.closest('div')?.querySelector('h3,h4,label')?.innerText || '')).toLowerCase();
        if (hint.includes('otp') || hint.includes('sms') || hint.includes('xac') || !hint.trim()) {
          el.focus(); el.value = 'otp';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          break;
        }
      }
    });
    await page.waitForTimeout(300);
    await shot(page, 'c3_otp_filled.png');
    await full(page, 'c3_otp_filled_full.png');

    // Submit OTP
    const nav4 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(()=>null);
    await page.evaluate(() => {
      const btn = document.querySelector('button[type="submit"]') || document.querySelector('input[type="submit"]');
      if (btn) btn.click();
    });
    await nav4;
    await page.waitForTimeout(8000);

    await shot(page, 'c3_after_otp.png');
    await full(page, 'c3_after_otp_full.png');
  } else {
    // Maybe validation error - check what happened
    console.log('⚠ C3: Not on OTP page. Checking errors...');
    const errs = await page.evaluate(() =>
      [...document.querySelectorAll('*')].map(e => e.textContent.trim())
        .filter(t => t && t.length < 200 && (t.includes('không hợp lệ') || t.includes('lỗi') || t.includes('invalid') || t.includes('error')))
        .filter((v,i,a) => a.indexOf(v) === i)
    );
    dump('C3 VALIDATION ERRORS', errs);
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
  dump('C3 FINAL BODY', c3Final.body.substring(0, 3000));

  await page.close().catch(()=>{});
}

// ─── CASE 4: Other gateways ─────────────────────────────────────
async function case4_gateways(browser) {
  console.log('\n╔═══ CASE 4: Gateway screenshots ═══╗');
  const methods = [
    { value: 'MOMO-Online', name: 'momo' },
    { value: 'VIETQR-Online', name: 'vietqr' },
    { value: 'BANK_TRANSFER-Online', name: 'banktransfer' },
    { value: 'ZALO_PAY-Online', name: 'zalopay' },
    { value: 'INTERNATIONAL-Online', name: 'intl' },
  ];

  for (const m of methods) {
    try {
      console.log('\n→', m.name);
      const page = await gotoFoxPay(browser, m.value);
      await shot(page, `c4_${m.name}_gw.png`);
      await full(page, `c4_${m.name}_gw_full.png`);
      const data = await page.evaluate(() => ({
        url: location.href, title: document.title,
        body: document.body.innerText.substring(0, 2000),
        headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
        inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({ id: e.id, name: e.name, placeholder: e.placeholder, label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim() })),
      }));
      dump(`C4 ${m.name.toUpperCase()} URL`, data.url);
      dump(`C4 ${m.name.toUpperCase()} TITLE`, data.title);
      dump(`C4 ${m.name.toUpperCase()} HEADINGS`, data.headings);
      dump(`C4 ${m.name.toUpperCase()} BODY`, data.body);
      dump(`C4 ${m.name.toUpperCase()} INPUTS`, data.inputs);
      await page.close().catch(()=>{});
    } catch(e) { console.log(`C4 ${m.name} error:`, e.message); }
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    try { await case2_fix(browser); } catch(e) { console.error('Case2 error:', e.message); }
    try { await case3_card(browser); } catch(e) { console.error('Case3 error:', e.message); }
    try { await case4_gateways(browser); } catch(e) { console.error('Case4 error:', e.message); }
  } finally {
    await browser.close();
    console.log('\n✅ Done!');
  }
})();
