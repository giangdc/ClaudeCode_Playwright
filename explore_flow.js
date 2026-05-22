const { chromium } = require('playwright');
const fs = require('fs');

const IMG = 'E:\\AI\\ClaudeCode_Playwright_Demo\\auto-tongdaiwifi\\00_input\\00_input\\';
const URL = 'https://staging.fpt.vn/checkout/register/goi-giga?salechannelcode=tongdaiwifi';

const shot = async (page, name) => {
  await page.screenshot({ path: IMG + name, fullPage: false });
  console.log('📸', name);
};

const fullShot = async (page, name) => {
  await page.screenshot({ path: IMG + name, fullPage: true });
  console.log('📸 [FULL]', name);
};

const dump = (label, data) => {
  console.log('\n══════', label, '══════');
  console.log(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  // ── NAVIGATE ──────────────────────────────────────────────────
  for (let i = 1; i <= 3; i++) {
    try {
      await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(3000);
      break;
    } catch(e) { console.log(`Attempt ${i} failed`); if (i<3) await page.waitForTimeout(2000); }
  }

  // Dismiss cookie
  try { await page.getByRole('button', { name: 'Đồng ý' }).click({ timeout: 3000 }); await page.waitForTimeout(500); } catch(e){}

  await shot(page, 'v2_01_form_initial.png');

  // ── FILL PERSONAL INFO ────────────────────────────────────────
  await page.locator('input[name="full_name"]').fill('Nguyễn Thị Hoa');
  await page.locator('input[name="phone"]').fill('0909123456');
  await page.waitForTimeout(300);

  // ── SELECT PROVINCE: HỒ CHÍ MINH ────────────────────────────
  await page.locator('button').filter({ hasText: 'Chọn tỉnh thành phố' }).click();
  await page.waitForTimeout(1200);
  await shot(page, 'v2_02_province_dropdown.png');
  await page.locator('text=Hồ Chí Minh').first().click();
  await page.waitForTimeout(1200);

  // ── INSPECT: "ĐỊA CHỈ TRƯỚC SÁP NHẬP" ───────────────────────
  // Find and click the "Địa chỉ trước sáp nhập" trigger
  const truocSapNhap = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const el = all.find(e =>
      e.textContent.trim() === 'Địa chỉ trước sáp nhập' ||
      e.innerText?.trim() === 'Địa chỉ trước sáp nhập'
    );
    if (!el) return null;
    return {
      tag: el.tagName,
      className: el.className?.substring(0, 200),
      role: el.getAttribute('role'),
      type: el.type,
      href: el.href,
      parent: el.parentElement?.tagName,
      parentClass: el.parentElement?.className?.substring(0, 150),
      outerHTML: el.outerHTML?.substring(0, 400),
    };
  });
  dump('ĐỊA CHỈ TRƯỚC SÁP NHẬP ELEMENT', truocSapNhap);

  await shot(page, 'v2_03_after_province_selected.png');

  // Click "Địa chỉ trước sáp nhập"
  try {
    // Try to find clickable element
    const trigger = page.locator('text=Địa chỉ trước sáp nhập').first();
    await trigger.click({ timeout: 3000 });
    await page.waitForTimeout(1500);
    await shot(page, 'v2_04_popup_dia_chi_cu_open.png');
    await fullShot(page, 'v2_04_popup_dia_chi_cu_full.png');

    // Capture popup content
    const popupContent = await page.evaluate(() => {
      const dialogs = document.querySelectorAll('[role="dialog"], [data-state="open"], [class*="modal"], [class*="Dialog"], [class*="popup"], [class*="Modal"]');
      const results = [];
      dialogs.forEach(d => {
        results.push({
          role: d.getAttribute('role'),
          dataState: d.getAttribute('data-state'),
          text: d.innerText?.trim().substring(0, 1000),
          className: d.className?.substring(0, 150),
        });
      });
      return results;
    });
    dump('POPUP CONTENT', popupContent);

    // Get all inputs inside popup
    const popupInputs = await page.evaluate(() => {
      const dialogs = document.querySelectorAll('[role="dialog"], [data-state="open"]');
      const results = [];
      dialogs.forEach(d => {
        const inputs = d.querySelectorAll('input, select, textarea, button, [role="combobox"], [role="listbox"]');
        inputs.forEach(el => {
          results.push({
            tag: el.tagName, type: el.type, name: el.name,
            placeholder: el.placeholder, text: el.textContent?.trim().substring(0, 100),
            role: el.getAttribute('role'), className: el.className?.substring(0, 100)
          });
        });
      });
      return results;
    });
    dump('POPUP INPUTS/BUTTONS', popupInputs);

    // Check for dropdowns inside popup (province/district/ward old structure)
    const popupDropdowns = await page.evaluate(() => {
      const dialogs = document.querySelectorAll('[role="dialog"], [data-state="open"]');
      const btns = [];
      dialogs.forEach(d => {
        d.querySelectorAll('button, [role="combobox"]').forEach(b => {
          if (b.textContent.trim()) btns.push({ text: b.textContent.trim().substring(0, 80), className: b.className.substring(0, 100) });
        });
      });
      return btns;
    });
    dump('POPUP DROPDOWNS/BUTTONS', popupDropdowns);

    // Try to interact with popup - click first dropdown if available
    try {
      // Look for province/city dropdown in popup (old structure: Tỉnh → Quận/Huyện → Phường/Xã)
      const firstDropdownInPopup = page.locator('[role="dialog"] button, [data-state="open"] button').first();
      const firstBtnText = await firstDropdownInPopup.textContent({ timeout: 1000 });
      console.log('First button in popup:', firstBtnText?.trim());

      if (firstBtnText && (firstBtnText.includes('Chọn') || firstBtnText.includes('tỉnh') || firstBtnText.includes('thành'))) {
        await firstDropdownInPopup.click();
        await page.waitForTimeout(1000);
        await shot(page, 'v2_05_popup_province_dropdown.png');

        // Get province options in popup
        const popupProvinces = await page.evaluate(() => {
          const vp = document.querySelector('[data-radix-scroll-area-viewport]');
          if (!vp) return [];
          return Array.from(vp.querySelectorAll('*'))
            .filter(e => !e.children.length && e.textContent.trim())
            .map(e => e.textContent.trim())
            .filter(Boolean)
            .slice(0, 20);
        });
        dump('POPUP PROVINCE OPTIONS', popupProvinces);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
      }
    } catch(e) { console.log('Popup dropdown interaction error:', e.message); }

    // Screenshot popup full state
    await shot(page, 'v2_05_popup_state.png');

    // Try to close popup (Escape or X button)
    try {
      const closeBtn = page.locator('[role="dialog"] button[aria-label*="close"], [role="dialog"] button[aria-label*="Close"], [role="dialog"] button[aria-label*="đóng"]').first();
      if (await closeBtn.count() > 0) {
        console.log('Found close button');
      }
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    } catch(e) {}

  } catch(e) {
    console.log('Could not click Địa chỉ trước sáp nhập:', e.message);
  }

  // ── SELECT WARD: PHƯỜNG AN HỘI ĐÔNG ──────────────────────────
  await shot(page, 'v2_06_before_ward.png');
  try {
    const wardBtn = page.locator('button').filter({ hasText: 'Chọn phường/xã' });
    await wardBtn.click({ timeout: 3000 });
    await page.waitForTimeout(1200);
    await shot(page, 'v2_07_ward_dropdown.png');

    // Try to find and click Phường An Hội Đông
    await page.locator('text=Phường An Hội Đông').first().click({ timeout: 3000 });
    await page.waitForTimeout(1000);
    console.log('✅ Selected: Phường An Hội Đông');
  } catch(e) {
    console.log('Ward selection error:', e.message);
    try { await page.keyboard.press('Escape'); } catch(_){}
    // Try fallback: select first available ward
    try {
      await page.locator('button').filter({ hasText: 'Chọn phường/xã' }).click({ timeout: 2000 });
      await page.waitForTimeout(800);
      const wards = await page.evaluate(() => {
        const vp = document.querySelector('[data-radix-scroll-area-viewport]');
        return vp ? Array.from(vp.querySelectorAll('*')).filter(e => !e.children.length && e.textContent.trim()).map(e => e.textContent.trim()).filter(Boolean).slice(0, 5) : [];
      });
      console.log('Available wards:', wards);
      if (wards[0]) { await page.locator(`text=${wards[0]}`).first().click({ timeout:2000 }); }
    } catch(e2) { console.log('Fallback ward failed:', e2.message); }
    await page.waitForTimeout(800);
  }

  // ── SELECT STREET: LÊ ĐỨC THỌ ────────────────────────────────
  try {
    const streetBtn = page.locator('button').filter({ hasText: 'Chọn tên đường' });
    if (await streetBtn.count() > 0) {
      await streetBtn.click({ timeout: 3000 });
      await page.waitForTimeout(1200);
      await shot(page, 'v2_08_street_dropdown.png');

      // Inspect dropdown structure (search box?)
      const dropdownState = await page.evaluate(() => {
        const vp = document.querySelector('[data-radix-scroll-area-viewport]');
        const searchInput = document.querySelector('input[placeholder*="đường"], input[placeholder*="tìm"], input[placeholder*="search"], input[type="search"]');
        // Check for dialog/popover with search
        const dialogs = document.querySelectorAll('[role="dialog"], [data-radix-popper-content-wrapper]');
        const searchInDialog = Array.from(dialogs).map(d => d.querySelector('input')).filter(Boolean)[0];
        return {
          hasScrollViewport: !!vp,
          hasSearchInput: !!searchInput,
          searchInputInfo: searchInput ? { placeholder: searchInput.placeholder, type: searchInput.type } : null,
          hasSearchInDialog: !!searchInDialog,
          searchInDialogInfo: searchInDialog ? { placeholder: searchInDialog.placeholder } : null,
          streets: vp ? Array.from(vp.querySelectorAll('*')).filter(e => !e.children.length && e.textContent.trim().length > 2 && e.textContent.trim().length < 80).map(e => e.textContent.trim()).filter(Boolean).slice(0, 20) : [],
          allInputsOnPage: Array.from(document.querySelectorAll('input')).map(i => ({ placeholder: i.placeholder, type: i.type, className: i.className.substring(0,80) }))
        };
      });
      dump('STREET DROPDOWN STATE', dropdownState);

      // Try to search for "Lê Đức Thọ" if there's a search input
      if (dropdownState.hasSearchInput || dropdownState.hasSearchInDialog) {
        try {
          const searchInput = page.locator('input[placeholder*="đường"], input[placeholder*="tìm"], input[type="search"]').first();
          await searchInput.fill('Lê Đức Thọ');
          await page.waitForTimeout(800);
          await shot(page, 'v2_09_street_search.png');
          const searchResults = await page.evaluate(() => {
            const vp = document.querySelector('[data-radix-scroll-area-viewport]');
            return vp ? Array.from(vp.querySelectorAll('*')).filter(e => !e.children.length && e.textContent.trim()).map(e => e.textContent.trim()).filter(Boolean) : [];
          });
          dump('STREET SEARCH RESULTS', searchResults);
          if (searchResults.length > 0) {
            await page.locator(`text=${searchResults[0]}`).first().click({ timeout: 2000 });
            console.log('✅ Selected street:', searchResults[0]);
          }
        } catch(se) { console.log('Search error:', se.message); }
      } else {
        // No search, pick first available
        if (dropdownState.streets.length > 0) {
          await page.locator(`text=${dropdownState.streets[0]}`).first().click({ timeout: 2000 });
          console.log('✅ Selected street:', dropdownState.streets[0]);
        } else {
          await page.keyboard.press('Escape');
        }
      }
      await page.waitForTimeout(800);
    }
  } catch(e) { console.log('Street error:', e.message); try { await page.keyboard.press('Escape'); } catch(_){} }

  // ── FILL HOUSE NUMBER ─────────────────────────────────────────
  try { await page.locator('input[name="detailAddress"]').fill('12'); } catch(e){}
  try { await page.locator('textarea[name="note"]').fill('Gọi trước khi đến'); } catch(e){}
  await page.waitForTimeout(400);

  // Screenshot filled form
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await shot(page, 'v2_10_form_filled.png');

  // Scroll to bottom to see all
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await shot(page, 'v2_11_form_bottom.png');

  // Get current form state
  const formState = await page.evaluate(() => ({
    bodyText: document.body.innerText,
    inputs: Array.from(document.querySelectorAll('input, textarea')).map(e => ({ name: e.name, value: e.value, placeholder: e.placeholder })),
    buttons: Array.from(document.querySelectorAll('button[type="submit"]')).map(b => b.textContent.trim())
  }));
  dump('FORM STATE BEFORE SUBMIT', formState.bodyText.substring(0, 1500));

  // ── CLICK "TIẾP TỤC" ─────────────────────────────────────────
  console.log('\n🚀 Clicking "Tiếp tục"...');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  try {
    await page.locator('button[type="submit"]').first().click({ timeout: 5000 });
    await page.waitForTimeout(3000);
  } catch(e) { console.log('Submit error:', e.message); }

  // Screenshot immediately after click
  await shot(page, 'v2_12_after_submit_1.png');
  await fullShot(page, 'v2_12_after_submit_full.png');

  // Wait and check for navigation or new content
  await page.waitForTimeout(2000);
  await shot(page, 'v2_13_payment_page.png');
  await fullShot(page, 'v2_13_payment_full.png');

  // Capture payment page data
  const paymentPage = await page.evaluate(() => {
    const url = window.location.href;
    const title = document.title;
    const body = document.body.innerText;

    // All inputs on payment page
    const inputs = Array.from(document.querySelectorAll('input, select, textarea')).map(el => ({
      tag: el.tagName, type: el.type, name: el.name, id: el.id,
      placeholder: el.placeholder, required: el.required, maxlength: el.maxLength,
      label: document.querySelector(`label[for="${el.id}"]`)?.innerText?.trim()
    }));

    // All buttons
    const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'))
      .map(b => ({ text: b.textContent?.trim() || b.value, type: b.type, disabled: b.disabled }))
      .filter(b => b.text);

    // Payment methods
    const paymentMethods = Array.from(document.querySelectorAll('[class*="payment"], [class*="method"], [class*="bank"], input[type="radio"]'))
      .map(e => ({ text: e.textContent?.trim() || e.value, type: e.type, className: e.className.substring(0, 100) }))
      .filter(e => e.text);

    // All labels
    const labels = Array.from(document.querySelectorAll('label, h1, h2, h3, h4'))
      .map(e => e.innerText?.trim()).filter(t => t && t.length < 200);

    // Headings
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4'))
      .map(h => ({ tag: h.tagName, text: h.innerText?.trim() })).filter(h => h.text);

    return { url, title, body: body.substring(0, 5000), inputs, buttons, paymentMethods, labels, headings };
  });

  dump('PAYMENT PAGE URL', paymentPage.url);
  dump('PAYMENT PAGE TITLE', paymentPage.title);
  dump('PAYMENT PAGE HEADINGS', paymentPage.headings);
  dump('PAYMENT PAGE BODY', paymentPage.body);
  dump('PAYMENT PAGE INPUTS', paymentPage.inputs);
  dump('PAYMENT PAGE BUTTONS', paymentPage.buttons);
  dump('PAYMENT METHODS', paymentPage.paymentMethods);

  // If still on step 1, check why
  if (paymentPage.url.includes('register')) {
    console.log('\n⚠ Still on registration page — checking for validation errors...');
    const errors = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('p, span, div'))
        .map(e => e.textContent.trim())
        .filter(t => t.includes('Vui lòng') || t.includes('không hợp lệ') || t.includes('bắt buộc'))
        .filter((v, i, a) => a.indexOf(v) === i);
    });
    dump('VALIDATION ERRORS', errors);
  }

  // Scroll through payment page for more screenshots
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(300);
  await shot(page, 'v2_14_payment_mid.png');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await shot(page, 'v2_15_payment_bottom.png');

  console.log('\n✅ All done!');
  await browser.close();
})();
