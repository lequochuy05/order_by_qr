import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';
const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'artifacts/qa-e2e/000-baseline');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function apiJson(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { ok: res.ok, status: res.status, json };
}

async function run() {
  const managerEmail = process.env.AUDIT_MANAGER_EMAIL || 'manager@gmail.com';
  const managerPassword = process.env.AUDIT_MANAGER_PASSWORD || 'manager123';
  const cashierEmail = process.env.AUDIT_CASHIER_EMAIL || 'cashier@gmail.com';
  const cashierPassword = process.env.AUDIT_CASHIER_PASSWORD || 'cashier123';

  const loginRes = await apiJson(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: managerEmail, password: managerPassword }),
  });
  const managerToken = loginRes.json?.data?.accessToken || loginRes.json?.accessToken;
  if (!loginRes.ok || !managerToken) {
    throw new Error(`Manager login failed (${loginRes.status}): ${JSON.stringify(loginRes.json)}`);
  }

  const authHeaders = {
    Authorization: `Bearer ${managerToken}`,
    'Content-Type': 'application/json',
  };

  let createdPromoId = null;
  let createdOrderId = null;
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Discover today's weekday in +07:00 so auto promotion applies right now
    const todayDow = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      weekday: 'long',
    })
      .format(new Date())
      .toUpperCase();

    const promoRes = await apiJson(`${API_BASE_URL}/api/v1/promotions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: `QA Spec014 Auto Promo ${Date.now()}`,
        discountPercent: 10,
        startTime: '00:00:00',
        endTime: '23:59:00',
        daysOfWeek: [todayDow],
        active: true,
      }),
    });
    if (!promoRes.ok) {
      throw new Error(`Create promo failed (${promoRes.status}): ${JSON.stringify(promoRes.json)}`);
    }
    createdPromoId = promoRes.json?.data?.id || promoRes.json?.id;

    // 2. Pick two available menu items (>= 100.000đ) or fallback to seeded items #33 (189.000) & #38 (369.000)
    const menuRes = await apiJson(`${API_BASE_URL}/api/v1/menu-items?size=30`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    const menuList = menuRes.json?.data?.content || menuRes.json?.content || menuRes.json?.data || [];
    const availableItems = (Array.isArray(menuList) ? menuList : []).filter(
      (i) => i.available && Number(i.price) >= 50000,
    );
    if (availableItems.length < 2) {
      throw new Error(`Not enough available items for TC-000-059 E2E (found ${availableItems.length})`);
    }
    const picked = [availableItems[0], availableItems[1]];

    const orderRes = await apiJson(`${API_BASE_URL}/api/v1/orders`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        tableId: null,
        combos: [],
        items: picked.map((item) => ({ menuItemId: item.id, quantity: 1 })),
        voucherCode: null,
        orderType: 'TAKEAWAY',
        clientRequestId: `qa-tc059-${Date.now()}`,
      }),
    });
    if (!orderRes.ok) {
      throw new Error(`Create takeaway order failed (${orderRes.status}): ${JSON.stringify(orderRes.json)}`);
    }
    const createdOrder = orderRes.json?.data || orderRes.json;
    createdOrderId = createdOrder.id;
    const subtotalExpected = Math.round(Number(createdOrder.subtotalAmount));
    const promoExpected = Math.round(Number(createdOrder.discountAmount || subtotalExpected * 0.1));
    const postPromoBase = subtotalExpected - promoExpected;
    // Voucher CUCKIT is 98% -> expected voucher discount on post-promotion base (98% of postPromoBase)
    const expectedVoucherDiscount = Math.floor(postPromoBase * 0.98);
    const expectedPayable = postPromoBase - expectedVoucherDiscount;

    // 3. Launch Playwright as CASHIER on /admin/takeaway (SCR-13)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const runtimeErrors = { consoleErrors: [], pageErrors: [] };
    page.on('console', (m) => {
      if (m.type() === 'error') runtimeErrors.consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => runtimeErrors.pageErrors.push(e.message));

    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', cashierEmail);
    await page.fill('input[type="password"]', cashierPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 10000 });

    await page.goto(`${BASE_URL}/admin/takeaway`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    // Find the created order card (#createdOrderId) and click "Thanh toán"
    const orderCard = page
      .locator('div, article, tr')
      .filter({ hasText: `#${createdOrderId}` })
      .filter({ has: page.locator('button:has-text("Thanh toán"), button:has-text("Payment")') })
      .last();

    await orderCard.waitFor({ state: 'visible', timeout: 8000 });
    await orderCard.locator('button:has-text("Thanh toán"), button:has-text("Payment")').first().click();

    const dialog = page.locator('[role="dialog"]').last();
    await dialog.waitFor({ state: 'visible', timeout: 6000 });

    // Apply voucher CUCKIT on Cash tab
    const voucherInput = dialog.locator('input[placeholder*="NHẬP MÃ GIẢM GIÁ" i], input[placeholder*="VOUCHER" i]').first();
    await voucherInput.fill('CUCKIT');

    const previewPromise = page.waitForResponse(
      (res) => res.url().includes('/orders/preview') && res.request().method() === 'POST',
    );
    await dialog.locator('button:has-text("Áp dụng"), button:has-text("Apply")').first().click();
    const previewHttp = await previewPromise;
    const previewPayload = await previewHttp.json();
    await page.waitForTimeout(400);

    const cashSummaryText = await dialog.innerText();
    const cashShot = 'artifacts/qa-e2e/000-baseline/tc-000-059-cash-tab.png';
    await page.screenshot({ path: path.join(ROOT_DIR, cashShot), fullPage: false });

    // Switch to VietQR (PayOS) tab and verify sequential breakdown persists identically
    await dialog.locator('button:has-text("VietQR"), button:has-text("PayOS")').first().click();
    await page.waitForTimeout(400);
    const vietqrSummaryText = await dialog.innerText();
    const vietqrShot = 'artifacts/qa-e2e/000-baseline/tc-000-059-vietqr-tab.png';
    await page.screenshot({ path: path.join(ROOT_DIR, vietqrShot), fullPage: false });

    const previewData = previewPayload?.data || previewPayload;
    const actualPromo = Math.round(
      Number(previewData.discountPromotion ?? previewData.promotionDiscountAmount ?? 0),
    );
    const totalDiscount = Math.round(Number(previewData.discountAmount ?? 0));
    const actualVoucher = Math.round(
      Number(previewData.voucherDiscountAmount ?? Math.max(0, totalDiscount - actualPromo)),
    );
    const actualFinal = Math.round(Number(previewData.finalAmount ?? 0));

    const fmt = (n) => n.toLocaleString('vi-VN');
    const checks = {
      previewHttp200: previewHttp.status() === 200,
      voucherValid: previewData.voucherValid === true,
      sequentialPromoMatches: actualPromo === promoExpected && actualPromo > 0,
      voucherCalculatedOnPostPromoBase:
        actualVoucher === expectedVoucherDiscount && actualVoucher < postPromoBase && actualFinal > 0,
      cashTabShowsBreakdown:
        cashSummaryText.includes('Khuyến mãi khung giờ') &&
        cashSummaryText.includes('Giảm giá voucher') &&
        cashSummaryText.includes(fmt(actualFinal)),
      vietqrTabShowsBreakdown:
        vietqrSummaryText.includes('Khuyến mãi khung giờ') &&
        vietqrSummaryText.includes('Giảm giá voucher') &&
        vietqrSummaryText.includes(fmt(actualFinal)),
      zeroPageErrors: runtimeErrors.pageErrors.length === 0,
    };

    const allPassed = Object.values(checks).every(Boolean);
    const summaryObj = {
      tcId: 'TC-000-059',
      executedAt: new Date().toISOString(),
      status: allPassed ? 'PASS' : 'FAIL',
      subtotal: subtotalExpected,
      promotionDiscount: actualPromo,
      postPromoBase,
      voucherCode: 'CUCKIT (98%)',
      voucherDiscount: actualVoucher,
      serviceChargeAmount: Math.round(Number(previewData.serviceChargeAmount || 0)),
      taxAmount: Math.round(Number(previewData.taxAmount || 0)),
      finalAmount: actualFinal,
      checks,
      screenshots: [cashShot, vietqrShot],
    };

    const outJson = path.join(OUT_DIR, 'tc-000-059-result.json');
    fs.writeFileSync(outJson, JSON.stringify(summaryObj, null, 2), 'utf8');
    console.log(JSON.stringify(summaryObj, null, 2));

    await ctx.close();
    if (!allPassed) process.exitCode = 1;
  } finally {
    if (createdOrderId) {
      await apiJson(`${API_BASE_URL}/api/v1/orders/${createdOrderId}`, {
        method: 'DELETE',
        headers: authHeaders,
      }).catch(() => {});
    }
    if (createdPromoId) {
      await apiJson(`${API_BASE_URL}/api/v1/promotions/${createdPromoId}`, {
        method: 'DELETE',
        headers: authHeaders,
      }).catch(() => {});
    }
    await browser.close();
  }
}

run().catch((err) => {
  console.error('Fatal TC-000-059 E2E error:', err);
  process.exit(1);
});
