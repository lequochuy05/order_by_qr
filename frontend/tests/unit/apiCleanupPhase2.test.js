import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readRepo = (relativePath) => readFileSync(resolve(testDir, '../../..', relativePath), 'utf8');

test('publicMenuService and publicMenuQueries consolidate customer menu loading onto /public/catalog', () => {
  const service = readRepo('frontend/src/entities/public-menu/api/publicMenuService.js');
  assert.match(service, /getCatalog:\s*\(\)\s*=>\s*api\.get\('\/public\/catalog'\)/);
  assert.doesNotMatch(service, /\bgetCategories\s*:/);
  assert.doesNotMatch(service, /\bgetAllMenuItems\s*:/);
  assert.doesNotMatch(service, /\bgetCombos\s*:/);

  const queries = readRepo('frontend/src/entities/public-menu/api/publicMenuQueries.js');
  assert.match(queries, /publicMenuService\.getCatalog\(\)/);
  assert.match(queries, /catalogRes\?\.categories/);
  assert.match(queries, /catalogRes\?\.menuItems/);
  assert.match(queries, /catalogRes\?\.combos/);
});

test('orderService and callers use consolidated kitchen status and order-item delete endpoints', () => {
  const orderService = readRepo('frontend/src/entities/order/api/orderService.js');
  assert.doesNotMatch(orderService, /\bmarkItemPrepared\s*:/);
  assert.doesNotMatch(orderService, /\bcancelKitchenItem\s*:/);
  assert.doesNotMatch(orderService, /\/kitchen\/items\/\$\{[^}]+\}\/prepared/);
  assert.doesNotMatch(orderService, /api\.delete\(`\/kitchen\/items\//);

  const orderDetailActions = readRepo('frontend/src/widgets/order-modals/model/useOrderDetailActions.js');
  assert.match(
    orderDetailActions,
    /orderService\.updateItemStatus\(itemId,\s*ORDER_ITEM_STATUSES\.FINISHED\)/,
  );

  const kitchenOrders = readRepo('frontend/src/features/kitchen-board/model/useKitchenOrders.js');
  assert.match(kitchenOrders, /orderService\.deleteOrderItem\(itemId,\s*reason\)/);
});

test('QA E2E scripts target consolidated /public/catalog and DELETE /orders/items endpoints', () => {
  const batch1 = readRepo('scripts/qa_e2e_baseline_batch1.js');
  assert.match(batch1, /\*\*\/api\/v1\/public\/catalog\*/);
  assert.match(batch1, /json\.data\.categories\.push/);
  assert.doesNotMatch(batch1, /\*\*\/api\/v1\/public\/categories\*/);

  const batch2 = readRepo('scripts/qa_e2e_baseline_batch2.js');
  assert.match(batch2, /apiReq\('DELETE',\s*`\/api\/v1\/orders\/items\/\$\{itemToCancel\.id\}/);
  assert.doesNotMatch(batch2, /apiReq\('DELETE',\s*`\/api\/v1\/kitchen\/items\//);
});
