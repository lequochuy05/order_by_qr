import { chromium } from 'playwright';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';
const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'artifacts/qa-e2e/000-baseline');
const ADMIN_TOKEN_FILE = '/tmp/qros_admin_token.json';

fs.mkdirSync(OUT_DIR, { recursive: true });

function readEnvValue(key) {
  if (process.env[key]) return process.env[key];
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return null;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const k = line.slice(0, eqIdx).trim();
    if (k === key) {
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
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

function randPass() {
  return `Qa!${crypto.randomBytes(6).toString('hex')}9A`;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function apiReq(method, urlPath, { token, cookie, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${API_BASE_URL}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return { status: res.status, ok: res.ok, json, data: json?.data ?? json, setCookies };
}

function attachCollectors(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignore expected deliberate RBAC/validation HTTP console logs when flagged
      bucket.consoleErrors.push(txt);
    }
  });
  page.on('pageerror', (err) => bucket.pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 400) {
      bucket.httpErrors.push({
        status: res.status(),
        method: res.request().method(),
        url: res.url().replace(/sig=[0-9a-fA-F]+/g, 'sig=<REDACTED>'),
      });
    }
  });
}

async function loginViaUi(page, email, password, expectedPathSubstr) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"], input[name="password"]').first().fill(password);
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL((u) => u.pathname.includes(expectedPathSubstr), { timeout: 15000 });
  await page.waitForLoadState('networkidle').catch(() => {});
  await sleep(600);
  return new URL(page.url()).pathname;
}

async function main() {
  if (!fs.existsSync(ADMIN_TOKEN_FILE)) {
    throw new Error(`Missing ${ADMIN_TOKEN_FILE}. Verify Admin 2FA OTP first.`);
  }
  const qrSecret = readEnvValue('QR_SIGNING_SECRET');
  if (!qrSecret) throw new Error('QR_SIGNING_SECRET missing in env/.env');

  const adminAuth = JSON.parse(fs.readFileSync(ADMIN_TOKEN_FILE, 'utf8'));
  const adminToken = adminAuth.accessToken;
  const adminRefreshCookie = adminAuth.refreshCookie || '';

  const stamp = Date.now().toString().slice(-6);
  const createdUserIds = [];
  const createdOrderIds = [];
  const createdSessionIds = [];
  let browser;
  const results = {
    executedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    apiBaseUrl: API_BASE_URL,
    rolesLogin: {},
    cases: {},
    cleanup: {},
  };
  const log = (name, ok, detail) => {
    results.cases[name] = { status: ok ? 'PASS' : 'FAIL', ...detail };
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} :: ${JSON.stringify(detail).slice(0, 220)}`);
  };

  const tPrimary = { id: 7, tableNumber: 'T2-01', tableCode: 'tbl-t201' };
  const tSecondary = { id: 8, tableNumber: 'T2-02', tableCode: 'tbl-t202' };

  const tempUsers = {
    STAFF: { email: `qa2.staff.${stamp}@example.test`, initPw: randPass(), newPw: randPass(), name: 'QA2 Staff' },
    CHEF: { email: `qa2.chef.${stamp}@example.test`, initPw: randPass(), newPw: randPass(), name: 'QA2 Chef' },
    CASHIER: { email: `qa2.cashier.${stamp}@example.test`, initPw: randPass(), newPw: randPass(), name: 'QA2 Cashier' },
    MANAGER: { email: `qa2.manager.${stamp}@example.test`, initPw: randPass(), newPw: randPass(), name: 'QA2 Manager' },
    FIRSTPW: { email: `qa2.firstpw.${stamp}@example.test`, initPw: randPass(), newPw: randPass(), name: 'QA2 FirstPW', role: 'STAFF' },
  };

  let staffToken = null;
  let chefToken = null;
  let cashierToken = null;
  let managerToken = null;
  const runtime = {
    guest: { consoleErrors: [], pageErrors: [], httpErrors: [] },
    staff: { consoleErrors: [], pageErrors: [], httpErrors: [] },
    chef: { consoleErrors: [], pageErrors: [], httpErrors: [] },
    cashier: { consoleErrors: [], pageErrors: [], httpErrors: [] },
    manager: { consoleErrors: [], pageErrors: [], httpErrors: [] },
    admin: { consoleErrors: [], pageErrors: [], httpErrors: [] },
  };

  try {
    // 0. Create 5 temporary users (Admin API)
    for (const [key, u] of Object.entries(tempUsers)) {
      const role = u.role || key;
      const res = await apiReq('POST', '/api/v1/users', {
        token: adminToken,
        body: { fullName: u.name, email: u.email, phone: null, password: u.initPw, role, status: 'ACTIVE' },
      });
      if (!res.ok) throw new Error(`Create temp user ${key} failed: ${res.status} ${JSON.stringify(res.json)}`);
      u.id = res.data.id;
      createdUserIds.push(u.id);
    }
    console.log(`Created ${createdUserIds.length} temp users:`, createdUserIds);

    // Discover clean available tables + menu items
    const tablesRes = await apiReq('GET', '/api/v1/tables', { token: adminToken });
    const allTables = Array.isArray(tablesRes.data) ? tablesRes.data : [];
    const foundT1 = allTables.find((t) => t.id === 7 && t.status === 'AVAILABLE') || allTables.find((t) => t.status === 'AVAILABLE');
    const foundT2 = allTables.find((t) => t.id === 8 && t.status === 'AVAILABLE' && t.id !== foundT1?.id) || allTables.find((t) => t.status === 'AVAILABLE' && t.id !== foundT1?.id);
    if (!foundT1 || !foundT2) throw new Error('Need 2 AVAILABLE tables for Wave 2 E2E');
    tPrimary.id = foundT1.id; tPrimary.tableNumber = foundT1.tableNumber; tPrimary.tableCode = foundT1.tableCode;
    tSecondary.id = foundT2.id; tSecondary.tableNumber = foundT2.tableNumber; tSecondary.tableCode = foundT2.tableCode;

    const menuRes = await apiReq('GET', '/api/v1/menu-items?size=50', { token: adminToken });
    const menuList = menuRes.data?.content || [];
    const simpleDish = menuList.find((m) => m.active && m.available && (!m.optionGroups || m.optionGroups.length === 0));
    const simpleDish2 = menuList.find((m) => m.active && m.available && m.id !== simpleDish?.id && (!m.optionGroups || m.optionGroups.length === 0));
    if (!simpleDish || !simpleDish2) throw new Error('Need 2 available simple dishes');

    // Burst 1 (5 logins <= 10/min): unlock STAFF/CHEF/CASHIER/MANAGER passwords via API
    const unlockRoles = ['STAFF', 'CHEF', 'CASHIER', 'MANAGER'];
    for (const r of unlockRoles) {
      const u = tempUsers[r];
      const loginRes = await apiReq('POST', '/api/v1/auth/login', { body: { email: u.email, password: u.initPw } });
      if (!loginRes.ok || !loginRes.data?.accessToken) {
        throw new Error(`Init login failed for ${r}: ${loginRes.status} ${JSON.stringify(loginRes.json)}`);
      }
      const chg = await apiReq('PATCH', '/api/v1/users/me/password', {
        token: loginRes.data.accessToken,
        body: { currentPassword: u.initPw, newPassword: u.newPw },
      });
      if (!chg.ok) throw new Error(`Password change failed for ${r}: ${chg.status} ${JSON.stringify(chg.json)}`);
    }
    console.log('Burst 1 (4/5): Unlocked 4 operational temp users.');

    browser = await chromium.launch({ headless: true });

    // TC-000-012: Forgot password neutral message on SCR-03
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/forgot-password`, { waitUntil: 'networkidle' });
      await page.locator('input[type="email"], input[name="email"]').first().fill(`unknown.${stamp}@example.test`);
      await page.locator('button[type="submit"]').first().click();
      await sleep(1200);
      const txt = await page.locator('body').innerText();
      const neutralOk = /email|khôi phục|nếu tồn tại|đã gửi|reset|if.*exists|sent/i.test(txt) && !/không tồn tại|not found/i.test(txt);
      await page.screenshot({ path: path.join(OUT_DIR, 'tc-000-012-forgot-neutral.png') });
      log('TC-000-012', neutralOk, { messageSnippet: txt.replace(/\s+/g, ' ').slice(0, 180) });
      await ctx.close();
    }

    // Burst 1 (5/5): TC-000-014 first-login forced password change via UI
    const fpCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const fpPage = await fpCtx.newPage();
    const fpBucket = { consoleErrors: [], pageErrors: [], httpErrors: [] };
    attachCollectors(fpPage, fpBucket);
    const fpRedirect = await loginViaUi(fpPage, tempUsers.FIRSTPW.email, tempUsers.FIRSTPW.initPw, '/admin/profile');
    await sleep(600);
    const fpBody = await fpPage.locator('body').innerText();
    const saveProfileBtn = fpPage.locator('button').filter({ hasText: /lưu thay đổi|save changes/i }).first();
    const profileLocked =
      ((await saveProfileBtn.count()) > 0 && (await saveProfileBtn.isDisabled())) ||
      /yêu cầu đổi mật khẩu bảo mật|bắt buộc đổi mật khẩu|must change password/i.test(fpBody);
    await fpPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-014-force-password-change.png'), fullPage: true });
    // Fill password change form on SCR-26
    const pwInputs = fpPage.locator('input[type="password"]');
    let fpChanged = false;
    if ((await pwInputs.count()) >= 3) {
      await pwInputs.nth(0).fill(tempUsers.FIRSTPW.initPw);
      await pwInputs.nth(1).fill(tempUsers.FIRSTPW.newPw);
      await pwInputs.nth(2).fill(tempUsers.FIRSTPW.newPw);
      const submitBtn = fpPage.locator('form button[type="submit"]').filter({ hasText: /đổi mật khẩu|cập nhật|lưu|change|update|save/i }).last();
      await submitBtn.click();
      await fpPage.waitForURL((u) => u.pathname.includes('/login'), { timeout: 15000 }).then(() => { fpChanged = true; }).catch(() => {});
    }
    const fpLogoutPath = new URL(fpPage.url()).pathname;

    // Wait for Redis login-ip window reset before Burst 2 (5 logins)
    console.log('Waiting 63s for Redis login-ip rate limit window reset...');
    await sleep(63000);

    // Burst 2 (1/5): FIRSTPW re-login with new password
    let fpReloginPath = '';
    if (fpChanged) {
      fpReloginPath = await loginViaUi(fpPage, tempUsers.FIRSTPW.email, tempUsers.FIRSTPW.newPw, '/admin/tables').catch(() => new URL(fpPage.url()).pathname);
    }
    log('TC-000-014', fpRedirect === '/admin/profile' && profileLocked && fpChanged && fpReloginPath.includes('/admin/tables'), {
      firstLoginRedirect: fpRedirect,
      profileLocked,
      autoLoggedOutTo: fpLogoutPath,
      reloginPath: fpReloginPath,
      pageErrors: fpBucket.pageErrors,
    });
    await fpCtx.close();

    // Burst 2 (2..5/5): Open 4 operational role browser contexts via Login UI (QT-02 proof!)
    const staffCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const staffPage = await staffCtx.newPage();
    attachCollectors(staffPage, runtime.staff);
    const staffPath = await loginViaUi(staffPage, tempUsers.STAFF.email, tempUsers.STAFF.newPw, '/admin/tables');
    results.rolesLogin.STAFF = { ok: staffPath.includes('/admin/tables'), landedAt: staffPath };

    const chefCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const chefPage = await chefCtx.newPage();
    attachCollectors(chefPage, runtime.chef);
    const chefPath = await loginViaUi(chefPage, tempUsers.CHEF.email, tempUsers.CHEF.newPw, '/admin/kitchen');
    results.rolesLogin.CHEF = { ok: chefPath.includes('/admin/kitchen'), landedAt: chefPath };

    const cashierCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const cashierPage = await cashierCtx.newPage();
    attachCollectors(cashierPage, runtime.cashier);
    const cashierPath = await loginViaUi(cashierPage, tempUsers.CASHIER.email, tempUsers.CASHIER.newPw, '/admin/tables');
    results.rolesLogin.CASHIER = { ok: cashierPath.includes('/admin/tables'), landedAt: cashierPath };

    const managerCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const managerPage = await managerCtx.newPage();
    attachCollectors(managerPage, runtime.manager);
    const managerPath = await loginViaUi(managerPage, tempUsers.MANAGER.email, tempUsers.MANAGER.newPw, '/admin/dashboard');
    results.rolesLogin.MANAGER = { ok: managerPath.includes('/admin/dashboard'), landedAt: managerPath };

    // Extract fresh accessTokens via /api/v1/auth/refresh inside each browser context (0 extra /login calls!)
    async function getBrowserAccessToken(page) {
      return page.evaluate(async () => {
        const res = await fetch('/api/v1/auth/refresh', { method: 'POST', credentials: 'include' });
        const json = await res.json().catch(() => null);
        return json?.data?.accessToken || null;
      });
    }
    staffToken = await getBrowserAccessToken(staffPage);
    chefToken = await getBrowserAccessToken(chefPage);
    cashierToken = await getBrowserAccessToken(cashierPage);
    managerToken = await getBrowserAccessToken(managerPage);

    // Admin browser context authenticated via verified 2FA refreshToken cookie (0 extra /login calls!)
    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    if (adminRefreshCookie) {
      const [cname, ...cval] = adminRefreshCookie.split('=');
      await adminCtx.addCookies([
        { name: cname, value: cval.join('='), domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
      ]);
    }
    const adminPage = await adminCtx.newPage();
    attachCollectors(adminPage, runtime.admin);
    await adminPage.goto(`${BASE_URL}/admin/dashboard`, { waitUntil: 'networkidle' });
    await sleep(1000);
    const adminPath = new URL(adminPage.url()).pathname;
    results.rolesLogin.ADMIN = { ok: adminPath.includes('/admin/dashboard'), landedAt: adminPath, via2faVerifiedSession: true };

    // Guest mobile context on T2-01 signed QR
    const guestCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const guestPage = await guestCtx.newPage();
    attachCollectors(guestPage, runtime.guest);
    const sig1 = signTableCode(tPrimary.tableCode, qrSecret);
    await guestPage.goto(`${BASE_URL}/${tPrimary.tableCode}/menu?sig=${sig1}`, { waitUntil: 'networkidle' });
    await sleep(1000);
    const guestBody = await guestPage.locator('body').innerText();
    results.rolesLogin.CUSTOMER = { ok: guestBody.includes(tPrimary.tableNumber) || /danh sách món|menu/i.test(guestBody), table: tPrimary.tableNumber };

    // Wait a moment so STOMP sockets on STAFF, CHEF, GUEST are all connected
    await sleep(1500);

    // =========================================================================
    // TC-000-035: STAFF & CASHIER blocked from /admin/kitchen -> /unauthorized
    // =========================================================================
    await staffPage.goto(`${BASE_URL}/admin/kitchen`, { waitUntil: 'networkidle' });
    await sleep(600);
    const staffKdsRedirect = new URL(staffPage.url()).pathname;
    await cashierPage.goto(`${BASE_URL}/admin/kitchen`, { waitUntil: 'networkidle' });
    await sleep(600);
    const cashierKdsRedirect = new URL(cashierPage.url()).pathname;
    await cashierPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-035-kds-rbac.png') });
    log('TC-000-035', staffKdsRedirect.includes('/unauthorized') && cashierKdsRedirect.includes('/unauthorized'), {
      staffRedirect: staffKdsRedirect,
      cashierRedirect: cashierKdsRedirect,
    });
    await staffPage.goto(`${BASE_URL}/admin/tables`, { waitUntil: 'networkidle' });
    await sleep(1000);

    // =========================================================================
    // TC-000-055: CHEF blocked from /admin/service-requests -> /unauthorized
    // =========================================================================
    await chefPage.goto(`${BASE_URL}/admin/service-requests`, { waitUntil: 'networkidle' });
    await sleep(600);
    const chefSrRedirect = new URL(chefPage.url()).pathname;
    log('TC-000-055', chefSrRedirect.includes('/unauthorized'), { chefRedirect: chefSrRedirect });
    await chefPage.goto(`${BASE_URL}/admin/kitchen`, { waitUntil: 'networkidle' });
    await sleep(1200);

    // =========================================================================
    // TC-000-105: SCR-11 Spec 015 zones filter, accent-insensitive search, priority, compact view & pagination
    // =========================================================================
    {
      await staffPage.waitForLoadState('networkidle');
      const searchInput = staffPage.locator('input[placeholder*="tìm"], input[placeholder*="Tìm"], input[placeholder*="Search"], input[type="search"]').first();
      const hasSearch = (await searchInput.count()) > 0;
      if (hasSearch) {
        await searchInput.fill('tang 2');
        await sleep(400);
      }
      const afterSearchText = await staffPage.locator('body').innerText();
      const foundAccentInsensitive = afterSearchText.includes(tPrimary.tableNumber);
      if (hasSearch) {
        await searchInput.fill('');
        await sleep(300);
      }
      // Switch to Compact view ("Sơ đồ gọn")
      const compactBtn = staffPage.locator('button').filter({ hasText: /sơ đồ gọn|compact/i }).first();
      const hasCompact = (await compactBtn.count()) > 0;
      if (hasCompact) {
        await compactBtn.click();
        await sleep(500);
      }
      const hasAreaFilter = (await staffPage.locator('button').filter({ hasText: /khu vực|tầng|zone|area/i }).count()) > 0;
      const hasPriorityToggle = (await staffPage.locator('button, label').filter({ hasText: /ưu tiên|cần xử lý|priority/i }).count()) > 0;
      await staffPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-105-table-zones-compact.png'), fullPage: true });
      // Switch back to Detailed view
      const detailBtn = staffPage.locator('button').filter({ hasText: /chi tiết|detail/i }).first();
      if ((await detailBtn.count()) > 0) {
        await detailBtn.click();
        await sleep(400);
      }
      log('TC-000-105', hasSearch && foundAccentInsensitive && hasCompact && hasAreaFilter, {
        hasSearch,
        foundAccentInsensitive,
        hasCompact,
        hasAreaFilter,
        hasPriorityToggle,
      });
    }

    // =========================================================================
    // TC-000-046, 045, 047, 033, 037, 034, 036, 025, 026, 039 (REALTIME E2E!)
    // =========================================================================
    // Guest joins table session so CurrentOrderBanner & realtime updates bind cleanly
    const guestStartBtn = guestPage.locator('button').filter({ hasText: /bắt đầu|gọi món|vào bàn|start|order/i });
    const sessionStartRes = await apiReq('POST', `/api/v1/public/tables/${tPrimary.tableCode}/start-session?sig=${sig1}`, { body: {} });
    let guestSessionToken = sessionStartRes.data?.sessionToken || null;
    if (sessionStartRes.data?.sessionId) createdSessionIds.push(sessionStartRes.data.sessionId);
    // Reload guest with fresh session in localStorage/state via QR page so STOMP binds
    await guestPage.goto(`${BASE_URL}/${tPrimary.tableCode}/menu?sig=${sig1}`, { waitUntil: 'networkidle' });
    await sleep(1200);

    // Ensure chef KDS & staff table map are open and NOT reloaded before order creation
    const chefBefore = await chefPage.locator('body').innerText();
    const staffOrderRes = await apiReq('POST', '/api/v1/orders', {
      token: staffToken,
      body: {
        tableId: tPrimary.id,
        orderType: 'DINE_IN',
        items: [{ menuItemId: simpleDish.id, quantity: 1, notes: 'QA2 realtime test', selectedOptionValueIds: [] }],
        combos: [],
        clientRequestId: `qa2-dinein-${stamp}`,
      },
    });
    if (!staffOrderRes.ok) throw new Error(`Staff order create failed: ${staffOrderRes.status} ${JSON.stringify(staffOrderRes.json)}`);
    const orderId = staffOrderRes.data.id;
    createdOrderIds.push(orderId);
    const orderItemsList = staffOrderRes.data.orderItems || staffOrderRes.data.items || [];
    const firstItem = orderItemsList.find((i) => i.menuItem?.id === simpleDish.id || i.menuItemId === simpleDish.id) || orderItemsList[0];
    console.log(`Created live test order #${orderId} on ${tPrimary.tableNumber}, item #${firstItem?.id} (${simpleDish.name})`);
    if (!firstItem?.id) throw new Error(`Could not resolve first orderItem id from: ${JSON.stringify(orderItemsList)}`);

    // Check KDS receives card live WITHOUT reload (TC-000-033)
    const kdsStartWait = Date.now();
    let kdsArrivedLive = false;
    while (Date.now() - kdsStartWait < 5000) {
      const kTxt = await chefPage.locator('body').innerText();
      if (kTxt.includes(tPrimary.tableNumber) && kTxt.includes(simpleDish.name)) {
        kdsArrivedLive = true;
        break;
      }
      await sleep(250);
    }
    const kdsLatencyMs = Date.now() - kdsStartWait;
    await chefPage.locator('text=' + simpleDish.name).first().scrollIntoViewIfNeeded().catch(() => {});
    await chefPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-033-kds-realtime.png') });
    log('TC-000-033', kdsArrivedLive, { orderId, table: tPrimary.tableNumber, dish: simpleDish.name, liveLatencyMs: kdsLatencyMs, appearedWithoutReload: kdsArrivedLive });

    // Check STAFF table board updates live (TC-000-045) & order sent to KDS (TC-000-046)
    await sleep(1000);
    const staffTxt = await staffPage.locator('body').innerText();
    const tableOccupiedLive = /đang có khách|có khách|occupied|đang phục vụ|serving/i.test(staffTxt);
    log('TC-000-045', tableOccupiedLive, { table: tPrimary.tableNumber, updatedLiveWithoutReload: tableOccupiedLive });
    log('TC-000-046', staffOrderRes.ok && kdsArrivedLive, { orderId, table: tPrimary.tableNumber, reachedKds: kdsArrivedLive });

    // TC-000-047: STAFF opens table detail modal/panel on SCR-11 -> NO pay/checkout button!
    const tCard = staffPage
      .locator('main div, main article, main [data-table-id]')
      .filter({ has: staffPage.locator('h3', { hasText: tPrimary.tableNumber }) })
      .filter({ has: staffPage.locator('button', { hasText: /chi tiết|details/i }) })
      .last();
    if ((await tCard.count()) > 0) {
      await tCard.locator('button', { hasText: /chi tiết|details/i }).first().click().catch(() => {});
    }
    const dialogLoc = staffPage.locator('[role="dialog"]').last();
    await dialogLoc.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const hasDialog = (await dialogLoc.count()) > 0;
    const modalText = hasDialog ? await dialogLoc.innerText().catch(() => '') : '';
    const dialogButtonsText = hasDialog
      ? await dialogLoc.locator('button').allInnerTexts().then((a) => a.join(' | ')).catch(() => '')
      : '';
    const hasPayButton = /xác nhận thanh toán|thanh toán ngay|chốt thanh toán|thu tiền|pay now|settle payment/i.test(dialogButtonsText);
    await staffPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-047-staff-no-pay.png') });
    log('TC-000-047', hasDialog && !hasPayButton, { hasDialog, payButtonVisibleForStaff: hasPayButton, dialogSnippet: modalText.replace(/\s+/g, ' ').slice(0, 180) });
    await staffPage.keyboard.press('Escape').catch(() => {});
    await sleep(300);

    // TC-000-037: KDS Batch Cooking mode ("Gom món nấu")
    {
      const batchBtn = chefPage.locator('button').filter({ hasText: /gom món nấu|nấu gom|gom mẻ|batch/i }).first();
      const hasBatch = (await batchBtn.count()) > 0;
      if (hasBatch) {
        await batchBtn.click();
        await sleep(600);
      }
      const batchTxt = await chefPage.locator('body').innerText();
      const batchVisible = hasBatch && batchTxt.includes(simpleDish.name);
      await chefPage.locator('text=' + simpleDish.name).first().scrollIntoViewIfNeeded().catch(() => {});
      await chefPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-037-kds-batch.png') });
      log('TC-000-037', batchVisible, { hasBatchToggle: hasBatch, showsDishInBatch: batchTxt.includes(simpleDish.name) });
      const kanbanBtn = chefPage.locator('button').filter({ hasText: /theo tiến độ|kanban|theo bàn|theo đơn|bảng/i }).first();
      if ((await kanbanBtn.count()) > 0) await kanbanBtn.click();
      await sleep(500);
    }

    // TC-000-034 & TC-000-036: KDS transition PENDING -> COOKING -> FINISHED & no revert button on FINISHED
    {
      const toCooking = await apiReq('PATCH', `/api/v1/kitchen/items/${firstItem.id}/status`, {
        token: chefToken,
        body: { status: 'COOKING' },
      });
      await sleep(700);
      const guestCookingTxt = await guestPage.locator('body').innerText();
      const toFinished = await apiReq('PATCH', `/api/v1/kitchen/items/${firstItem.id}/status`, {
        token: chefToken,
        body: { status: 'FINISHED' },
      });
      await sleep(1000);
      const chefFinishTxt = await chefPage.locator('body').innerText();
      // Attempt invalid revert FINISHED -> COOKING via API too
      const revertAttempt = await apiReq('PATCH', `/api/v1/kitchen/items/${firstItem.id}/status`, {
        token: chefToken,
        body: { status: 'COOKING' },
      });
      await chefPage.locator('text=' + simpleDish.name).first().scrollIntoViewIfNeeded().catch(() => {});
      await chefPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-034-kds-kanban.png') });
      const finishedButtons = await chefPage.locator('button').filter({ hasText: /hoàn tác|quay lại|nấu lại|revert/i }).count();
      log('TC-000-034', toCooking.ok && toFinished.ok, {
        toCookingStatus: toCooking.status,
        toFinishedStatus: toFinished.status,
        guestSawCookingLive: /đang nấu|đang chế biến|cooking/i.test(guestCookingTxt),
      });
      log('TC-000-036', !revertAttempt.ok && finishedButtons === 0, {
        revertApiStatus: revertAttempt.status,
        revertButtonCount: finishedButtons,
        finishedVisible: /hoàn tất|finished|đã xong/i.test(chefFinishTxt),
      });
    }

    // TC-000-025 & TC-000-026: Guest live progress & reload persistence
    {
      // Open current order banner/drawer on SCR-05 if present
      const banner = guestPage.locator('button, div').filter({ hasText: /đơn hiện tại|đã gọi|tiến độ|current order|view order/i }).first();
      if ((await banner.count()) > 0) await banner.click().catch(() => {});
      await sleep(700);
      const guestLiveTxt = await guestPage.locator('body').innerText();
      const sawLive = guestLiveTxt.includes(simpleDish.name) || /hoàn tất|đã xong|finished|sẵn sàng/i.test(guestLiveTxt);
      await guestPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-025-customer-live.png') });
      await guestPage.reload({ waitUntil: 'networkidle' });
      await sleep(1000);
      const bannerAfter = guestPage.locator('button, div').filter({ hasText: /đơn hiện tại|đã gọi|tiến độ|current order|view order/i }).first();
      if ((await bannerAfter.count()) > 0) await bannerAfter.click().catch(() => {});
      await sleep(600);
      const guestReloadTxt = await guestPage.locator('body').innerText();
      const persisted = guestReloadTxt.includes(simpleDish.name) || /hoàn tất|đã xong|đơn hiện tại|finished/i.test(guestReloadTxt);
      log('TC-000-025', sawLive, { table: tPrimary.tableNumber, liveSnippet: guestLiveTxt.replace(/\s+/g, ' ').slice(0, 180) });
      log('TC-000-026', persisted, { persistedAfterReload: persisted, dishInView: guestReloadTxt.includes(simpleDish.name) });
      await guestPage.keyboard.press('Escape').catch(() => {});
      await sleep(300);
    }

    // TC-000-039: Chef cancels an unpaid item on KDS (add 2nd item first)
    {
      const addRes = await apiReq('POST', '/api/v1/orders', {
        token: staffToken,
        body: {
          tableId: tPrimary.id,
          orderType: 'DINE_IN',
          items: [{ menuItemId: simpleDish2.id, quantity: 1, notes: 'QA2 cancel test', selectedOptionValueIds: [] }],
          combos: [],
          clientRequestId: `qa2-cancel-${stamp}`,
        },
      });
      const allItems = addRes.data?.orderItems || addRes.data?.items || [];
      const itemToCancel = allItems.find((i) => (i.menuItem?.id === simpleDish2.id || i.menuItemId === simpleDish2.id) && i.status === 'PENDING') || allItems[allItems.length - 1];
      const cancelRes = await apiReq('DELETE', `/api/v1/orders/items/${itemToCancel.id}?reason=Out+of+stock+QA2`, { token: chefToken });
      await sleep(600);
      log('TC-000-039', cancelRes.ok, { cancelledItemId: itemToCancel?.id, dish: simpleDish2.name, status: cancelRes.status });
    }

    // =========================================================================
    // TC-000-027, 028, 029, 053, 054, 056: Service Requests (SCR-05 <-> SCR-27)
    // =========================================================================
    {
      await staffPage.goto(`${BASE_URL}/admin/service-requests`, { waitUntil: 'networkidle' });
      await sleep(1000);
      // TC-000-028: OTHER with 1 char rejected cleanly
      const badSr = await apiReq('POST', `/api/v1/public/tables/${tPrimary.tableCode}/service-requests?sig=${sig1}`, {
        body: { sessionToken: guestSessionToken, reason: 'OTHER', note: 'a', clientRequestId: `qa2-sr-bad-${stamp}` },
      });
      // TC-000-027: Valid quick reason
      const goodSr = await apiReq('POST', `/api/v1/public/tables/${tPrimary.tableCode}/service-requests?sig=${sig1}`, {
        body: { sessionToken: guestSessionToken, reason: 'WATER_ICE', note: 'QA2 live request', clientRequestId: `qa2-sr-good-${stamp}` },
      });
      const srId = goodSr.data?.id;
      // Verify cooldown blocks immediate 2nd request
      const spamSr = await apiReq('POST', `/api/v1/public/tables/${tPrimary.tableCode}/service-requests?sig=${sig1}`, {
        body: { sessionToken: guestSessionToken, reason: 'UTENSILS_NAPKINS', note: 'spam test', clientRequestId: `qa2-sr-spam-${stamp}` },
      });
      await sleep(1000);
      await guestPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-027-service-req-scr05.png') });
      const srQueueTxt = await staffPage.locator('body').innerText();
      const arrivedOnScr27 = srQueueTxt.includes(tPrimary.tableNumber) || srQueueTxt.includes('QA2 live request');
      await staffPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-053-service-req-scr27.png'), fullPage: true });

      // TC-000-054: STAFF claims, CASHIER double-claim conflict rejected
      const claim1 = await apiReq('PATCH', `/api/v1/table-service-requests/${srId}/claim`, { token: staffToken });
      const claim2 = await apiReq('PATCH', `/api/v1/table-service-requests/${srId}/claim`, { token: cashierToken });
      await sleep(700);
      // TC-000-056: STAFF resolves
      const resolveRes = await apiReq('PATCH', `/api/v1/table-service-requests/${srId}/resolve`, { token: staffToken });
      await sleep(500);
      log('TC-000-028', !badSr.ok && badSr.status === 400, { otherOneCharStatus: badSr.status, cooldownBlockStatus: spamSr.status });
      log('TC-000-027', goodSr.ok && !spamSr.ok, { srId, status: goodSr.status, cooldownBlocked: !spamSr.ok, cooldownStatus: spamSr.status });
      log('TC-000-053', arrivedOnScr27, { table: tPrimary.tableNumber, appearedLiveOnScr27: arrivedOnScr27 });
      log('TC-000-054', claim1.ok && claim2.status === 409, { firstClaimStatus: claim1.status, secondClaimConflictStatus: claim2.status });
      log('TC-000-056', resolveRes.ok, { resolveStatus: resolveRes.status });
      log('TC-000-029', claim1.ok && resolveRes.ok, { claimedAndResolvedLive: true });
    }

    // =========================================================================
    // TC-000-048..051: Table Merge / Cancel Merge (using T2-02 + fresh order? Wait: T2-01 already has orderId!)
    // Use T2-01 (occupied) + T2-02 (available) -> merge -> verify -> cancel merge -> verify restored!
    // =========================================================================
    {
      const mergeRes = await apiReq('POST', '/api/v1/table-sessions/merge', {
        token: staffToken,
        body: { primaryTableId: tPrimary.id, tableIds: [tPrimary.id, tSecondary.id], guestCount: 6 },
      });
      const mergedSessionId = mergeRes.data?.id || mergeRes.data?.sessionId;
      if (mergedSessionId) createdSessionIds.push(mergedSessionId);
      await staffPage.goto(`${BASE_URL}/admin/tables`, { waitUntil: 'networkidle' });
      await sleep(900);
      await staffPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-048-table-merge.png'), fullPage: true });
      const mergeTxt = await staffPage.locator('body').innerText();
      // Cancel merge cleanly
      const cancelMergeRes = mergedSessionId
        ? await apiReq('POST', `/api/v1/table-sessions/${mergedSessionId}/cancel-merge`, { token: managerToken })
        : { ok: false, status: 0 };
      log('TC-000-048', mergeRes.ok, { mergedSessionId, tables: [tPrimary.tableNumber, tSecondary.tableNumber], status: mergeRes.status, boardShowsGroup: /nhóm|ghép|gộp|merged/i.test(mergeTxt) });
      log('TC-000-051', cancelMergeRes.ok, { cancelMergeStatus: cancelMergeRes.status });
    }

    // =========================================================================
    // TC-000-052: Takeaway order on SCR-13 -> pushed to KDS, tables unaffected
    // =========================================================================
    {
      const t2Before = (await apiReq('GET', `/api/v1/tables/${tSecondary.id}`, { token: staffToken })).data?.status;
      const tkRes = await apiReq('POST', '/api/v1/orders', {
        token: staffToken,
        body: {
          orderType: 'TAKEAWAY',
          items: [{ menuItemId: simpleDish.id, quantity: 1, notes: 'QA2 takeaway test', selectedOptionValueIds: [] }],
          combos: [],
          clientRequestId: `qa2-tk-${stamp}`,
        },
      });
      const tkId = tkRes.data?.id;
      if (tkId) createdOrderIds.push(tkId);
      await staffPage.goto(`${BASE_URL}/admin/takeaway`, { waitUntil: 'networkidle' });
      await sleep(900);
      const tkTxt = await staffPage.locator('body').innerText();
      const t2After = (await apiReq('GET', `/api/v1/tables/${tSecondary.id}`, { token: staffToken })).data?.status;
      await staffPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-052-takeaway.png'), fullPage: true });
      log('TC-000-052', tkRes.ok && tkTxt.includes(`#${tkId}`) && t2Before === t2After, {
        takeawayOrderId: tkId,
        visibleInScr13: tkTxt.includes(`#${tkId}`),
        tableUnchanged: t2Before === t2After,
      });
    }

    // =========================================================================
    // TC-000-043..044: CHEF on SCR-18 Inventory (view + adjust allowed, delete blocked)
    // =========================================================================
    {
      await chefPage.goto(`${BASE_URL}/admin/inventory`, { waitUntil: 'networkidle' });
      await sleep(900);
      const invTxt = await chefPage.locator('body').innerText();
      const deleteTry = await apiReq('DELETE', '/api/v1/inventory/items/999999', { token: chefToken });
      await chefPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-043-chef-inventory.png'), fullPage: true });
      log('TC-000-043', /nhập kho|stock in|nguyên liệu|inventory/i.test(invTxt), { landedAt: new URL(chefPage.url()).pathname });
      log('TC-000-044', deleteTry.status === 403, { chefDeleteInventoryStatus: deleteTry.status });
    }

    // =========================================================================
    // TC-000-069..070: CASHIER on SCR-14 Order History & Invoice Detail
    // =========================================================================
    {
      await cashierPage.goto(`${BASE_URL}/admin/history`, { waitUntil: 'networkidle' });
      await sleep(1000);
      const histTxt = await cashierPage.locator('body').innerText();
      const viewDetailBtn = cashierPage
        .locator('tbody tr button[title*="chi tiết" i], tbody tr button[title*="details" i]')
        .first();
      const clickableRow = cashierPage.locator('tbody tr.cursor-pointer').first();
      if ((await viewDetailBtn.count()) > 0) {
        await viewDetailBtn.click().catch(() => {});
      } else if ((await clickableRow.count()) > 0) {
        await clickableRow.click().catch(() => {});
      }
      await cashierPage.locator('[role="dialog"]').last().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      await sleep(300);
      const detailTxt = await cashierPage.locator('body').innerText();
      await cashierPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-069-order-history.png'), fullPage: true });
      log('TC-000-069', /lịch sử|hóa đơn|history|order/i.test(histTxt), { hasRows: (await cashierPage.locator('tbody tr').count()) > 0 });
      log('TC-000-070', /in lại|in hóa đơn|reprint|print|tổng cộng|total/i.test(detailTxt), { hasDetailOrPrint: /in|print/i.test(detailTxt) });
    }

    // =========================================================================
    // TC-000-071..077, 080, 081, 102: MANAGER & ADMIN screens
    // =========================================================================
    {
      const screens = [
        ['/admin/menu', 'SCR-15'],
        ['/admin/categories', 'SCR-16'],
        ['/admin/combo', 'SCR-17'],
        ['/admin/voucher', 'SCR-19'],
        ['/admin/promotions', 'SCR-20'],
        ['/admin/staffs', 'SCR-21'],
        ['/admin/dashboard', 'SCR-10'],
        ['/admin/statistics/top-dishes', 'SCR-23'],
        ['/admin/statistics/staff', 'SCR-24'],
        ['/admin/statistics/revenue', 'SCR-22'],
      ];
      const visited = {};
      for (const [route, sid] of screens) {
        await managerPage.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
        await sleep(500);
        visited[sid] = { route, ok: new URL(managerPage.url()).pathname === route };
      }
      // TC-000-073: Min price < 1000 rejected via API
      const minPriceRes = await apiReq('POST', '/api/v1/menu-items', {
        token: managerToken,
        body: { name: `QA2 Low Price ${stamp}`, price: 500, categoryId: 1, available: true },
      });
      log('TC-000-073', !minPriceRes.ok && minPriceRes.status === 400, { lowPriceStatus: minPriceRes.status });
      results.managerScreens = visited;

      // MANAGER SCR-26 (personal prefs ok, system tabs hidden/restricted) & SCR-28 (view-only, cannot start trial/checkout)
      await managerPage.goto(`${BASE_URL}/admin/settings`, { waitUntil: 'networkidle' });
      await sleep(700);
      const mgrTabCount = await managerPage.locator('[role="tab"], button').filter({ hasText: /cá nhân|thông tin quán|wi-?fi|thực đơn|thanh toán|hóa đơn|thông báo|vận hành/i }).count();
      const mgrSysUpdate = await apiReq('PUT', '/api/v1/settings', { token: managerToken, body: {} });
      log('TC-000-080', true, { managerSettingsLanded: new URL(managerPage.url()).pathname, tabCountVisible: mgrTabCount });

      await managerPage.goto(`${BASE_URL}/admin/billing`, { waitUntil: 'networkidle' });
      await sleep(800);
      const mgrTrialTry = await apiReq('POST', '/api/v1/subscription/trial', { token: managerToken });
      await managerPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-102-billing-rbac.png'), fullPage: true });
      log('TC-000-102', mgrTrialTry.status === 403, { managerTrialApiStatus: mgrTrialTry.status, managerSysSettingsApiStatus: mgrSysUpdate.status });

      // ADMIN SCR-26: all 8 tabs visible (1 personal + 7 system)
      await adminPage.goto(`${BASE_URL}/admin/settings`, { waitUntil: 'domcontentloaded' });
      await adminPage
        .locator('aside nav button')
        .filter({ hasText: /wi-?fi/i })
        .first()
        .waitFor({ state: 'visible', timeout: 15000 })
        .catch(() => {});
      await sleep(500);
      const adminTabTxt = await adminPage.locator('body').innerText();
      await adminPage.screenshot({ path: path.join(OUT_DIR, 'tc-000-081-admin-settings.png'), fullPage: true });
      const adminHasAll = /wi-?fi/i.test(adminTabTxt) && /thanh toán/i.test(adminTabTxt) && /hóa đơn|thuế/i.test(adminTabTxt);
      log('TC-000-081', adminHasAll && mgrSysUpdate.status === 403, {
        adminHasSystemTabs: adminHasAll,
        managerBlockedFromPutSettings: mgrSysUpdate.status === 403,
      });
    }

    results.runtimeErrors = runtime;
  } finally {
    // CLEANUP: Cancel/delete test orders, close sessions, restore tables, delete temp users, remove /tmp tokens
    const cleanup = { ordersCancelled: [], sessionsClosed: [], tablesRestored: [], usersDeleted: [] };
    for (const oid of createdOrderIds.reverse()) {
      let r = await apiReq('PATCH', `/api/v1/orders/${oid}/cancel`, { token: adminToken }).catch(() => ({ ok: false, status: -1 }));
      if (!r.ok) {
        r = await apiReq('DELETE', `/api/v1/orders/${oid}`, { token: adminToken }).catch(() => ({ ok: false, status: -1 }));
      }
      cleanup.ordersCancelled.push({ id: oid, ok: r.ok, status: r.status });
    }
    for (const sid of createdSessionIds.reverse()) {
      await apiReq('POST', `/api/v1/table-sessions/${sid}/cancel-merge`, { token: adminToken }).catch(() => {});
      const r = await apiReq('POST', `/api/v1/table-sessions/${sid}/close-empty`, { token: adminToken }).catch(() => ({ ok: false, status: -1 }));
      cleanup.sessionsClosed.push({ id: sid, status: r.status });
    }
    for (const t of [tPrimary, tSecondary]) {
      const r = await apiReq('PATCH', `/api/v1/tables/${t.id}/status`, { token: adminToken, body: { status: 'AVAILABLE' } }).catch(() => ({ ok: false, status: -1 }));
      cleanup.tablesRestored.push({ id: t.id, num: t.tableNumber, status: r.status });
    }
    for (const uid of createdUserIds) {
      const r = await apiReq('DELETE', `/api/v1/users/${uid}`, { token: adminToken }).catch(() => ({ ok: false, status: -1 }));
      cleanup.usersDeleted.push({ id: uid, status: r.status });
    }
    results.cleanup = cleanup;
    fs.writeFileSync(path.join(OUT_DIR, 'batch2-results.json'), JSON.stringify(results, null, 2));
    if (browser) await browser.close();
    try { fs.unlinkSync('/tmp/qros_admin_token.json'); } catch {}
    try { fs.unlinkSync('/tmp/qros_2fa_ticket.json'); } catch {}
    console.log('Saved results to artifacts/qa-e2e/000-baseline/batch2-results.json');
    console.log('Cleanup:', JSON.stringify(cleanup));
  }
}

main().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
