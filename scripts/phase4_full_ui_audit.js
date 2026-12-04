import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const ROOT_DIR = process.cwd();
const SCREENSHOTS_ROOT = path.join(ROOT_DIR, 'screenshots');
const ARTIFACTS_DIR = path.join(ROOT_DIR, 'artifacts/ui-audit');
const LOGS_DIR = path.join(ARTIFACTS_DIR, 'logs');

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false },
  tablet: { width: 768, height: 1024, isMobile: true, hasTouch: true },
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
};

const ROLE_DEVICE_MATRIX = {
  customer: ['mobile'],
  shared: ['mobile'],
  staff: ['tablet', 'mobile'],
  cashier: ['tablet', 'desktop'],
  chef: ['tablet', 'desktop'],
  manager: ['desktop'],
  admin: ['desktop'],
};

const SUB_DIRS = ['pages', 'modals', 'forms', 'widgets', 'features'];

// Clean previous screenshots so every run captures cleanly from scratch
fs.rmSync(SCREENSHOTS_ROOT, { recursive: true, force: true });
fs.mkdirSync(LOGS_DIR, { recursive: true });
fs.mkdirSync(SCREENSHOTS_ROOT, { recursive: true });

for (const [role, devices] of Object.entries(ROLE_DEVICE_MATRIX)) {
  for (const device of devices) {
    for (const sub of SUB_DIRS) {
      fs.mkdirSync(path.join(SCREENSHOTS_ROOT, role, device, sub), { recursive: true });
    }
  }
}

const browserErrorsStream = fs.createWriteStream(path.join(LOGS_DIR, 'browser-errors.log'), {
  flags: 'a',
});
const networkErrorsStream = fs.createWriteStream(path.join(LOGS_DIR, 'network-errors.log'), {
  flags: 'a',
});

const auditMetrics = {
  totalScreenshots: 0,
  byRole: Object.fromEntries(Object.keys(ROLE_DEVICE_MATRIX).map((r) => [r, 0])),
  byDevice: { desktop: 0, tablet: 0, mobile: 0 },
  capturedItems: [],
  browserErrors: [],
  networkErrors: [],
};

function attachLoggers(page, roleContext = 'unknown') {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const errText = `[CONSOLE_ERROR] [${new Date().toISOString()}] [${roleContext}] ${msg.text()}`;
      browserErrorsStream.write(errText + '\n');
      auditMetrics.browserErrors.push({
        timestamp: new Date().toISOString(),
        role: roleContext,
        text: msg.text(),
      });
    }
  });

  page.on('pageerror', (err) => {
    const errText = `[PAGE_CRASH] [${new Date().toISOString()}] [${roleContext}] ${err.stack || err.message}`;
    browserErrorsStream.write(errText + '\n');
    auditMetrics.browserErrors.push({
      timestamp: new Date().toISOString(),
      role: roleContext,
      text: err.message,
      stack: err.stack,
    });
  });

  page.on('requestfailed', (request) => {
    const failure = request.failure();
    const errText = `[REQ_FAILED] [${new Date().toISOString()}] [${roleContext}] ${request.method()} ${request.url()} - ${failure?.errorText}`;
    networkErrorsStream.write(errText + '\n');
    auditMetrics.networkErrors.push({
      timestamp: new Date().toISOString(),
      role: roleContext,
      url: request.url(),
      method: request.method(),
      error: failure?.errorText,
    });
  });

  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().includes('/api/v1/auth/login')) {
      const errText = `[HTTP_${response.status()}] [${new Date().toISOString()}] [${roleContext}] ${response.request().method()} ${response.url()}`;
      networkErrorsStream.write(errText + '\n');
      auditMetrics.networkErrors.push({
        timestamp: new Date().toISOString(),
        role: roleContext,
        url: response.url(),
        status: response.status(),
      });
    }
  });
}

async function capture(
  page,
  { role, device, category = 'pages', name, state = 'default', fullPage = true },
) {
  await page.waitForTimeout(600);
  const filename = `${role}_${device}_${category}_${name}_${state}.png`.toLowerCase();
  const targetDir = path.join(SCREENSHOTS_ROOT, role, device, category);
  const filePath = path.join(targetDir, filename);

  await page.screenshot({ path: filePath, fullPage });
  auditMetrics.totalScreenshots++;
  auditMetrics.byRole[role] = (auditMetrics.byRole[role] || 0) + 1;
  auditMetrics.byDevice[device] = (auditMetrics.byDevice[device] || 0) + 1;
  auditMetrics.capturedItems.push({
    role,
    device,
    category,
    name,
    state,
    filename,
    relativePath: path.relative(ROOT_DIR, filePath),
  });
  console.log(`📸 [${auditMetrics.totalScreenshots}] Saved: ${path.relative(ROOT_DIR, filePath)}`);
}

async function safeClick(page, selector, timeout = 2500) {
  try {
    const el = page.locator(selector).first();
    await el.waitFor({ state: 'visible', timeout });
    await el.click();
    return true;
  } catch {
    return false;
  }
}

async function closeTopModal(page) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await safeClick(page, 'button[aria-label="Đóng"], button[aria-label="Close"]', 500);
}

async function visitAndCapture(page, route, meta) {
  await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
  await capture(page, meta);
}

function resolveAdmin2faOtp() {
  try {
    const redisKeys = execSync('docker exec qros-redis redis-cli --raw keys "qros:2fa:ticket:*"', {
      encoding: 'utf8',
    }).trim();
    if (redisKeys) {
      for (const rawKey of redisKeys.split('\n')) {
        const key = rawKey.trim();
        if (!key) continue;
        const rawVal = execSync(`docker exec qros-redis redis-cli --raw get "${key}"`, {
          encoding: 'utf8',
        }).trim();
        try {
          const parsed = JSON.parse(rawVal);
          if (parsed?.otp) return parsed.otp;
        } catch {
          // ignore non-JSON entries
        }
      }
    }
  } catch (e) {
    console.log('Redis OTP query note:', e.message);
  }

  try {
    const backendLog = fs.readFileSync(path.join(LOGS_DIR, 'backend.log'), 'utf8');
    const matches = backendLog.match(/OTP for admin account .*? is: (\d{6})/g);
    if (matches && matches.length > 0) {
      return matches[matches.length - 1].split('is: ')[1];
    }
  } catch {
    // ignore missing log
  }
  return null;
}

// ---------------------------------------------------------------
// 1. CUSTOMER (mobile): QR Menu, Options, Cart, Call Staff, Order/Self-Checkout, AI Chat
// ---------------------------------------------------------------
async function auditCustomerCore(browser) {
  console.log('\n🔵 [1/6] CUSTOMER Core Flows (mobile)...');
  const device = 'mobile';
  const vp = VIEWPORTS[device];
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
  });
  const page = await ctx.newPage();
  attachLoggers(page, 'customer');

  // Shared login screen (1 reference capture)
  await visitAndCapture(page, '/login', {
    role: 'shared',
    device,
    category: 'forms',
    name: 'login',
    state: 'default',
  });

  // Table QR Menu
  await visitAndCapture(page, '/T01/menu', {
    role: 'customer',
    device,
    category: 'pages',
    name: 'menu-table-t01',
    state: 'loaded',
  });

  // Item Options Modal + Add to Cart
  if (await safeClick(page, '.cursor-pointer, [data-testid="dish-card"], button:has-text("+"), .group')) {
    await capture(page, {
      role: 'customer',
      device,
      category: 'modals',
      name: 'item-options',
      state: 'opened',
      fullPage: false,
    });
    await safeClick(page, 'button:has-text("Thêm vào giỏ"), button:has-text("Xác nhận")');
    await page.waitForTimeout(500);
  }

  // Cart Modal
  if (await safeClick(page, 'button:has-text("Giỏ hàng"), button:has-text("Xem giỏ hàng"), [aria-label*="giỏ"]')) {
    await capture(page, {
      role: 'customer',
      device,
      category: 'modals',
      name: 'cart',
      state: 'with-items',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  // Call Staff Modal
  if (await safeClick(page, 'button[aria-label="Gọi nhân viên hỗ trợ"], button:has-text("Gọi nhân viên")')) {
    await capture(page, {
      role: 'customer',
      device,
      category: 'modals',
      name: 'call-staff',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  // Current Order Sheet + VietQR Self-Checkout
  if (await safeClick(page, 'button:has-text("Đơn #"), button:has-text("Order #")')) {
    await capture(page, {
      role: 'customer',
      device,
      category: 'modals',
      name: 'current-order-sheet',
      state: 'opened',
      fullPage: false,
    });
    if (await safeClick(page, 'button:has-text("Tự thanh toán VietQR")')) {
      await capture(page, {
        role: 'customer',
        device,
        category: 'modals',
        name: 'self-checkout-vietqr',
        state: 'opened',
        fullPage: false,
      });
    }
    await closeTopModal(page);
  }

  // AI Assistant Drawer
  if (
    await safeClick(
      page,
      'button:has-text("AI"), [aria-label*="AI"], button:has(.lucide-sparkles), button:has-text("Trợ lý")',
    )
  ) {
    await capture(page, {
      role: 'customer',
      device,
      category: 'widgets',
      name: 'ai-assistant-drawer',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  await ctx.close();
}

// ---------------------------------------------------------------
// 2. STAFF (tablet + mobile): Table Map (+ Order Detail, Merge), Service Requests, Takeaway
// ---------------------------------------------------------------
async function auditStaffCore(page, device) {
  await visitAndCapture(page, '/admin/tables', {
    role: 'staff',
    device,
    category: 'pages',
    name: 'table-map',
    state: 'default',
  });

  if (await safeClick(page, 'button:has-text("Chi tiết"), button:has-text("Xem đơn")')) {
    await capture(page, {
      role: 'staff',
      device,
      category: 'modals',
      name: 'order-detail',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  if (await safeClick(page, 'button:has-text("Gộp bàn"), button[title*="Gộp bàn"]')) {
    await capture(page, {
      role: 'staff',
      device,
      category: 'modals',
      name: 'merge-table',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  await visitAndCapture(page, '/admin/service-requests', {
    role: 'staff',
    device,
    category: 'pages',
    name: 'service-requests',
    state: 'default',
  });

  await visitAndCapture(page, '/admin/takeaway', {
    role: 'staff',
    device,
    category: 'pages',
    name: 'takeaway',
    state: 'default',
  });
}

// ---------------------------------------------------------------
// 3. CASHIER (tablet + desktop): Table Map + Payment Modal (Cash & VietQR), Order History + Details
// ---------------------------------------------------------------
async function auditCashierCore(page, device) {
  await visitAndCapture(page, '/admin/tables', {
    role: 'cashier',
    device,
    category: 'pages',
    name: 'table-map',
    state: 'default',
  });

  if (await safeClick(page, 'button:has-text("Thanh toán"), button[title*="Thanh toán"]')) {
    await capture(page, {
      role: 'cashier',
      device,
      category: 'modals',
      name: 'payment-modal',
      state: 'cash-tab',
      fullPage: false,
    });
    if (await safeClick(page, 'button:has-text("VietQR"), button:has-text("PayOS")')) {
      await capture(page, {
        role: 'cashier',
        device,
        category: 'modals',
        name: 'payment-modal',
        state: 'vietqr-tab',
        fullPage: false,
      });
    }
    await closeTopModal(page);
  }

  await visitAndCapture(page, '/admin/history', {
    role: 'cashier',
    device,
    category: 'pages',
    name: 'order-history',
    state: 'list',
  });

  if (await safeClick(page, 'table tbody tr, button:has-text("Chi tiết")')) {
    await capture(page, {
      role: 'cashier',
      device,
      category: 'modals',
      name: 'order-details',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }
}

// ---------------------------------------------------------------
// 4. CHEF (tablet + desktop): KDS Kanban, Batch Cooking, Quick 86, Recipe, Inventory + Invoice OCR
// ---------------------------------------------------------------
async function auditChefCore(page, device) {
  await visitAndCapture(page, '/admin/kitchen', {
    role: 'chef',
    device,
    category: 'pages',
    name: 'kitchen-board-kanban',
    state: 'default',
  });

  if (await safeClick(page, 'button:has-text("Báo hết món")')) {
    await capture(page, {
      role: 'chef',
      device,
      category: 'modals',
      name: 'kitchen-quick-86',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  if (await safeClick(page, 'button:has-text("Công thức")')) {
    await capture(page, {
      role: 'chef',
      device,
      category: 'modals',
      name: 'kitchen-recipe',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  if (await safeClick(page, 'button:has-text("Gom món"), button:has-text("Nấu gộp")')) {
    await capture(page, {
      role: 'chef',
      device,
      category: 'features',
      name: 'kitchen-batch-cooking',
      state: 'active',
    });
  }

  await visitAndCapture(page, '/admin/inventory', {
    role: 'chef',
    device,
    category: 'pages',
    name: 'inventory-stock',
    state: 'default',
  });

  if (await safeClick(page, 'button:has-text("Nhập từ hóa đơn AI")')) {
    await capture(page, {
      role: 'chef',
      device,
      category: 'modals',
      name: 'invoice-ocr',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }
}

// ---------------------------------------------------------------
// 5. MANAGER (desktop): Dashboard, Menu, Combo, Promotions, Vouchers, Staff, Revenue & Top Dishes, Billing
// ---------------------------------------------------------------
async function auditManagerCore(page, device) {
  const managerPages = [
    { route: '/admin/dashboard', name: 'dashboard-overview', state: 'loaded' },
    { route: '/admin/menu', name: 'menu-management', state: 'list' },
    { route: '/admin/combo', name: 'combo-management', state: 'list' },
    { route: '/admin/promotions', name: 'promotion-management', state: 'list' },
    { route: '/admin/voucher', name: 'voucher-management', state: 'list' },
    { route: '/admin/staffs', name: 'staff-management', state: 'list' },
    { route: '/admin/statistics/revenue', name: 'statistics-revenue', state: 'report' },
    { route: '/admin/statistics/top-dishes', name: 'statistics-top-dishes', state: 'report' },
    { route: '/admin/billing', name: 'subscription-billing', state: 'loaded' },
  ];

  for (const item of managerPages) {
    await visitAndCapture(page, item.route, {
      role: 'manager',
      device,
      category: 'pages',
      name: item.name,
      state: item.state,
    });
  }
}

// ---------------------------------------------------------------
// 6. ADMIN (desktop): 2FA OTP, Dashboard, Billing Checkout, System Settings (core tabs)
// ---------------------------------------------------------------
async function auditAdminCore(page, device) {
  await visitAndCapture(page, '/admin/dashboard', {
    role: 'admin',
    device,
    category: 'pages',
    name: 'dashboard-overview',
    state: 'loaded',
  });

  await visitAndCapture(page, '/admin/billing', {
    role: 'admin',
    device,
    category: 'pages',
    name: 'subscription-billing',
    state: 'loaded',
  });

  if (
    await safeClick(
      page,
      'button:has-text("Nâng cấp"), button:has-text("Đăng ký Pro"), button:has-text("Dùng thử")',
    )
  ) {
    await capture(page, {
      role: 'admin',
      device,
      category: 'modals',
      name: 'subscription-checkout',
      state: 'opened',
      fullPage: false,
    });
    await closeTopModal(page);
  }

  await visitAndCapture(page, '/admin/settings', {
    role: 'admin',
    device,
    category: 'pages',
    name: 'system-settings',
    state: 'general-tab',
  });

  // Capture key operational settings tabs (Payment, Operation, Bill)
  const keySettingsTabs = [
    { label: 'Thanh toán', name: 'settings-payment' },
    { label: 'Vận hành', name: 'settings-operation' },
    { label: 'Hóa đơn', name: 'settings-bill' },
  ];
  for (const tab of keySettingsTabs) {
    if (await safeClick(page, `aside nav button:has-text("${tab.label}")`)) {
      await capture(page, {
        role: 'admin',
        device,
        category: 'features',
        name: tab.name,
        state: 'active',
      });
    }
  }
}

async function runPhase4Audit() {
  console.log('===============================================================');
  console.log('🚀 STARTING CORE FLOWS PLAYWRIGHT UI CAPTURE');
  console.log('===============================================================');

  const browser = await chromium.launch({ headless: true });

  async function createRoleSession(role, email, password, device) {
    const vp = VIEWPORTS[device];
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
    });
    const page = await ctx.newPage();
    attachLoggers(page, role);

    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1500);
    return { ctx, page };
  }

  // 1. CUSTOMER (mobile)
  await auditCustomerCore(browser);

  // 2. STAFF (tablet + mobile)
  console.log('\n🟢 [2/6] STAFF Core Flows (tablet + mobile)...');
  const staffEmail = process.env.AUDIT_STAFF_EMAIL || 'staff@gmail.com';
  const staffPass = process.env.AUDIT_STAFF_PASSWORD || 'staff123';
  for (const device of ROLE_DEVICE_MATRIX.staff) {
    try {
      const { ctx, page } = await createRoleSession('staff', staffEmail, staffPass, device);
      await auditStaffCore(page, device);
      await ctx.close();
    } catch (err) {
      console.error(`Staff audit error on ${device}:`, err.message);
    }
  }

  // 3. CASHIER (tablet + desktop)
  console.log('\n🟣 [3/6] CASHIER Core Flows (tablet + desktop)...');
  const cashierEmail = process.env.AUDIT_CASHIER_EMAIL || 'cashier@gmail.com';
  const cashierPass = process.env.AUDIT_CASHIER_PASSWORD || 'cashier123';
  for (const device of ROLE_DEVICE_MATRIX.cashier) {
    try {
      const { ctx, page } = await createRoleSession('cashier', cashierEmail, cashierPass, device);
      await auditCashierCore(page, device);
      await ctx.close();
    } catch (err) {
      console.error(`Cashier audit error on ${device}:`, err.message);
    }
  }

  // 4. CHEF (tablet + desktop)
  console.log('\n🟠 [4/6] CHEF Core Flows (tablet + desktop)...');
  const chefEmail = process.env.AUDIT_CHEF_EMAIL || 'chef@gmail.com';
  const chefPass = process.env.AUDIT_CHEF_PASSWORD || 'chef123';
  for (const device of ROLE_DEVICE_MATRIX.chef) {
    try {
      const { ctx, page } = await createRoleSession('chef', chefEmail, chefPass, device);
      await auditChefCore(page, device);
      await ctx.close();
    } catch (err) {
      console.error(`Chef audit error on ${device}:`, err.message);
    }
  }

  // 5. MANAGER (desktop)
  console.log('\n🟡 [5/6] MANAGER Core Flows (desktop)...');
  const managerEmail = process.env.AUDIT_MANAGER_EMAIL || 'manager@gmail.com';
  const managerPass = process.env.AUDIT_MANAGER_PASSWORD || 'manager123';
  for (const device of ROLE_DEVICE_MATRIX.manager) {
    try {
      const { ctx, page } = await createRoleSession('manager', managerEmail, managerPass, device);
      await auditManagerCore(page, device);
      await ctx.close();
    } catch (err) {
      console.error(`Manager audit error on ${device}:`, err.message);
    }
  }

  // 6. ADMIN (desktop, 2FA + exclusive governance flows)
  console.log('\n🔴 [6/6] ADMIN Core Flows (desktop, 2FA + Settings & Billing)...');
  const adminEmail = process.env.AUDIT_ADMIN_EMAIL || process.env.DEV_ADMIN_EMAIL || 'admin@gmail.com';
  const adminPass =
    process.env.AUDIT_ADMIN_PASSWORD || process.env.DEV_ADMIN_PASSWORD || 'admin123';
  for (const device of ROLE_DEVICE_MATRIX.admin) {
    try {
      const { ctx, page } = await createRoleSession('admin', adminEmail, adminPass, device);

      const otpInput = page.locator('input[pattern="[0-9]*"], input[placeholder="••••••"]');
      if (await otpInput.first().isVisible().catch(() => false)) {
        await capture(page, {
          role: 'admin',
          device,
          category: 'modals',
          name: '2fa-otp-prompt',
          state: 'opened',
          fullPage: false,
        });

        const otp = resolveAdmin2faOtp();
        if (!otp) {
          console.warn('⚠️ Could not obtain Admin 2FA OTP, skipped authenticated admin routes.');
          await ctx.close();
          continue;
        }
        console.log(`🔑 Verified Admin OTP: ${otp}`);
        await otpInput.first().fill(otp);
        await page.click('button:has-text("XÁC NHẬN ĐĂNG NHẬP")');
        await page.waitForTimeout(1500);
      }

      await auditAdminCore(page, device);
      await ctx.close();
    } catch (err) {
      console.error(`Admin audit error on ${device}:`, err.message);
    }
  }

  await browser.close();
  browserErrorsStream.end();
  networkErrorsStream.end();

  fs.writeFileSync(
    path.join(ARTIFACTS_DIR, 'audit_summary.json'),
    JSON.stringify(auditMetrics, null, 2),
    'utf8',
  );

  console.log('\n===============================================================');
  console.log('🎉 CORE FLOWS UI CAPTURE COMPLETED!');
  console.log(`📊 Total Screenshots Captured: ${auditMetrics.totalScreenshots}`);
  console.log(
    `📱 Devices: Desktop: ${auditMetrics.byDevice.desktop} | Tablet: ${auditMetrics.byDevice.tablet} | Mobile: ${auditMetrics.byDevice.mobile}`,
  );
  console.log('👥 Roles:', auditMetrics.byRole);
  console.log(`⚠️ Logged Browser Errors: ${auditMetrics.browserErrors.length}`);
  console.log(`🌐 Logged Network Failures: ${auditMetrics.networkErrors.length}`);
  console.log('===============================================================');
}

runPhase4Audit().catch((err) => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
