import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('CursorLoadMoreBar is exported, token-styled, and localized VI/EN', () => {
  const uiBarrel = readFrontend('src/shared/ui/index.js');
  assert.match(uiBarrel, /export\s*\{[^}]*CursorLoadMoreBar[^}]*\}\s*from\s*'\.\/CursorLoadMoreBar\.jsx'/);

  const bar = readFrontend('src/shared/ui/CursorLoadMoreBar.jsx');
  assert.match(bar, /var\(--qros-/);
  assert.match(bar, /Tải thêm/);
  assert.match(bar, /Load more/);
  assert.match(bar, /Đã hiển thị toàn bộ/);
  assert.match(bar, /All items loaded/);
  assert.match(bar, /disabled=\{loading\}/);
});

test('OrderHistory filters default to 25, debounce search, omit status from summaryParams, and use infinite cursor query', () => {
  const filters = readFrontend('src/features/order-management/model/useOrderHistoryFilters.js');
  assert.match(filters, /DEFAULT_ORDER_HISTORY_PAGE_SIZE = 25/);
  assert.match(filters, /useDebouncedValue\(searchTerm,\s*300\)/);
  const summaryMatch = filters.match(/const summaryParams = useMemo\(([\s\S]*?)\n\s+\);/);
  assert.ok(summaryMatch, 'expected summaryParams useMemo block');
  assert.doesNotMatch(summaryMatch[1], /\bstatus\b/);
  assert.match(filters, /const cursorFilterParams = useMemo\([\s\S]*?\.\.\.summaryParams,[\s\S]*?\.\.\.\(status && \{ status \}\),[\s\S]*?size: itemsPerPage/);

  const hook = readFrontend('src/features/order-management/model/useOrderHistory.js');
  assert.match(hook, /useOrdersHistoryInfiniteQuery\(filters\.cursorFilterParams\)/);
  assert.match(hook, /useOrderAnalyticsQuery\(filters\.summaryParams\)/);
  assert.match(hook, /allCount/);
  assert.match(hook, /completedCount/);
  assert.match(hook, /completedRevenue/);
  assert.match(hook, /awaitingCount/);
  assert.match(hook, /awaitingAmount/);
  assert.match(hook, /preparingCount/);
  assert.match(hook, /cancelledCount/);
  assert.match(hook, /deduplicateOrdersById/);

  const view = readFrontend('src/features/order-management/ui/OrderHistory.jsx');
  assert.match(view, /<CursorLoadMoreBar/);
  assert.doesNotMatch(view, /<PaginationControls/);
});

test('StockMovements uses cursor pagination with size 20 enabled on history tab and no client slice cap', () => {
  const hook = readFrontend('src/features/inventory-management/model/useInventoryData.js');
  assert.match(hook, /useStockMovementsInfiniteQuery\(/);
  assert.match(hook, /size:\s*20/);
  assert.match(hook, /enabled:\s*activeTab === 'history'/);
  assert.match(hook, /deduplicateMovements/);

  const list = readFrontend('src/features/inventory-management/ui/components/MovementList.jsx');
  assert.match(list, /<CursorLoadMoreBar/);
  assert.match(list, /MOVEMENT_TYPE_OPTIONS/);
  assert.doesNotMatch(list, /\.slice\(/);
  assert.doesNotMatch(list, /<PaginationControls/);
  assert.doesNotMatch(list, /size:\s*100/);
});

test('ProfileSecurityAuditSection uses debounced actorEmail, new TOTP failure filters, cursor API (size 25), and CursorLoadMoreBar', () => {
  const audit = readFrontend('src/features/profile-management/ui/ProfileSecurityAuditSection.jsx');
  assert.match(audit, /AUDIT_PAGE_SIZE = 25/);
  assert.match(audit, /useDebouncedValue\(actorEmail,\s*300\)/);
  assert.match(audit, /'TOTP_SETUP_FAILED'/);
  assert.match(audit, /'TOTP_CONFIRM_FAILED'/);
  assert.match(audit, /'TOTP_DISABLE_FAILED'/);
  assert.match(audit, /authService\.getSecurityAuditLogsCursor\(/);
  assert.match(audit, /<CursorLoadMoreBar/);
  assert.doesNotMatch(audit, /<PaginationControls/);
});

test('RevenueStats uses cursor pagination (size 20) with deduplication and CursorLoadMoreBar', () => {
  const revenue = readFrontend('src/features/analytics/ui/RevenueStats.jsx');
  assert.match(revenue, /REVENUE_ORDERS_PAGE_SIZE = 20/);
  assert.match(revenue, /useInfiniteQuery\(/);
  assert.match(revenue, /analyticsService\.getOrdersCursor\(/);
  assert.match(revenue, /queryKeys\.analytics\.ordersCursor\(/);
  assert.match(revenue, /deduplicateOrders/);
  assert.match(revenue, /<CursorLoadMoreBar/);
  assert.doesNotMatch(revenue, /analyticsService\.getOrders\(/);
  assert.doesNotMatch(revenue, /showAllOrders/);
});
