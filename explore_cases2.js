const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const URL_B1 = 'https://staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi';

const shot = async (page, name) => { try { await page.screenshot({ path: IMG + name }); console.log('📸', name); } catch(e){} };
const full = async (page, name) => { try { await page.screenshot({ path: IMG + name, fullPage: true }); console.log('📸[F]', name); } catch(e){} };
const dump = (label, data) => { console.log('\n══', label, '══\n', typeof data === 'string' ? data : JSON.stringify(data, null, 2)); };
const esc = async (page) => { try { await page.keyboard.press('Escape'); await page.waitForTimeout(300); } catch(e){} };

const dismissCookie = async (page) => {
  try {
    await page.locator('button').filter({ hasText: /^Đồng ý$/ }).click({ timeout: 3000 });
    await page.waitForTimeout(500);
    console.log('🍪 Cookie dismissed');
  } catch(e) {}
};

// ─── Fill Bước 1 and navigate to payment ─────────────────────────
async function getToPayment(browser, label) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  for (let i = 1; i <= 3; i++) {
    try { await page.goto(URL_B1, { waitUntil: 'domcontentloaded', timeout: 25000 }); await page.waitForTimeout(3000); break; }
    catch(e) { if (i<3) await page.waitForTimeout(2000); }
  }
  await dismissCookie(page);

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
  await esc(page); await esc(page);

  await page.locator('button[type="submit"]').first().click({ force: true, timeout: 5000 }).catch(() =>
    page.evaluate(() => document.querySelector('button[type="submit"]')?.click())
  );
  await page.waitForTimeout(5000);

  const url = page.url();
  console.log(`[${label}] URL: ${url}`);

  if (url.includes('/payment')) {
    await dismissCookie(page);
    await page.waitForTimeout(500);
  }
  return page;
}

// ─── Click Thanh toán and handle result ──────────────────────────
async function clickThanhToan(page, label) {
  // Ensure all overlays closed
  await esc(page);
  await page.waitForTimeout(300);

  // Check which submit buttons available
  const btns = await page.evaluate(() =>
    [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent?.trim())
  );
  console.log(`[${label}] Submit buttons:`, btns);

  // Click "Thanh toán" — use evaluate to be safe
  const navigationPromise = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
  const popupPromise = page.waitForEvent('popup', { timeout: 10000 }).catch(() => null);

  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button[type="submit"]')];
    const btn = btns.find(b => b.textContent?.trim() === 'Thanh toán') || btns[0];
    if (btn) { console.log('Clicking:', btn.textContent?.trim()); btn.click(); }
    else console.log('No submit button found!');
  });

  const [nav, popup] = await Promise.all([navigationPromise, popupPromise]);
  await page.waitForTimeout(4000);

  if (popup) {
    console.log(`[${label}] Popup/new tab opened`);
    return { type: 'popup', target: popup, mainPage: page };
  }
  if (nav) {
    console.log(`[${label}] Navigation occurred`);
  }
  return { type: 'same', target: page, mainPage: page };
}

// ════════════════════════════════════════════════════════════════
// CASE 1: COD
// ════════════════════════════════════════════════════════════════
async function case1(browser) {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  CASE 1: COD — Thanh toán khi triển  ║');
  console.log('╚══════════════════════════════════════╝');

  const page = await getToPayment(browser, 'C1');
  if (!page.url().includes('/payment')) { console.log('❌ C1: Failed to reach payment'); await page.close(); return; }

  await shot(page, 'c1_01_b2_payment.png');
  await full(page, 'c1_01_b2_payment_full.png');

  // Capture full payment page state
  const b2State = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    radios: [...document.querySelectorAll('input[type="radio"]')].map(r => ({ value: r.value, checked: r.checked })),
    submitBtns: [...document.querySelectorAll('button[type="submit"]')].map(b => ({ text: b.textContent?.trim(), disabled: b.disabled })),
  }));
  dump('C1 B2 STATE', b2State);

  // Select COD
  await page.locator('input[value="COD-COD"]').click({ force: true });
  await page.waitForTimeout(500);
  await shot(page, 'c1_02_cod_selected.png');
  console.log('✅ C1: COD selected');

  const { type, target } = await clickThanhToan(page, 'C1');
  const activePage = target;

  if (type === 'popup') {
    await activePage.setViewportSize({ width: 1440, height: 900 });
    await activePage.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
    await activePage.waitForTimeout(2000);
  }

  await shot(activePage, 'c1_03_result.png');
  await full(activePage, 'c1_03_result_full.png');

  const c1Result = await activePage.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 5000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
  }));
  dump('C1 RESULT URL', c1Result.url);
  dump('C1 RESULT HEADINGS', c1Result.headings);
  dump('C1 RESULT BODY', c1Result.body);

  if (c1Result.url.includes('/payment')) {
    // Still on payment - check errors
    const errs = await activePage.evaluate(() =>
      [...document.querySelectorAll('*')].map(e => e.textContent.trim())
        .filter(t => t.includes('Vui lòng') || t.includes('lỗi') || t.includes('thất bại') || t.includes('error'))
        .filter((v,i,a) => a.indexOf(v)===i && v.length < 200)
    );
    dump('C1 ERRORS', errs.slice(0, 10));
  }

  await page.close().catch(()=>{});
  if (type === 'popup') await activePage.close().catch(()=>{});
}

// ════════════════════════════════════════════════════════════════
// CASE 2: ATM → Gateway → Close → Có → Failed
// ════════════════════════════════════════════════════════════════
async function case2(browser) {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  CASE 2: ATM → Close → Có → Failed   ║');
  console.log('╚══════════════════════════════════════╝');

  const page = await getToPayment(browser, 'C2');
  if (!page.url().includes('/payment')) { console.log('❌ C2: Failed to reach payment'); await page.close(); return; }

  // ATM is default selected — verify
  const atmChecked = await page.locator('input[value="DOMESTIC-Online"]').isChecked().catch(() => false);
  if (!atmChecked) {
    await page.locator('input[value="DOMESTIC-Online"]').click({ force: true });
    await page.waitForTimeout(500);
  }
  await shot(page, 'c2_01_atm_selected.png');
  console.log('✅ C2: ATM confirmed selected');

  const { type, target } = await clickThanhToan(page, 'C2');

  let gatewayPage = target;
  if (type === 'popup') {
    gatewayPage = target;
    await gatewayPage.setViewportSize({ width: 1440, height: 900 });
    await gatewayPage.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await gatewayPage.waitForTimeout(3000);
  }

  await shot(gatewayPage, 'c2_02_gateway_opened.png');
  await full(gatewayPage, 'c2_02_gateway_full.png');

  const gwData = await gatewayPage.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input')].map(e => ({
      name: e.name, type: e.type, placeholder: e.placeholder, id: e.id, value: e.value,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim()
    })).filter(e => e.type !== 'hidden'),
    buttons: [...document.querySelectorAll('button, input[type="submit"], a[class*="btn"], a[class*="button"]')]
      .map(b => ({ text: (b.textContent?.trim() || b.value || '').substring(0, 80), tag: b.tagName, href: b.href, type: b.type }))
      .filter(b => b.text).slice(0, 30),
    iframes: [...document.querySelectorAll('iframe')].map(f => ({ src: f.src, id: f.id, name: f.name })),
    images: [...document.querySelectorAll('img')].map(i => i.src).filter(s => s).slice(0, 10),
  }));
  dump('C2 GATEWAY URL', gwData.url);
  dump('C2 GATEWAY TITLE', gwData.title);
  dump('C2 GATEWAY BODY', gwData.body);
  dump('C2 GATEWAY INPUTS', gwData.inputs);
  dump('C2 GATEWAY BUTTONS', gwData.buttons);
  dump('C2 GATEWAY IFRAMES', gwData.iframes);

  // If there's an iframe with payment content
  if (gwData.iframes.length > 0) {
    console.log('C2: Found iframes, checking content...');
    for (const ifr of gwData.iframes.slice(0, 2)) {
      try {
        const frameLocator = gatewayPage.frameLocator(`iframe`).nth(0);
        const frameBody = await frameLocator.locator('body').innerText({ timeout: 3000 }).catch(() => '');
        dump('C2 IFRAME BODY', frameBody.substring(0, 2000));
        const frameInputs = await frameLocator.locator('input').all().catch(() => []);
        console.log('Frame inputs count:', frameInputs.length);
      } catch(e) { console.log('Iframe inspect error:', e.message); }
    }
  }

  // FIND and click X/Close button in gateway
  console.log('C2: Looking for Close button...');
  // Try various close button patterns
  const closeAttempts = [
    async () => { await gatewayPage.locator('button[class*="close"], button[aria-label*="lose"], .close-btn, .btn-close').first().click({ timeout: 2000 }); return 'class close'; },
    async () => { await gatewayPage.getByRole('button', { name: /close|×|✕/i }).first().click({ timeout: 2000 }); return 'role close'; },
    async () => { await gatewayPage.locator('button').filter({ hasText: '×' }).first().click({ timeout: 1500 }); return '×'; },
    async () => { await gatewayPage.locator('button').filter({ hasText: 'X' }).first().click({ timeout: 1500 }); return 'X'; },
    async () => { await gatewayPage.locator('[class*="close"], [class*="Close"]').first().click({ timeout: 1500 }); return 'class'; },
    async () => { await gatewayPage.locator('a').filter({ hasText: /close|đóng|thoát/i }).first().click({ timeout: 1500 }); return 'link close'; },
    async () => {
      // Look for any element that looks like a close button
      const el = await gatewayPage.evaluate(() => {
        const candidates = [...document.querySelectorAll('*')].filter(e => {
          const t = (e.textContent || '').trim();
          const c = e.className?.toString() || '';
          const a = e.getAttribute('aria-label') || '';
          return (t === '×' || t === '✕' || t === 'X' || a.toLowerCase().includes('close') || c.toLowerCase().includes('close') || c.toLowerCase().includes('btn-close'))
            && e.tagName !== 'SCRIPT' && e.tagName !== 'STYLE';
        });
        if (candidates[0]) { candidates[0].click(); return true; }
        return false;
      });
      if (el) return 'evaluate close';
      throw new Error('not found');
    },
  ];

  let closedWith = null;
  for (const attempt of closeAttempts) {
    try {
      closedWith = await attempt();
      console.log('✅ C2: Closed with:', closedWith);
      await gatewayPage.waitForTimeout(1500);
      break;
    } catch(e) {}
  }

  if (!closedWith) {
    console.log('⚠ C2: Could not find close button — dumping all clickable elements');
    const allClickable = await gatewayPage.evaluate(() =>
      [...document.querySelectorAll('button, a, [onclick], [role="button"]')]
        .map(e => ({ tag: e.tagName, text: e.textContent?.trim().substring(0, 50), class: (e.className?.toString() || '').substring(0, 80), aria: e.getAttribute('aria-label') }))
        .filter(e => e.text || e.aria)
        .slice(0, 30)
    );
    dump('C2 ALL CLICKABLES', allClickable);
  }

  await shot(gatewayPage, 'c2_03_after_close_click.png');

  // Check for confirmation dialog
  await gatewayPage.waitForTimeout(1000);
  const confirmState = await gatewayPage.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 2000),
    dialogs: [...document.querySelectorAll('[role="dialog"], [class*="modal"], [class*="popup"], [class*="confirm"]')]
      .map(d => d.innerText?.trim().substring(0, 300)),
    coButton: !!([...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Có')),
  }));
  dump('C2 CONFIRM STATE', confirmState);
  dump('C2 URL AFTER CLOSE', confirmState.url);

  // Also check parent page
  if (type === 'popup') {
    const parentState = await page.evaluate(() => ({
      url: location.href, body: document.body.innerText.substring(0, 2000),
      dialogs: [...document.querySelectorAll('[role="dialog"]')].map(d => d.innerText?.trim().substring(0, 300)),
    }));
    dump('C2 PARENT AFTER GATEWAY CLOSE', parentState.url);
    dump('C2 PARENT DIALOGS', parentState.dialogs);
    await shot(page, 'c2_04_parent_confirm.png');
  }

  // Try to click "Có" on any available confirmation
  const coTargets = [type === 'popup' ? page : gatewayPage, gatewayPage];
  let clickedCo = false;
  for (const pg of coTargets) {
    if (!pg || pg.isClosed()) continue;
    try {
      await pg.locator('button').filter({ hasText: /^Có$/ }).click({ timeout: 2000 });
      clickedCo = true;
      console.log('✅ C2: Clicked Có');
      await pg.waitForTimeout(2000);
      break;
    } catch(e) {}
  }
  if (!clickedCo) console.log('C2: Could not click Có');

  await page.waitForTimeout(3000);
  await shot(page, 'c2_05_final_parent.png');
  await full(page, 'c2_05_final_parent_full.png');
  dump('C2 FINAL PARENT URL', page.url());

  if (type === 'popup' && !target.isClosed()) {
    await target.waitForTimeout(2000);
    await shot(target, 'c2_05_final_gateway.png');
    await full(target, 'c2_05_final_gateway_full.png');
    dump('C2 FINAL GATEWAY URL', target.url());
  }

  const c2Final = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C2 FINAL HEADINGS', c2Final.headings);
  dump('C2 FINAL BODY', c2Final.body);

  await page.close().catch(()=>{});
  if (type === 'popup') await target.close().catch(()=>{});
}

// ════════════════════════════════════════════════════════════════
// CASE 3: ATM → Fill card → OTP → Success
// ════════════════════════════════════════════════════════════════
async function case3(browser) {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  CASE 3: ATM → Card → OTP → Success  ║');
  console.log('╚══════════════════════════════════════╝');

  const page = await getToPayment(browser, 'C3');
  if (!page.url().includes('/payment')) { console.log('❌ C3: Failed to reach payment'); await page.close(); return; }

  // Ensure ATM selected
  await page.locator('input[value="DOMESTIC-Online"]').click({ force: true }).catch(()=>{});
  await page.waitForTimeout(500);

  const { type, target } = await clickThanhToan(page, 'C3');
  let gwPage = target;
  if (type === 'popup') {
    await gwPage.setViewportSize({ width: 1440, height: 900 });
    await gwPage.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(()=>{});
    await gwPage.waitForTimeout(3000);
  }

  await shot(gwPage, 'c3_01_gateway.png');
  await full(gwPage, 'c3_01_gateway_full.png');

  const gw3Data = await gwPage.evaluate(() => ({
    url: location.href, title: document.title,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input')].map(e => ({
      name: e.name, id: e.id, type: e.type, placeholder: e.placeholder, maxlength: e.maxLength,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim(),
      value: e.value
    })).filter(e => e.type !== 'hidden'),
    selects: [...document.querySelectorAll('select')].map(s => ({ name: s.name, id: s.id, options: [...s.options].map(o => ({ text: o.text, value: o.value })) })),
    buttons: [...document.querySelectorAll('button, input[type="submit"]')].map(b => ({ text: b.textContent?.trim() || b.value, type: b.type })).filter(b => b.text),
    iframes: [...document.querySelectorAll('iframe')].map(f => ({ src: f.src, name: f.name })),
  }));
  dump('C3 GW URL', gw3Data.url);
  dump('C3 GW TITLE', gw3Data.title);
  dump('C3 GW HEADINGS', gw3Data.headings);
  dump('C3 GW BODY', gw3Data.body);
  dump('C3 GW INPUTS', gw3Data.inputs);
  dump('C3 GW SELECTS', gw3Data.selects);
  dump('C3 GW BUTTONS', gw3Data.buttons);
  dump('C3 GW IFRAMES', gw3Data.iframes);

  // Fill card data: 9704 0000 0000 0018 / NGUYEN VAN A / 03/07
  const filled = await gwPage.evaluate(() => {
    const results = [];
    const inputs = [...document.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"])')];
    // Try to identify fields by name/id/placeholder/label
    for (const el of inputs) {
      const hint = (el.name + el.id + el.placeholder + (document.querySelector(`label[for="${el.id}"]`)?.innerText || '')).toLowerCase();
      let val = null;
      if (hint.includes('card') || hint.includes('pan') || hint.includes('so the') || hint.includes('account')) {
        val = '9704000000000018';
      } else if (hint.includes('name') || hint.includes('holder') || hint.includes('chu the') || hint.includes('ten')) {
        val = 'NGUYEN VAN A';
      } else if (hint.includes('month') || hint.includes('thang') || hint.includes('mm')) {
        val = '03';
      } else if (hint.includes('year') || hint.includes('nam') || hint.includes('yy')) {
        val = '07';
      } else if (hint.includes('expir') || hint.includes('ngay het') || hint.includes('expiry')) {
        val = '03/07';
      }
      if (val) {
        el.focus();
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        results.push({ field: el.name || el.id || el.placeholder, value: val });
      }
    }
    // Also try select elements for month/year
    [...document.querySelectorAll('select')].forEach(s => {
      const hint = (s.name + s.id).toLowerCase();
      if (hint.includes('month')) { s.value = '03'; s.dispatchEvent(new Event('change', { bubbles: true })); results.push({ field: 'select:' + s.name, value: '03' }); }
      if (hint.includes('year')) { s.value = '07'; s.dispatchEvent(new Event('change', { bubbles: true })); results.push({ field: 'select:' + s.name, value: '07' }); }
    });
    return results;
  });
  dump('C3 FILLED FIELDS', filled);

  await gwPage.waitForTimeout(500);
  await shot(gwPage, 'c3_02_card_filled.png');
  await full(gwPage, 'c3_02_card_filled_full.png');

  // Click submit/continue on gateway
  const gw3Clicked = await gwPage.evaluate(() => {
    const candidates = [...document.querySelectorAll('button[type="submit"], input[type="submit"], button')];
    const btn = candidates.find(b => {
      const t = (b.textContent || b.value || '').trim().toLowerCase();
      return t.includes('tiếp tục') || t.includes('tiep tuc') || t.includes('continue') ||
             t.includes('thanh toán') || t.includes('thanh toan') || t.includes('xác nhận') || t.includes('submit');
    });
    if (btn) { btn.click(); return btn.textContent?.trim() || btn.value; }
    // fallback: click first submit
    const first = candidates[0];
    if (first) { first.click(); return 'first: ' + (first.textContent?.trim() || first.value); }
    return null;
  });
  console.log('C3: Clicked gateway button:', gw3Clicked);
  await gwPage.waitForTimeout(4000);

  await shot(gwPage, 'c3_03_after_submit.png');
  await full(gwPage, 'c3_03_after_submit_full.png');

  const afterSubmit3 = await gwPage.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input:not([type="hidden"])')].map(e => ({
      name: e.name, id: e.id, type: e.type, placeholder: e.placeholder,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim()
    })),
    buttons: [...document.querySelectorAll('button, input[type="submit"]')].map(b => b.textContent?.trim() || b.value).filter(Boolean),
  }));
  dump('C3 AFTER GW SUBMIT URL', afterSubmit3.url);
  dump('C3 AFTER GW SUBMIT HEADINGS', afterSubmit3.headings);
  dump('C3 AFTER GW SUBMIT BODY', afterSubmit3.body);
  dump('C3 AFTER GW SUBMIT INPUTS', afterSubmit3.inputs);

  // OTP step
  const otpFilled = await gwPage.evaluate(() => {
    const inputs = [...document.querySelectorAll('input:not([type="hidden"])')];
    for (const el of inputs) {
      const hint = (el.name + el.id + el.placeholder + (document.querySelector(`label[for="${el.id}"]`)?.innerText || '')).toLowerCase();
      if (hint.includes('otp') || hint.includes('sms') || hint.includes('verify') || hint.includes('xac nhan') || hint.includes('ma xac')) {
        el.focus(); el.value = 'otp';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { field: el.name || el.id || el.placeholder, value: 'otp' };
      }
    }
    return null;
  });
  dump('C3 OTP FILL', otpFilled);

  if (otpFilled) {
    await gwPage.waitForTimeout(300);
    await shot(gwPage, 'c3_04_otp_filled.png');

    const otpSubmit = await gwPage.evaluate(() => {
      const candidates = [...document.querySelectorAll('button[type="submit"], input[type="submit"], button')];
      const btn = candidates.find(b => {
        const t = (b.textContent || b.value || '').trim().toLowerCase();
        return t.includes('xác nhận') || t.includes('tiếp tục') || t.includes('submit') || t.includes('thanh toán');
      });
      if (btn) { btn.click(); return btn.textContent?.trim() || btn.value; }
      return null;
    });
    console.log('C3: OTP submit clicked:', otpSubmit);
    await gwPage.waitForTimeout(5000);

    await shot(gwPage, 'c3_05_after_otp.png');
    await full(gwPage, 'c3_05_after_otp_full.png');
  }

  const c3Final = await gwPage.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C3 FINAL URL', c3Final.url);
  dump('C3 FINAL HEADINGS', c3Final.headings);
  dump('C3 FINAL BODY', c3Final.body);

  // Check parent page too
  if (type === 'popup') {
    await page.waitForTimeout(2000);
    const parentFinal = await page.evaluate(() => ({
      url: location.href, body: document.body.innerText.substring(0, 3000),
      headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    }));
    dump('C3 PARENT FINAL URL', parentFinal.url);
    dump('C3 PARENT HEADINGS', parentFinal.headings);
    await shot(page, 'c3_06_parent_final.png');
    await full(page, 'c3_06_parent_final_full.png');
  }

  await page.close().catch(()=>{});
  if (type === 'popup' && !target.isClosed()) await target.close().catch(()=>{});
}

// ════════════════════════════════════════════════════════════════
// CASE 4: Screenshot all payment methods
// ════════════════════════════════════════════════════════════════
async function case4(browser) {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  CASE 4: All payment methods detail   ║');
  console.log('╚══════════════════════════════════════╝');

  const page = await getToPayment(browser, 'C4');
  if (!page.url().includes('/payment')) { console.log('❌ C4: Failed to reach payment'); await page.close(); return; }

  // Expand all methods
  await page.locator('button').filter({ hasText: 'Xem thêm' }).click({ timeout: 3000 }).catch(()=>{});
  await page.waitForTimeout(800);

  await full(page, 'c4_01_all_methods.png');
  await shot(page, 'c4_01_all_methods_viewport.png');

  const allMethods = await page.evaluate(() => {
    const radios = [...document.querySelectorAll('input[type="radio"]')];
    return radios.map(r => {
      // Find associated label text by traversing parent
      const btn = r.closest('button') || r.closest('[class*="method"]') || r.parentElement;
      const label = btn?.querySelector('p,span,div')?.innerText?.trim() ||
                    btn?.innerText?.trim() ||
                    document.querySelector(`label[for="${r.id}"]`)?.innerText?.trim() ||
                    r.value;
      return { value: r.value, label, checked: r.checked };
    });
  });
  dump('C4 ALL PAYMENT METHODS', allMethods);

  // Screenshot each method selected
  const methods = [
    { value: 'DOMESTIC-Online', name: 'The_ATM' },
    { value: 'COD-COD', name: 'COD' },
    { value: 'MOMO-Online', name: 'MoMo' },
    { value: 'VIETQR-Online', name: 'VietQR' },
    { value: 'BANK_TRANSFER-Online', name: 'CKNhanh' },
    { value: 'ZALO_PAY-Online', name: 'ZaloPay' },
    { value: 'INTERNATIONAL-Online', name: 'TheQuocTe' },
  ];

  for (const m of methods) {
    try {
      // Expand if needed
      await page.locator('button').filter({ hasText: 'Xem thêm' }).click({ timeout: 1000 }).catch(()=>{});
      await page.waitForTimeout(300);

      const radio = page.locator(`input[value="${m.value}"]`);
      if (await radio.count() > 0) {
        await radio.click({ force: true });
        await page.waitForTimeout(600);
        await shot(page, `c4_${m.name}_selected.png`);

        // Check if extra fields appear
        const extraFields = await page.evaluate(() =>
          [...document.querySelectorAll('input:not([type="radio"])')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder }))
        );
        if (extraFields.length > 0) dump(`C4 ${m.name} EXTRA FIELDS`, extraFields);
        console.log(`✅ C4: ${m.name} screenshot taken`);
      }
    } catch(e) { console.log(`C4: ${m.name} error:`, e.message); }
  }

  // Test MoMo → gateway
  console.log('\nC4: Testing MoMo gateway...');
  try {
    await page.locator('input[value="MOMO-Online"]').click({ force: true });
    await page.waitForTimeout(500);
    const { type: mt, target: mp } = await clickThanhToan(page, 'C4-Momo');
    const momoGW = mt === 'popup' ? mp : page;
    if (mt === 'popup') {
      await momoGW.setViewportSize({ width: 1440, height: 900 });
      await momoGW.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(()=>{});
      await momoGW.waitForTimeout(2000);
    }
    await shot(momoGW, 'c4_momo_gateway.png');
    await full(momoGW, 'c4_momo_gateway_full.png');
    const momoData = await momoGW.evaluate(() => ({ url: location.href, title: document.title, body: document.body.innerText.substring(0, 2000), headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean) }));
    dump('C4 MOMO GW URL', momoData.url);
    dump('C4 MOMO GW TITLE', momoData.title);
    dump('C4 MOMO GW BODY', momoData.body);
    if (mt === 'popup') await mp.close().catch(()=>{});
  } catch(e) { console.log('C4 MoMo gateway:', e.message); }

  // Test VietQR → gateway
  const page4b = await getToPayment(browser, 'C4-VietQR');
  if (page4b.url().includes('/payment')) {
    console.log('\nC4: Testing VietQR gateway...');
    try {
      await page4b.locator('input[value="VIETQR-Online"]').click({ force: true });
      await page4b.waitForTimeout(500);
      const { type: vt, target: vp } = await clickThanhToan(page4b, 'C4-VietQR');
      const vqGW = vt === 'popup' ? vp : page4b;
      if (vt === 'popup') {
        await vqGW.setViewportSize({ width: 1440, height: 900 });
        await vqGW.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(()=>{});
        await vqGW.waitForTimeout(2000);
      }
      await shot(vqGW, 'c4_vietqr_gateway.png');
      await full(vqGW, 'c4_vietqr_gateway_full.png');
      const vqData = await vqGW.evaluate(() => ({ url: location.href, title: document.title, body: document.body.innerText.substring(0, 2000), headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean) }));
      dump('C4 VIETQR GW URL', vqData.url);
      dump('C4 VIETQR GW TITLE', vqData.title);
      dump('C4 VIETQR GW BODY', vqData.body);
      if (vt === 'popup') await vp.close().catch(()=>{});
    } catch(e) { console.log('C4 VietQR gateway:', e.message); }
    await page4b.close().catch(()=>{});
  }

  await page.close().catch(()=>{});
}

// ════ MAIN ════════════════════════════════════════════════════════
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    await case1(browser);
    await case2(browser);
    await case3(browser);
    await case4(browser);
  } finally {
    await browser.close();
    console.log('\n✅ All cases done!');
  }
})();
