const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const URL = 'https://staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi';

let _shotIdx = 0;
const shot = async (page, name) => {
  const file = IMG + name;
  await page.screenshot({ path: file, fullPage: false }).catch(() => {});
  console.log('📸', name);
};
const fullShot = async (page, name) => {
  await page.screenshot({ path: IMG + name, fullPage: true }).catch(() => {});
  console.log('📸[F]', name);
};
const dump = (label, data) => {
  console.log('\n══', label, '══');
  console.log(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
};
const esc = async (page) => { try { await page.keyboard.press('Escape'); await page.waitForTimeout(400); } catch(e){} };

// ─── HELPER: Fill form Bước 1 and submit to get to payment page ─
async function goToPayment(browser, caseLabel) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  for (let i = 1; i <= 3; i++) {
    try { await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 25000 }); await page.waitForTimeout(3000); break; }
    catch(e) { console.log(`[${caseLabel}] Nav attempt ${i}`); if (i<3) await page.waitForTimeout(2000); }
  }
  try { await page.getByRole('button', { name: 'Đồng ý' }).click({ timeout: 3000 }); await page.waitForTimeout(400); } catch(e){}

  await page.locator('input[name="full_name"]').fill('Nguyễn Thị Lan');
  await page.locator('input[name="phone"]').fill('0912345678');

  // Province
  await page.locator('button[aria-label="Chọn tỉnh thành phố"]').first().click();
  await page.waitForTimeout(1200);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Hồ Chí Minh').first().click({ force: true });
  await page.waitForTimeout(1500);

  // Ward
  await page.locator('button[aria-label="Chọn phường/xã"]').first().click({ timeout: 3000 });
  await page.waitForTimeout(1200);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Phường An Hội Đông').first().click({ force: true });
  await page.waitForTimeout(1200);

  // Street
  await page.locator('button[aria-label="Chọn tên đường"]').first().click({ timeout: 3000 });
  await page.waitForTimeout(1200);
  const si = page.locator('input[placeholder="Nhập thông tin"]').first();
  await si.fill('Lê Đức Thọ', { timeout: 5000 });
  await page.waitForTimeout(800);
  await page.locator('[data-radix-scroll-area-viewport]').locator('text=Lê Đức Thọ').first().click({ force: true });
  await page.waitForTimeout(1000);

  // House number
  await page.locator('input[name="detailAddress"]').fill('12');
  await page.waitForTimeout(300);

  // Submit Bước 1
  await esc(page); await esc(page);
  await page.locator('button[type="submit"]').first().click({ force: true, timeout: 5000 }).catch(() =>
    page.evaluate(() => document.querySelector('button[type="submit"]')?.click())
  );
  await page.waitForTimeout(5000);

  const url = page.url();
  console.log(`[${caseLabel}] After B1 submit: ${url}`);
  if (!url.includes('/payment')) {
    console.log(`[${caseLabel}] ⚠ Still on Bước 1 — errors?`);
    const errs = await page.evaluate(() =>
      [...document.querySelectorAll('p')].map(e => e.textContent.trim()).filter(t => t.includes('Vui lòng')).filter((v,i,a)=>a.indexOf(v)===i)
    );
    console.log('Errors:', errs);
  }
  return page;
}

// ─── HELPER: Select payment method by visible label ─────────────
async function selectPaymentMethod(page, label) {
  // Payment method buttons have text matching the label
  try {
    await page.locator('button').filter({ hasText: label }).first().click({ timeout: 3000 });
    await page.waitForTimeout(500);
    console.log('✅ Selected payment:', label);
    return true;
  } catch(e) {
    // Try radio button approach
    try {
      const radios = page.locator('input[type="radio"]');
      const count = await radios.count();
      for (let i = 0; i < count; i++) {
        const val = await radios.nth(i).getAttribute('value');
        if (val && val.toUpperCase().includes(label.substring(0,4).toUpperCase())) {
          await radios.nth(i).click({ force: true });
          console.log('✅ Selected radio:', val);
          return true;
        }
      }
    } catch(e2) {}
    console.log('⚠ Could not select:', label, e.message);
    return false;
  }
}

// ════════════════════════════════════════════════════════════════
//  CASE 1: COD — Thanh toán khi triển khai
// ════════════════════════════════════════════════════════════════
async function case1_COD(browser) {
  console.log('\n\n╔══ CASE 1: COD — Thanh toán khi triển khai ══╗');
  const page = await goToPayment(browser, 'C1');
  if (!page.url().includes('/payment')) { console.log('C1: Failed to reach payment'); await page.close(); return; }

  await shot(page, 'c1_01_payment_page.png');
  await fullShot(page, 'c1_01_payment_full.png');

  // Capture initial payment page state
  const initialState = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 3000),
    headings: [...document.querySelectorAll('h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    radios: [...document.querySelectorAll('input[type="radio"]')].map(r => ({ value: r.value, checked: r.checked })),
    submitBtns: [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent?.trim()),
  }));
  dump('C1 INITIAL PAYMENT STATE', initialState);

  // Select COD
  // The COD button value is "COD-COD"
  const codRadio = page.locator('input[value="COD-COD"]');
  if (await codRadio.count() > 0) {
    await codRadio.click({ force: true });
    await page.waitForTimeout(500);
    console.log('✅ C1: Selected COD radio');
  } else {
    // Try the button with "Thanh toán khi triển khai" text
    await page.locator('button').filter({ hasText: 'Thanh toán khi triển khai' }).click({ force: true });
    await page.waitForTimeout(500);
  }
  await shot(page, 'c1_02_cod_selected.png');

  // Check if any extra fields appear when COD selected
  const codState = await page.evaluate(() => ({
    body: document.body.innerText.substring(0, 2000),
    inputs: [...document.querySelectorAll('input:not([type="radio"]), textarea')].map(e => ({ name: e.name, placeholder: e.placeholder, type: e.type })),
    buttons: [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent?.trim()),
  }));
  dump('C1 AFTER COD SELECT', codState);

  // Click "Thanh toán" submit button
  console.log('C1: Clicking Thanh toán...');
  const popupPromise = page.waitForEvent('popup', { timeout: 8000 }).catch(() => null);
  await page.locator('button[type="submit"]').filter({ hasText: 'Thanh toán' }).click({ force: true, timeout: 5000 }).catch(() =>
    page.evaluate(() => [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Thanh toán'))?.click())
  );
  const popup = await popupPromise;
  if (popup) {
    console.log('C1: New popup/tab opened:', popup.url());
    await popup.waitForLoadState('domcontentloaded').catch(()=>{});
    await popup.waitForTimeout(2000);
    await popup.screenshot({ path: IMG + 'c1_03_popup_tab.png' }).catch(()=>{});
    console.log('📸 c1_03_popup_tab.png');
    dump('C1 POPUP URL', popup.url());
    await popup.close().catch(()=>{});
  }

  await page.waitForTimeout(4000);
  await shot(page, 'c1_03_after_payment_click.png');
  await fullShot(page, 'c1_03_after_payment_full.png');

  const finalUrl = page.url();
  dump('C1 URL AFTER PAYMENT', finalUrl);

  const finalData = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
    inputs: [...document.querySelectorAll('input,textarea')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder })),
  }));
  dump('C1 FINAL PAGE HEADINGS', finalData.headings);
  dump('C1 FINAL PAGE BODY', finalData.body);

  // If still on payment page, wait more
  if (finalUrl.includes('/payment')) {
    await page.waitForTimeout(3000);
    await shot(page, 'c1_04_wait_more.png');
    const body2 = await page.evaluate(() => ({ url: location.href, body: document.body.innerText.substring(0, 3000) }));
    dump('C1 AFTER WAIT', body2);
  }

  await page.close();
}

// ════════════════════════════════════════════════════════════════
//  CASE 2: ATM — Close gateway → Có → Failed state
// ════════════════════════════════════════════════════════════════
async function case2_ATM_cancel(browser) {
  console.log('\n\n╔══ CASE 2: ATM — Close → Có → Failed ══╗');
  const page = await goToPayment(browser, 'C2');
  if (!page.url().includes('/payment')) { console.log('C2: Failed to reach payment'); await page.close(); return; }

  await shot(page, 'c2_01_payment_page.png');

  // Select ATM
  const atmRadio = page.locator('input[value="DOMESTIC-Online"]');
  if (await atmRadio.count() > 0) {
    await atmRadio.click({ force: true });
  } else {
    await page.locator('button').filter({ hasText: 'Thẻ ATM' }).click({ force: true });
  }
  await page.waitForTimeout(500);
  await shot(page, 'c2_02_atm_selected.png');
  console.log('✅ C2: Selected ATM');

  // Click Thanh toán — expect payment gateway popup or navigation
  console.log('C2: Clicking Thanh toán...');
  const popupPromise2 = page.waitForEvent('popup', { timeout: 10000 }).catch(() => null);
  await page.locator('button[type="submit"]').filter({ hasText: 'Thanh toán' }).click({ force: true, timeout: 5000 }).catch(() =>
    page.evaluate(() => [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Thanh toán'))?.click())
  );

  const gatewayPopup = await popupPromise2;
  let gatewayPage = gatewayPopup;

  if (gatewayPopup) {
    console.log('C2: Gateway opened as popup:', gatewayPopup.url());
    await gatewayPopup.setViewportSize({ width: 1440, height: 900 });
    await gatewayPopup.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await gatewayPopup.waitForTimeout(3000);
    await gatewayPopup.screenshot({ path: IMG + 'c2_03_gateway_open.png' }).catch(() => {});
    await gatewayPopup.screenshot({ path: IMG + 'c2_03_gateway_full.png', fullPage: true }).catch(() => {});
    console.log('📸 c2_03_gateway_open.png', '📸 c2_03_gateway_full.png');

    const gwData = await gatewayPopup.evaluate(() => ({
      url: location.href,
      title: document.title,
      body: document.body.innerText.substring(0, 3000),
      headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
      inputs: [...document.querySelectorAll('input')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder, id: e.id, label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim() })),
      buttons: [...document.querySelectorAll('button, input[type="submit"], input[type="button"]')].map(b => ({ text: b.textContent?.trim() || b.value, type: b.type })).filter(b => b.text),
    }));
    dump('C2 GATEWAY URL', gwData.url);
    dump('C2 GATEWAY TITLE', gwData.title);
    dump('C2 GATEWAY BODY', gwData.body);
    dump('C2 GATEWAY INPUTS', gwData.inputs);
    dump('C2 GATEWAY BUTTONS', gwData.buttons);

    // Look for X/Close button in gateway
    const closeSelectors = [
      'button[class*="close"]', 'button[aria-label*="close"]', 'button[aria-label*="Close"]',
      '.close', '#close', '[data-dismiss]', 'button:has-text("×")', 'button:has-text("X")',
      'a[class*="close"]', 'span[class*="close"]',
    ];
    let closed = false;
    for (const sel of closeSelectors) {
      try {
        const el = gatewayPopup.locator(sel).first();
        if (await el.count() > 0) {
          await gatewayPopup.screenshot({ path: IMG + 'c2_04_before_close.png' }).catch(()=>{});
          await el.click({ timeout: 2000 });
          await gatewayPopup.waitForTimeout(1500);
          console.log('✅ C2: Clicked close:', sel);
          closed = true;
          break;
        }
      } catch(e) {}
    }
    if (!closed) {
      console.log('C2: Close button not found, trying icon X inspect...');
      const closeInfo = await gatewayPopup.evaluate(() => {
        // Find any × or X character
        const all = [...document.querySelectorAll('*')];
        return all.filter(e => {
          const t = e.textContent.trim();
          return (t === '×' || t === 'X' || t === 'x' || t === '✕' || t === '✗') && e.children.length === 0;
        }).map(e => ({ tag: e.tagName, text: e.textContent, class: e.className, id: e.id }));
      });
      dump('C2 CLOSE ELEMENTS', closeInfo);

      // Try clicking by text ×
      try {
        await gatewayPopup.locator('text=×').first().click({ timeout: 2000 });
        closed = true;
        console.log('✅ C2: Closed with ×');
      } catch(e) {}
    }

    await gatewayPopup.waitForTimeout(1000);
    await gatewayPopup.screenshot({ path: IMG + 'c2_05_after_close.png' }).catch(() => {});
    console.log('📸 c2_05_after_close.png');

  } else {
    // Gateway opened inline (same page navigation)
    console.log('C2: No popup — gateway may be same-page');
    await page.waitForTimeout(3000);
    await shot(page, 'c2_03_gateway_inline.png');
    await fullShot(page, 'c2_03_gateway_inline_full.png');
    const inlineGW = await page.evaluate(() => ({
      url: location.href,
      body: document.body.innerText.substring(0, 3000),
      headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
      iframes: [...document.querySelectorAll('iframe')].map(f => ({ src: f.src, id: f.id, name: f.name })),
    }));
    dump('C2 INLINE GATEWAY', inlineGW);
    gatewayPage = page;

    // If there are iframes, capture the iframe content
    if (inlineGW.iframes.length > 0) {
      for (const ifr of inlineGW.iframes.slice(0, 3)) {
        console.log('Found iframe:', ifr.src);
        try {
          const frame = page.frameLocator(`iframe[src*="${ifr.src.split('/')[2]}"]`).first();
          const frameBody = await frame.locator('body').innerText({ timeout: 3000 }).catch(() => '');
          dump('C2 IFRAME CONTENT', frameBody.substring(0, 2000));
        } catch(e) {}
      }
    }

    // Try to find close button on same page
    await shot(page, 'c2_04_gateway_same_page.png');
    const closeInfo2 = await page.evaluate(() => ({
      closeButtons: [...document.querySelectorAll('button, a, span, div')].filter(e => {
        const t = (e.textContent || '').trim();
        return t === '×' || t === 'X' || t === 'x' || (e.className || '').includes('close');
      }).map(e => ({ tag: e.tagName, text: e.textContent?.trim().substring(0, 30), class: (e.className || '').substring(0, 80) })).slice(0, 10),
    }));
    dump('C2 CLOSE CANDIDATES', closeInfo2);
    try {
      await page.locator('text=×').first().click({ timeout: 2000 });
      await page.waitForTimeout(1000);
      console.log('✅ C2: Clicked ×');
    } catch(e) {}
  }

  // After close: check for confirmation popup (Có/Không)
  await page.waitForTimeout(1000);
  await shot(page, 'c2_06_after_gateway_close.png');

  if (gatewayPage && gatewayPage !== page) {
    // Check if gateway popup still open or parent page changed
    try {
      const gwAlive = !gatewayPage.isClosed();
      if (gwAlive) {
        await gatewayPage.screenshot({ path: IMG + 'c2_06_gateway_after_close.png' }).catch(() => {});
        const gwBodyAfter = await gatewayPage.evaluate(() => document.body.innerText.substring(0, 2000)).catch(() => '');
        dump('C2 GATEWAY AFTER CLOSE', gwBodyAfter);
      }
    } catch(e) {}
  }

  // Check parent page for confirmation popup
  const confirmPopup = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 2000),
    dialogs: [...document.querySelectorAll('[role="dialog"], [class*="modal"], [class*="Modal"]')]
      .map(d => ({ text: d.innerText?.trim().substring(0, 300), role: d.getAttribute('role') })),
    popups: [...document.querySelectorAll('[class*="popup"], [class*="confirm"]')]
      .map(d => d.innerText?.trim().substring(0, 200)),
  }));
  dump('C2 PARENT PAGE AFTER CLOSE', confirmPopup.url);
  dump('C2 CONFIRM POPUP CANDIDATES', confirmPopup.dialogs);
  dump('C2 BODY AFTER CLOSE', confirmPopup.body);

  await fullShot(page, 'c2_07_confirm_dialog.png');

  // Click "Có" on confirmation
  const coSelectors = [
    'button:has-text("Có")', 'button:has-text("có")', 'button:has-text("Yes")',
    'button:has-text("OK")', '[role="dialog"] button:first-child',
  ];
  let clickedCo = false;
  for (const sel of coSelectors) {
    try {
      const el = page.locator(sel).first();
      if (await el.count() > 0) {
        await el.click({ timeout: 2000 });
        clickedCo = true;
        console.log('✅ C2: Clicked Có:', sel);
        await page.waitForTimeout(2000);
        break;
      }
    } catch(e) {}
  }
  if (!clickedCo) {
    console.log('C2: Có button not found — inspecting all buttons');
    const allBtns = await page.evaluate(() =>
      [...document.querySelectorAll('button')].map(b => ({ text: b.textContent?.trim(), class: b.className.substring(0,60) })).filter(b => b.text)
    );
    dump('C2 ALL BUTTONS', allBtns);
  }

  await page.waitForTimeout(3000);
  await shot(page, 'c2_08_after_co.png');
  await fullShot(page, 'c2_08_after_co_full.png');
  dump('C2 URL AFTER CÓ', page.url());

  const c2Final = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
  }));
  dump('C2 FINAL HEADINGS', c2Final.headings);
  dump('C2 FINAL BODY', c2Final.body);

  await page.close();
}

// ════════════════════════════════════════════════════════════════
//  CASE 3: ATM — Fill card → OTP → Success
// ════════════════════════════════════════════════════════════════
async function case3_ATM_success(browser) {
  console.log('\n\n╔══ CASE 3: ATM — Fill card → OTP → Success ══╗');
  const page = await goToPayment(browser, 'C3');
  if (!page.url().includes('/payment')) { console.log('C3: Failed to reach payment'); await page.close(); return; }

  // Select ATM
  const atmRadio = page.locator('input[value="DOMESTIC-Online"]');
  if (await atmRadio.count() > 0) await atmRadio.click({ force: true });
  await page.waitForTimeout(500);

  // Click Thanh toán
  const popupPromise3 = page.waitForEvent('popup', { timeout: 12000 }).catch(() => null);
  await page.locator('button[type="submit"]').filter({ hasText: 'Thanh toán' }).click({ force: true, timeout: 5000 }).catch(() =>
    page.evaluate(() => [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Thanh toán'))?.click())
  );

  const gwPopup3 = await popupPromise3;
  let gwPage3 = page;

  if (gwPopup3) {
    gwPage3 = gwPopup3;
    await gwPopup3.setViewportSize({ width: 1440, height: 900 });
    await gwPopup3.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await gwPopup3.waitForTimeout(3000);
    await gwPopup3.screenshot({ path: IMG + 'c3_01_gateway_open.png' }).catch(() => {});
    await gwPopup3.screenshot({ path: IMG + 'c3_01_gateway_full.png', fullPage: true }).catch(() => {});
    console.log('📸 c3_01_gateway_open.png');
  } else {
    await page.waitForTimeout(4000);
    await shot(page, 'c3_01_gateway_inline.png');
    const hasIframe = await page.locator('iframe').count();
    if (hasIframe > 0) {
      console.log('C3: Gateway in iframe');
      await fullShot(page, 'c3_01_gateway_iframe_full.png');
    }
  }

  const gwInfo3 = await gwPage3.evaluate(() => ({
    url: location.href,
    title: document.title,
    body: document.body.innerText.substring(0, 4000),
    inputs: [...document.querySelectorAll('input')].map(e => ({
      name: e.name, type: e.type, placeholder: e.placeholder, id: e.id, maxlength: e.maxLength,
      label: document.querySelector(`label[for="${e.id}"]`)?.innerText?.trim()
    })),
    selects: [...document.querySelectorAll('select')].map(s => ({ name: s.name, id: s.id, options: [...s.options].map(o => o.text) })),
    buttons: [...document.querySelectorAll('button, input[type="submit"], input[type="button"]')].map(b => ({ text: b.textContent?.trim() || b.value, type: b.type, name: b.name })).filter(b => b.text),
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.innerText?.trim()).filter(Boolean),
    iframes: [...document.querySelectorAll('iframe')].map(f => ({ src: f.src, id: f.id })),
  }));
  dump('C3 GATEWAY URL', gwInfo3.url);
  dump('C3 GATEWAY TITLE', gwInfo3.title);
  dump('C3 GATEWAY BODY', gwInfo3.body);
  dump('C3 GATEWAY INPUTS', gwInfo3.inputs);
  dump('C3 GATEWAY SELECTS', gwInfo3.selects);
  dump('C3 GATEWAY BUTTONS', gwInfo3.buttons);
  dump('C3 GATEWAY IFRAMES', gwInfo3.iframes);

  // Fill card data
  // Card: 9704 0000 0000 0018 | Name: Nguyen van a | Expiry: 03/07
  const cardData = {
    cardNumber: '9704000000000018',
    cardName: 'NGUYEN VAN A',
    expiry: '0307',
    expiryMM: '03',
    expiryYY: '07',
  };

  // Try to fill card number (various field names)
  const cardNumFields = ['cardNumber', 'card_number', 'pan', 'accountNo', 'cardNo', 'card-number', 'txtCardNumber', 'ATMCardNo'];
  for (const fn of cardNumFields) {
    try {
      const f = gwPage3.locator(`input[name="${fn}"], input[id="${fn}"]`).first();
      if (await f.count() > 0) {
        await f.fill(cardData.cardNumber, { timeout: 2000 });
        console.log('✅ C3: Filled card number field:', fn);
        break;
      }
    } catch(e) {}
  }

  // Try to fill card holder name
  const nameFields = ['cardHolder', 'card_holder', 'cardName', 'holderName', 'txtCardName', 'AccountName', 'ownerName'];
  for (const fn of nameFields) {
    try {
      const f = gwPage3.locator(`input[name="${fn}"], input[id="${fn}"]`).first();
      if (await f.count() > 0) {
        await f.fill(cardData.cardName, { timeout: 2000 });
        console.log('✅ C3: Filled card name field:', fn);
        break;
      }
    } catch(e) {}
  }

  // Try expiry (month/year)
  const expFields = [
    ['expMonth', 'expYear'], ['expire_month', 'expire_year'], ['txtExpireMonth', 'txtExpireYear'],
    ['cardExpiry', null], ['expiry', null],
  ];
  for (const [mf, yf] of expFields) {
    try {
      const mEl = gwPage3.locator(`input[name="${mf}"], select[name="${mf}"]`).first();
      if (await mEl.count() > 0) {
        const tag = await mEl.evaluate(e => e.tagName);
        if (tag === 'SELECT') {
          await mEl.selectOption(cardData.expiryMM, { timeout: 2000 });
        } else {
          await mEl.fill(cardData.expiryMM, { timeout: 2000 });
        }
        console.log('✅ C3: Filled month:', mf);
        if (yf) {
          const yEl = gwPage3.locator(`input[name="${yf}"], select[name="${yf}"]`).first();
          if (await yEl.count() > 0) {
            const yTag = await yEl.evaluate(e => e.tagName);
            if (yTag === 'SELECT') await yEl.selectOption(cardData.expiryYY, { timeout: 2000 });
            else await yEl.fill(cardData.expiryYY, { timeout: 2000 });
            console.log('✅ C3: Filled year:', yf);
          }
        }
        break;
      }
    } catch(e) {}
  }

  await gwPage3.waitForTimeout(500);
  await gwPage3.screenshot({ path: IMG + 'c3_02_card_filled.png' }).catch(() => {});
  await gwPage3.screenshot({ path: IMG + 'c3_02_card_filled_full.png', fullPage: true }).catch(() => {});
  console.log('📸 c3_02_card_filled.png');

  // Click Continue/Next/Submit on gateway
  const gatewayContinue = ['Tiếp tục', 'Continue', 'TIẾP TỤC', 'Thanh toán', 'Submit', 'Xác nhận', 'THANH TOÁN'];
  for (const btnText of gatewayContinue) {
    try {
      const btn = gwPage3.locator(`button:has-text("${btnText}"), input[value="${btnText}"]`).first();
      if (await btn.count() > 0) {
        await btn.click({ timeout: 3000 });
        console.log('✅ C3: Clicked gateway button:', btnText);
        await gwPage3.waitForTimeout(3000);
        break;
      }
    } catch(e) {}
  }

  await gwPage3.screenshot({ path: IMG + 'c3_03_after_card_submit.png' }).catch(() => {});
  await gwPage3.screenshot({ path: IMG + 'c3_03_after_card_submit_full.png', fullPage: true }).catch(() => {});
  console.log('📸 c3_03_after_card_submit.png');

  const afterCardState = await gwPage3.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 3000),
    inputs: [...document.querySelectorAll('input')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder, id: e.id })),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
  }));
  dump('C3 AFTER CARD SUBMIT URL', afterCardState.url);
  dump('C3 AFTER CARD SUBMIT BODY', afterCardState.body);
  dump('C3 AFTER CARD SUBMIT INPUTS', afterCardState.inputs);

  // OTP step
  const otpFields = ['otp', 'OTP', 'txtOTP', 'smsOtp', 'otpCode', 'verifyCode', 'authCode'];
  let otpFilled = false;
  for (const fn of otpFields) {
    try {
      const f = gwPage3.locator(`input[name="${fn}"], input[id="${fn}"]`).first();
      if (await f.count() > 0) {
        await f.fill('otp', { timeout: 2000 });
        otpFilled = true;
        console.log('✅ C3: Filled OTP field:', fn);
        break;
      }
    } catch(e) {}
  }
  // Try by placeholder
  if (!otpFilled) {
    try {
      const f = gwPage3.locator('input[placeholder*="OTP"], input[placeholder*="otp"], input[placeholder*="mã"]').first();
      if (await f.count() > 0) {
        await f.fill('otp', { timeout: 2000 });
        console.log('✅ C3: Filled OTP by placeholder');
        otpFilled = true;
      }
    } catch(e) {}
  }

  if (otpFilled) {
    await gwPage3.screenshot({ path: IMG + 'c3_04_otp_filled.png' }).catch(() => {});
    console.log('📸 c3_04_otp_filled.png');

    // Submit OTP
    for (const btnText of ['Xác nhận', 'Tiếp tục', 'Submit', 'Thanh toán', 'TIẾP TỤC']) {
      try {
        const btn = gwPage3.locator(`button:has-text("${btnText}"), input[value="${btnText}"]`).first();
        if (await btn.count() > 0) {
          await btn.click({ timeout: 3000 });
          console.log('✅ C3: Clicked OTP submit:', btnText);
          await gwPage3.waitForTimeout(5000);
          break;
        }
      } catch(e) {}
    }

    await gwPage3.screenshot({ path: IMG + 'c3_05_after_otp.png' }).catch(() => {});
    await gwPage3.screenshot({ path: IMG + 'c3_05_after_otp_full.png', fullPage: true }).catch(() => {});
    console.log('📸 c3_05_after_otp.png');
  }

  await gwPage3.waitForTimeout(3000);
  const c3Final = await gwPage3.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.substring(0, 4000),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    buttons: [...document.querySelectorAll('button')].map(b => b.textContent?.trim()).filter(Boolean),
  }));
  dump('C3 FINAL URL', c3Final.url);
  dump('C3 FINAL HEADINGS', c3Final.headings);
  dump('C3 FINAL BODY', c3Final.body);

  // Also check parent page
  if (gwPopup3) {
    await page.waitForTimeout(2000);
    const parentFinal = await page.evaluate(() => ({
      url: location.href, body: document.body.innerText.substring(0, 3000),
      headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
    }));
    dump('C3 PARENT FINAL URL', parentFinal.url);
    dump('C3 PARENT FINAL BODY', parentFinal.body);
    await shot(page, 'c3_06_parent_final.png');
    await fullShot(page, 'c3_06_parent_final_full.png');
  }

  await page.close().catch(() => {});
  if (gwPopup3 && !gwPopup3.isClosed()) await gwPopup3.close().catch(() => {});
}

// ════════════════════════════════════════════════════════════════
//  CASE 4: Other payment methods — inspect MoMo, VietQR flows
// ════════════════════════════════════════════════════════════════
async function case4_other_methods(browser) {
  console.log('\n\n╔══ CASE 4: Other PTTT — MoMo, VietQR ══╗');
  const page = await goToPayment(browser, 'C4');
  if (!page.url().includes('/payment')) { console.log('C4: Failed to reach payment'); await page.close(); return; }

  await fullShot(page, 'c4_01_payment_page.png');

  // Click "Xem thêm" to see all payment methods
  try {
    await page.locator('button:has-text("Xem thêm")').click({ timeout: 3000 });
    await page.waitForTimeout(1000);
    await shot(page, 'c4_02_xem_them_expanded.png');
    await fullShot(page, 'c4_02_xem_them_full.png');
    const allMethods = await page.evaluate(() => {
      const radios = [...document.querySelectorAll('input[type="radio"]')].map(r => ({ value: r.value, checked: r.checked }));
      const methodBtns = [...document.querySelectorAll('button')].filter(b => {
        const val = b.closest('[data-value]')?.dataset?.value || '';
        return val || b.textContent.trim();
      }).map(b => b.textContent?.trim()).filter(Boolean);
      return { radios, allText: document.body.innerText.substring(0, 3000) };
    });
    dump('C4 ALL METHODS AFTER XEM THEM', allMethods.allText.substring(0, 2000));
    dump('C4 ALL RADIOS', allMethods.radios);
  } catch(e) { console.log('C4: Xem thêm error:', e.message); }

  // Test MoMo
  console.log('\nC4: Testing MoMo...');
  const momoRadio = page.locator('input[value="MOMO-Online"]');
  if (await momoRadio.count() > 0) {
    await momoRadio.click({ force: true });
    await page.waitForTimeout(500);
    await shot(page, 'c4_03_momo_selected.png');

    // Check if extra field (phone) appears for MoMo
    const momoState = await page.evaluate(() => ({
      body: document.body.innerText.substring(0, 2000),
      inputs: [...document.querySelectorAll('input:not([type="radio"])')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder })),
    }));
    dump('C4 MOMO STATE', momoState);

    // Click Thanh toán for MoMo
    const popupM = page.waitForEvent('popup', { timeout: 10000 }).catch(() => null);
    await page.locator('button[type="submit"]').filter({ hasText: 'Thanh toán' }).click({ force: true, timeout: 5000 }).catch(() =>
      page.evaluate(() => [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Thanh toán'))?.click())
    );
    const mpop = await popupM;
    if (mpop) {
      await mpop.setViewportSize({ width: 1440, height: 900 });
      await mpop.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
      await mpop.waitForTimeout(2000);
      await mpop.screenshot({ path: IMG + 'c4_04_momo_gateway.png' }).catch(() => {});
      await mpop.screenshot({ path: IMG + 'c4_04_momo_gateway_full.png', fullPage: true }).catch(() => {});
      const mdata = await mpop.evaluate(() => ({
        url: location.href, title: document.title,
        body: document.body.innerText.substring(0, 2000),
        headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
      }));
      dump('C4 MOMO GATEWAY URL', mdata.url);
      dump('C4 MOMO GATEWAY BODY', mdata.body);
      await mpop.close().catch(() => {});
    } else {
      await page.waitForTimeout(3000);
      await shot(page, 'c4_04_momo_inline.png');
      const mbody = await page.evaluate(() => ({ url: location.href, body: document.body.innerText.substring(0, 2000) }));
      dump('C4 MOMO INLINE', mbody.url);
      dump('C4 MOMO INLINE BODY', mbody.body);
      await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(2000);
    }
  }

  // Navigate back and test VietQR
  const page2 = await goToPayment(browser, 'C4-VIETQR');
  if (page2.url().includes('/payment')) {
    console.log('\nC4: Testing VietQR...');
    const vqrRadio = page2.locator('input[value="VIETQR-Online"]');
    if (await vqrRadio.count() > 0) {
      await vqrRadio.click({ force: true });
      await page2.waitForTimeout(500);
      await shot(page2, 'c4_05_vietqr_selected.png');

      const vqrState = await page2.evaluate(() => ({
        body: document.body.innerText.substring(0, 2000),
        inputs: [...document.querySelectorAll('input:not([type="radio"])')].map(e => ({ name: e.name, type: e.type, placeholder: e.placeholder })),
      }));
      dump('C4 VIETQR STATE', vqrState);

      const popupVQ = page2.waitForEvent('popup', { timeout: 10000 }).catch(() => null);
      await page2.locator('button[type="submit"]').filter({ hasText: 'Thanh toán' }).click({ force: true, timeout: 5000 }).catch(() =>
        page2.evaluate(() => [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Thanh toán'))?.click())
      );
      const vqpop = await popupVQ;
      if (vqpop) {
        await vqpop.setViewportSize({ width: 1440, height: 900 });
        await vqpop.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
        await vqpop.waitForTimeout(2000);
        await vqpop.screenshot({ path: IMG + 'c4_06_vietqr_gateway.png' }).catch(() => {});
        await vqpop.screenshot({ path: IMG + 'c4_06_vietqr_gateway_full.png', fullPage: true }).catch(() => {});
        const vqdata = await vqpop.evaluate(() => ({
          url: location.href, title: document.title,
          body: document.body.innerText.substring(0, 2000),
          headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.innerText?.trim()).filter(Boolean),
        }));
        dump('C4 VIETQR GATEWAY URL', vqdata.url);
        dump('C4 VIETQR GATEWAY BODY', vqdata.body);
        await vqpop.close().catch(() => {});
      } else {
        await page2.waitForTimeout(3000);
        await shot(page2, 'c4_06_vietqr_inline.png');
        const vbody = await page2.evaluate(() => ({ url: location.href, body: document.body.innerText.substring(0, 2000) }));
        dump('C4 VIETQR INLINE URL', vbody.url);
        dump('C4 VIETQR INLINE BODY', vbody.body);
      }
    }
    await page2.close();
  }

  await page.close().catch(() => {});
}

// ════════════════════════════════════════════════════════════════
//  MAIN
// ════════════════════════════════════════════════════════════════
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    await case1_COD(browser);
    await case2_ATM_cancel(browser);
    await case3_ATM_success(browser);
    await case4_other_methods(browser);
  } finally {
    await browser.close();
    console.log('\n\n✅ All cases done!');
  }
})();
