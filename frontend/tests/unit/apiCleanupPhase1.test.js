import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('orderService drops dead order wrappers and stops sending unused userId to kitchen APIs', () => {
  const source = readFrontend('src/entities/order/api/orderService.js');

  assert.doesNotMatch(source, /\bupdateOrderStatus\s*:/);
  assert.doesNotMatch(source, /\bcancelOrder\s*:/);
  assert.doesNotMatch(source, /\buserId\b/);

  assert.match(source, /markItemPrepared:\s*\(itemId\)\s*=>\s*api\.patch\(`\/kitchen\/items\/\$\{itemId\}\/prepared`\)/);
  assert.match(
    source,
    /updateItemStatus:\s*\(itemId,\s*status\)\s*=>\s*api\.patch\(`\/kitchen\/items\/\$\{itemId\}\/status`,\s*\{\s*status\s*\}\)/,
  );
  assert.match(
    source,
    /batchUpdateItemStatus:\s*\(itemIds,\s*status\)\s*=>\s*api\.patch\('\/kitchen\/items\/batch-status',\s*\{\s*itemIds,\s*status\s*\}\)/,
  );
});

test('kitchen and order-detail callers no longer pass userId and useKitchenOrders drops useAuth', () => {
  const orderDetailActions = readFrontend('src/widgets/order-modals/model/useOrderDetailActions.js');
  assert.doesNotMatch(orderDetailActions, /\buserId\b/);
  assert.match(orderDetailActions, /orderService\.markItemPrepared\(itemId\)/);

  const orderDetailModal = readFrontend('src/widgets/order-modals/ui/OrderDetailModal.jsx');
  assert.doesNotMatch(orderDetailModal, /userId\s*:\s*user\?\.userId/);
  assert.match(orderDetailModal, /useAuth\(\)/);

  const kitchenOrders = readFrontend('src/features/kitchen-board/model/useKitchenOrders.js');
  assert.doesNotMatch(kitchenOrders, /\buseAuth\b/);
  assert.doesNotMatch(kitchenOrders, /\buserId\b/);
  assert.match(kitchenOrders, /orderService\.updateItemStatus\(itemId,\s*newStatus\)/);
  assert.match(kitchenOrders, /orderService\.batchUpdateItemStatus\(idsToProcess,\s*newStatus\)/);
});

test('dead wrappers are removed from inventory, analytics, auth, and profile services', () => {
  const inventoryService = readFrontend('src/entities/inventory/api/inventoryService.js');
  assert.doesNotMatch(inventoryService, /\bgetItems\s*:/);
  assert.doesNotMatch(inventoryService, /\bgetItemsDeduped\b/);
  assert.match(inventoryService, /\bgetItemPage\s*:/);
  assert.match(inventoryService, /\bgetActiveItems\s*:/);

  const analyticsService = readFrontend('src/entities/analytics/api/analyticsService.js');
  assert.doesNotMatch(analyticsService, /\bgetDishTrend\s*:/);
  assert.doesNotMatch(analyticsService, /\bgetRevenueForecast\s*:/);
  assert.doesNotMatch(analyticsService, /\bgetPopularDishesForecast\s*:/);
  assert.doesNotMatch(analyticsService, /\bclearCache\s*:/);
  assert.doesNotMatch(analyticsService, /\bclearAnalyticsCache\b/);
  assert.match(analyticsService, /\bgetDashboardSummary\s*:/);

  const authService = readFrontend('src/entities/session/api/authService.js');
  assert.doesNotMatch(authService, /\brefresh\s*:/);
  assert.doesNotMatch(authService, /\brefreshAccessToken\b/);

  const profileService = readFrontend('src/entities/user/api/profileService.js');
  const profileExport = profileService.slice(profileService.indexOf('export const profileService'));
  assert.doesNotMatch(profileExport, /\bclearCache\s*:/);
  assert.match(profileService, /clearProfileCache\(\)/);
});
