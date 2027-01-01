import { chromium } from 'playwright';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';
const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'artifacts/qa-e2e/000-baseline');

fs.mkdirSync(OUT_DIR, { recursive: true });

function readEnvValue(key) {
  if (process.env[key]) return process.env[key];
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return null;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const k = line.slice(0, eqIdx).trim();
    if (k === key) {
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      return val;
    }
  }
  return null;
}

function signTableCode(tableCode, secret) {
  return crypto.createHmac('sha256', secret).update(tableCode, 'utf8').digest('hex');
}

function attachCollectors(page, runtimeLog) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      runtimeLog.consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    runtimeLog.pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      runtimeLog.httpErrors.push({
        status: res.status(),
        method: res.request().method(),
        url: res.url().replace(/sig=[0-9a-fA-F]+/g, 'sig=<REDACTED>'),
      });
    }
  });
}

async function discoverActiveTable(secret) {
  const candidates = ['TB-B02', 'b61cb733a81d40a9891c', 'd9321973937a49b48474', 'T01', 'B02'];
  for (const code of candidates) {
    const sig = signTableCode(code, secret);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/public/tables/${encodeURIComponent(code)}/session-state`,
      );
      if (res.ok) {
        const body = await res.json().catch(() => null);
        const info = body?.data || body || null;
        if (info && info.tableInfo?.status !== 'INACTIVE') {
          return { code, sig, tableInfo: info };
        }
      }
    } catch {
      // try next candidate
    }
  }
  return { code: 'TB-B02', sig: signTableCode('TB-B02', secret), tableInfo: null };
}

async function run() {
  const qrSecret = readEnvValue('QR_SIGNING_SECRET');
  if (!qrSecret) {
    console.error('ERROR: QR_SIGNING_SECRET not found in environment or .env');
    process.exit(1);
  }

  const activeTable = await discoverActiveTable(qrSecret);
  const browser = await chromium.launch({ headless: true });
  const results = {
    executedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    apiBaseUrl: API_BASE_URL,
    tableDiscovered: activeTable.code,
    cases: {},
  };

  // -----------------------------------------------------------------
  // TC-000-001: Scan valid table QR -> SCR-05 shows table, menu, VI/EN
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-001';
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const log = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(page, log);

    const url = `${BASE_URL}/${activeTable.code}/menu?sig=${activeTable.sig}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    const bodyText = await page.locator('body').innerText();
    const dishAddButtons = await page
      .locator('button[aria-label^="Thêm "], button[aria-label^="Chọn tùy chọn "]')
      .count();
    const headingVisible = await page
      .locator('#qros-menu-heading, h2:has-text("DANH SÁCH MÓN")')
      .first()
      .isVisible()
      .catch(() => false);
    const headerTableVisible =
      bodyText.includes(activeTable.code) ||
      bodyText.includes(`Bàn ${activeTable.code}`) ||
      bodyText.includes('B02') ||
      (activeTable.tableInfo?.tableInfo?.tableNumber
        ? bodyText.includes(String(activeTable.tableInfo.tableInfo.tableNumber))
        : false);

    // Check language switcher VI/EN on SCR-05 and verify clicking actually translates UI
    const langControls = await page
      .locator(
        '[data-testid="language-toggle-btn"], button:has-text("VI"), button:has-text("EN"), select[aria-label*="ngôn ngữ" i], [aria-label*="language" i], [aria-label*="ngôn ngữ" i]',
      )
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const style = window.getComputedStyle(el);
            return style.display !== 'none' && style.visibility !== 'hidden';
          })
          .map((el) => ({
            tag: el.tagName,
            text: el.innerText?.trim(),
            ariaLabel: el.getAttribute('aria-label'),
          })),
      );

    let switchedToEnglish = false;
    let switchedBackToVi = false;
    const langBtn = page.locator('[data-testid="language-toggle-btn"]').first();
    if ((await langBtn.count()) > 0 && (await langBtn.isVisible())) {
      await langBtn.click();
      await page.waitForTimeout(300);
      const enBody = await page.locator('body').innerText();
      switchedToEnglish = enBody.includes('MENU') && enBody.includes('Table');
      await langBtn.click();
      await page.waitForTimeout(300);
      const viBody = await page.locator('body').innerText();
      switchedBackToVi = viBody.includes('DANH SÁCH MÓN') && viBody.includes('Bàn');
    }

    const shot = 'artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png';
    await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: true });

    const passedAll =
      headingVisible &&
      dishAddButtons > 0 &&
      headerTableVisible &&
      langControls.length > 0 &&
      switchedToEnglish &&
      switchedBackToVi;
    results.cases[tcId] = {
      status: passedAll ? 'PASS' : 'FAIL',
      viewport: '390x844',
      screenshot: shot,
      observations: {
        tableRendered: headerTableVisible,
        menuHeadingVisible: headingVisible,
        dishActionButtonCount: dishAddButtons,
        langSwitcherControlsFound: langControls,
        switchedToEnglish,
        switchedBackToVi,
        pageErrors: log.pageErrors,
        httpErrors: log.httpErrors,
      },
      summary: passedAll
        ? 'SCR-05 renders table, menu items, and VI/EN toggle that switches UI cleanly VI <-> EN.'
        : `SCR-05 check failed: table=${headerTableVisible}, dishes=${dishAddButtons}, langControls=${langControls.length}, toEN=${switchedToEnglish}, toVI=${switchedBackToVi}.`,
    };
    await ctx.close();
  }

  // -----------------------------------------------------------------
  // TC-000-002: Tampered QR -> disable ordering & show contact-staff notice
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-002';
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const log = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(page, log);

    const url = `${BASE_URL}/${activeTable.code}/menu?sig=${'0'.repeat(64)}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    const bodyTextOnLoad = await page.locator('body').innerText();
    const enabledAddCountOnLoad = await page
      .locator(
        'button[aria-label^="Thêm "]:not([disabled]), button[aria-label^="Chọn tùy chọn "]:not([disabled])',
      )
      .count();
    const hasNoticeOnLoad =
      /liên hệ nhân viên|không hợp lệ|chữ ký|mã qr|tạm ngưng|hết hạn/i.test(bodyTextOnLoad);

    // Also probe what happens when attempting to submit an order with tampered sig
    let submitRejectedNotice = null;
    const simpleAddBtn = page.locator('button[aria-label^="Thêm "]:not([disabled])').first();
    if ((await simpleAddBtn.count()) > 0) {
      await simpleAddBtn.click();
      await page.waitForTimeout(400);
      const cartBtn = page.locator('button:has-text("Giỏ hàng"), button:has-text("Xem giỏ"), [aria-label*="giỏ" i]').first();
      if (await cartBtn.isVisible().catch(() => false)) {
        await cartBtn.click();
        await page.waitForTimeout(400);
        const submitBtn = page.locator('button:has-text("Gửi đơn"), button:has-text("Đặt món"), button:has-text("Xác nhận đặt")').first();
        if (await submitBtn.isVisible().catch(() => false)) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
          submitRejectedNotice = await page.locator('body').innerText();
        }
      }
    }

    const hasRejectedModalText = Boolean(
      submitRejectedNotice && /không hợp lệ|chữ ký|mã qr|liên hệ nhân viên/i.test(submitRejectedNotice),
    );

    const shot = 'artifacts/qa-e2e/000-baseline/tc-000-002-invalid-qr.png';
    await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: true });

    const passed = enabledAddCountOnLoad === 0 && hasNoticeOnLoad;
    results.cases[tcId] = {
      status: passed ? 'PASS' : 'FAIL',
      viewport: '390x844',
      screenshot: shot,
      observations: {
        enabledAddButtonCountOnLoad: enabledAddCountOnLoad,
        hasNoticeOnLoad,
        orderSubmitBlockedWithErrorModal: hasRejectedModalText,
        httpErrors: log.httpErrors,
      },
      summary: passed
        ? 'Tampered QR blocks ordering upfront and displays staff-contact/invalid-QR notice.'
        : `On load with tampered sig, ordering controls stay enabled (enabledAddButtonCountOnLoad=${enabledAddCountOnLoad}, hasNoticeOnLoad=${hasNoticeOnLoad}); backend only blocks later at POST /start-session on submit (orderSubmitBlockedWithErrorModal=${hasRejectedModalText}).`,
    };
    await ctx.close();
  }

  // -----------------------------------------------------------------
  // TC-000-003: Error / Offline / 404 routes -> SCR-08, SCR-07, SCR-09
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-003';
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const log = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(page, log);

    const routes = [
      { route: '/offline', shot: 'artifacts/qa-e2e/000-baseline/tc-000-003-offline.png', label: 'SCR-08' },
      { route: '/qa-khong-ton-tai-404', shot: 'artifacts/qa-e2e/000-baseline/tc-000-003-404.png', label: 'SCR-07' },
      { route: '/error/500', shot: 'artifacts/qa-e2e/000-baseline/tc-000-003-500.png', label: 'SCR-09' },
    ];
    const checks = [];

    for (const r of routes) {
      await page.goto(`${BASE_URL}${r.route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const text = await page.locator('body').innerText();
      const actionCount = await page
        .locator('button, a')
        .filter({ hasText: /thử lại|trang chủ|quay về|retry|home/i })
        .count();
      await page.screenshot({ path: path.join(ROOT_DIR, r.shot), fullPage: true });
      checks.push({
        screen: r.label,
        route: r.route,
        screenshot: r.shot,
        hasContent: text.trim().length > 20,
        retryOrHomeActions: actionCount,
        textSnippet: text.replace(/\s+/g, ' ').trim().slice(0, 160),
      });
    }

    const passed =
      log.pageErrors.length === 0 &&
      checks.every((c) => c.hasContent && c.retryOrHomeActions > 0);
    results.cases[tcId] = {
      status: passed ? 'PASS' : 'FAIL',
      viewport: '390x844',
      screenshot: checks.map((c) => c.screenshot),
      observations: {
        checks,
        pageErrors: log.pageErrors,
      },
      summary: passed
        ? 'SCR-08 (/offline), SCR-07 (404), and SCR-09 (/error/500) all render friendly UI with retry/home actions and 0 crashes.'
        : 'One or more system error pages missed content, action controls, or raised page errors.',
    };
    await ctx.close();
  }

  // -----------------------------------------------------------------
  // TC-000-004: Role login redirects -> CHEF(/admin/kitchen), STAFF/CASHIER(/admin/tables), MANAGER(/admin/dashboard)
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-004';
    const roles = [
      {
        role: 'CHEF',
        email: process.env.AUDIT_CHEF_EMAIL || 'chef@gmail.com',
        password: process.env.AUDIT_CHEF_PASSWORD || 'chef123',
        expectedPath: '/admin/kitchen',
      },
      {
        role: 'STAFF',
        email: process.env.AUDIT_STAFF_EMAIL || 'staff@gmail.com',
        password: process.env.AUDIT_STAFF_PASSWORD || 'staff123',
        expectedPath: '/admin/tables',
      },
      {
        role: 'CASHIER',
        email: process.env.AUDIT_CASHIER_EMAIL || 'cashier@gmail.com',
        password: process.env.AUDIT_CASHIER_PASSWORD || 'cashier123',
        expectedPath: '/admin/tables',
      },
      {
        role: 'MANAGER',
        email: process.env.AUDIT_MANAGER_EMAIL || 'manager@gmail.com',
        password: process.env.AUDIT_MANAGER_PASSWORD || 'manager123',
        expectedPath: '/admin/dashboard',
      },
    ];

    const roleChecks = [];
    const shots = [];

    for (const item of roles) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      let loginStatus = null;
      page.on('response', (res) => {
        if (res.url().includes('/api/v1/auth/login')) {
          loginStatus = res.status();
        }
      });

      await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', item.email);
      await page.fill('input[type="password"]', item.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1800);

      const currentUrl = page.url();
      const currentPath = new URL(currentUrl).pathname;
      const shot = `artifacts/qa-e2e/000-baseline/tc-000-004-redirect-${item.role.toLowerCase()}.png`;
      await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: false });
      shots.push(shot);

      roleChecks.push({
        role: item.role,
        loginHttpStatus: loginStatus,
        expectedPath: item.expectedPath,
        actualPath: currentPath,
        matched: loginStatus === 200 && currentPath === item.expectedPath,
        screenshot: shot,
      });
      await ctx.close();
    }

    const allMatched = roleChecks.every((r) => r.matched);
    const anyAuthSucceededWrongRoute = roleChecks.some(
      (r) => r.loginHttpStatus === 200 && r.actualPath !== r.expectedPath,
    );
    const anyMissingSeed = roleChecks.some((r) => r.loginHttpStatus && r.loginHttpStatus >= 400);

    let status = 'FAIL';
    if (allMatched) status = 'PASS';
    else if (!anyAuthSucceededWrongRoute && anyMissingSeed) status = 'BLOCKED';

    results.cases[tcId] = {
      status,
      viewport: '1440x900',
      screenshot: shots,
      observations: { roleChecks },
      summary:
        status === 'PASS'
          ? 'All 4 staff roles authenticated cleanly and redirected to their exact role-specific landing pages.'
          : status === 'BLOCKED'
            ? 'One or more role accounts failed authentication (not seeded in local DB) while authenticated roles redirected properly.'
            : 'An authenticated role redirected to an unexpected path.',
    };
  }

  // -----------------------------------------------------------------
  // TC-000-015: Dish options modal -> select topping/size, update price, save flavor note
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-015';
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const log = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(page, log);

    await page.goto(`${BASE_URL}/${activeTable.code}/menu?sig=${activeTable.sig}`, {
      waitUntil: 'networkidle',
    });
    await page.waitForTimeout(800);

    const optBtn = page.locator('button[aria-label^="Chọn tùy chọn "]').first();
    const hasOptDish = (await optBtn.count()) > 0;

    if (!hasOptDish) {
      const shot = 'artifacts/qa-e2e/000-baseline/tc-000-015-no-options-dish.png';
      await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: true });
      results.cases[tcId] = {
        status: 'BLOCKED',
        viewport: '390x844',
        screenshot: shot,
        observations: { hasOptionDish: false },
        summary: 'No dish with size/topping options found in active local menu (`TD-MENU-02` missing).',
      };
    } else {
      const dishLabel = await optBtn.getAttribute('aria-label');
      await optBtn.click();
      await page.waitForTimeout(500);

      const modal = page.locator('[role="dialog"]').last();
      const modalVisible = await modal.isVisible().catch(() => false);
      const confirmBtn = modal.locator('button:has-text("Thêm vào giỏ"), button:has-text("Xác nhận")').first();
      const subtotalLoc = modal.locator('text=TẠM TÍNH').locator('xpath=following-sibling::*[1]');
      const priceBefore = (await subtotalLoc.innerText().catch(() => '')).trim();

      // Click checkbox/radio option inside modal (prefer topping checkbox with extraPrice > 0)
      const optionButtons = modal.locator('button[role="checkbox"], button[role="radio"]');
      const optCount = await optionButtons.count();
      let selectedOptName = null;
      let priceAfter = priceBefore;

      for (let i = 0; i < optCount; i++) {
        const b = optionButtons.nth(i);
        const txt = (await b.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
        await b.click().catch(() => {});
        await page.waitForTimeout(200);
        const nowPrice = (await subtotalLoc.innerText().catch(() => '')).trim();
        if (nowPrice && nowPrice !== priceBefore) {
          selectedOptName = txt;
          priceAfter = nowPrice;
          break;
        }
        if (!selectedOptName) {
          selectedOptName = txt;
          priceAfter = nowPrice;
        }
      }

      const shotModal = 'artifacts/qa-e2e/000-baseline/tc-000-015-options-modal.png';
      await page.screenshot({ path: path.join(ROOT_DIR, shotModal), fullPage: false });

      // Check note inside options modal OR after adding to cart
      let noteInModal = await modal.locator('input, textarea').count();
      let noteSavedInCart = false;
      const shotCart = 'artifacts/qa-e2e/000-baseline/tc-000-015-cart-note.png';

      if (await confirmBtn.isVisible().catch(() => false)) {
        await confirmBtn.click();
        await page.waitForTimeout(500);
        const openCartBtn = page
          .locator('button:has-text("Giỏ hàng"), button:has-text("Xem giỏ"), [aria-label*="giỏ" i]')
          .first();
        if (await openCartBtn.isVisible().catch(() => false)) {
          await openCartBtn.click();
          await page.waitForTimeout(500);
          const noteInput = page
            .locator('input[placeholder*="Ghi chú"], textarea[placeholder*="Ghi chú"]')
            .first();
          if (await noteInput.isVisible().catch(() => false)) {
            await noteInput.fill('Ít cay, không hành');
            await page.waitForTimeout(250);
            noteSavedInCart = (await noteInput.inputValue()) === 'Ít cay, không hành';
            await page.screenshot({ path: path.join(ROOT_DIR, shotCart), fullPage: false });
          }
        }
      }

      const passed =
        modalVisible &&
        priceBefore.length > 0 &&
        priceAfter !== priceBefore &&
        noteSavedInCart;
      results.cases[tcId] = {
        status: passed ? 'PASS' : 'FAIL',
        viewport: '390x844',
        screenshot: noteSavedInCart ? [shotModal, shotCart] : shotModal,
        observations: {
          dishLabel,
          modalVisible,
          selectedOption: selectedOptName,
          priceBefore,
          priceAfter,
          priceChanged: priceAfter !== priceBefore,
          noteInputCountInOptionsModal: noteInModal,
          noteSavedInCartModal: noteSavedInCart,
        },
        summary: passed
          ? `Options modal opened, selected '${selectedOptName}', subtotal updated (${priceBefore} -> ${priceAfter}), and flavor note saved in cart modal.`
          : `Options modal check: modalVisible=${modalVisible}, priceBefore=${priceBefore}, priceAfter=${priceAfter}, noteSaved=${noteSavedInCart}.`,
      };
    }
    await ctx.close();
  }

  // -----------------------------------------------------------------
  // TC-000-017: Empty category filter -> Empty State + Clear Filters button
  // -----------------------------------------------------------------
  {
    const tcId = 'TC-000-017';
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    const log = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(page, log);

    // Inject one synthetic empty category in-flight (read-only UI test, zero DB write)
    await page.route('**/api/v1/public/catalog*', async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      if (json?.data && Array.isArray(json.data.categories)) {
        json.data.categories.push({ id: 999999, name: 'QA Danh Mục Trống' });
      } else if (Array.isArray(json?.categories)) {
        json.categories.push({ id: 999999, name: 'QA Danh Mục Trống' });
      }
      await route.fulfill({ response, json });
    });

    await page.goto(`${BASE_URL}/${activeTable.code}/menu?sig=${activeTable.sig}`, {
      waitUntil: 'networkidle',
    });
    await page.waitForTimeout(800);

    const searchInputsRemaining = await page
      .locator(
        'input[type="search"], input[placeholder*="Tìm" i], input[placeholder*="Search" i], [role="searchbox"]',
      )
      .count();

    const emptyCategoryChip = page.locator('nav[aria-label] button:has-text("QA Danh Mục Trống")').first();
    const emptyChipFound = (await emptyCategoryChip.count()) > 0;

    let emptyStateVisible = false;
    let clearFilterButtonsAfterFilter = 0;
    let dishesRestoredAfterClear = 0;
    const shot = 'artifacts/qa-e2e/000-baseline/tc-000-017-search-empty.png';

    if (emptyChipFound) {
      await emptyCategoryChip.click();
      await page.waitForTimeout(400);
      emptyStateVisible = await page
        .locator('[data-testid="menu-empty-state"]')
        .isVisible()
        .catch(() => false);
      const clearBtn = page
        .locator('[data-testid="clear-menu-filters-btn"], button:has-text("Xóa bộ lọc")')
        .first();
      clearFilterButtonsAfterFilter = await page
        .locator('[data-testid="clear-menu-filters-btn"], button:has-text("Xóa bộ lọc")')
        .count();

      await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: true });

      if (clearFilterButtonsAfterFilter > 0) {
        await clearBtn.click();
        await page.waitForTimeout(400);
        dishesRestoredAfterClear = await page
          .locator('button[aria-label^="Thêm "], button[aria-label^="Chọn tùy chọn "]')
          .count();
      }
    } else {
      await page.screenshot({ path: path.join(ROOT_DIR, shot), fullPage: true });
    }

    const passed =
      searchInputsRemaining === 0 &&
      emptyChipFound &&
      emptyStateVisible &&
      clearFilterButtonsAfterFilter > 0 &&
      dishesRestoredAfterClear > 0;

    results.cases[tcId] = {
      status: passed ? 'PASS' : 'FAIL',
      viewport: '390x844',
      screenshot: shot,
      observations: {
        searchInputsRemaining,
        emptyChipFound,
        emptyStateVisible,
        clearFilterButtonsAfterFilter,
        dishesRestoredAfterClear,
      },
      summary: passed
        ? `Empty category filter displays Empty State + Clear Filters button (without search bar), and clicking Clear Filters restores ${dishesRestoredAfterClear} dish controls.`
        : `Empty category filter check failed: searchBar=${searchInputsRemaining}, chip=${emptyChipFound}, emptyState=${emptyStateVisible}, clearBtns=${clearFilterButtonsAfterFilter}, restored=${dishesRestoredAfterClear}.`,
    };
    await ctx.close();
  }

  await browser.close();

  const outJson = path.join(OUT_DIR, 'results.json');
  fs.writeFileSync(outJson, JSON.stringify(results, null, 2), 'utf8');

  console.log('\n=== QA E2E BATCH 1 SUMMARY ===');
  for (const [id, data] of Object.entries(results.cases)) {
    console.log(`${id} | ${data.status} | ${data.summary}`);
  }
  console.log(`Saved full JSON & screenshots to ${path.relative(ROOT_DIR, OUT_DIR)}`);
}

run().catch((err) => {
  console.error('Fatal QA E2E error:', err);
  process.exit(1);
});
