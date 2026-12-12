import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('REM-004 / BUG-FE-027: ServiceRequestCard resolves assignee against AuthContext userId', () => {
  const authContextSource = readSrc('entities/session/model/AuthContext.jsx');
  const cardSource = readSrc('features/service-requests/ui/ServiceRequestCard.jsx');

  assert.match(authContextSource, /userId:\s*data\.userId/);
  assert.match(cardSource, /currentUser\?\.userId\s*\?\?\s*currentUser\?\.id/);
  assert.doesNotMatch(cardSource, /String\(request\.claimedByUserId\)\s*===\s*String\(currentUser\.id\)/);
});

test('REM-006 / BUG-AG-001: OrderingPage keys CustomerMenu by tableCode and useCustomerMenuSession syncs on tableCode change', () => {
  const orderingPageSource = readSrc('pages/customer/OrderingPage.jsx');
  const sessionHookSource = readSrc('features/customer-menu/model/useCustomerMenuSession.js');

  assert.match(orderingPageSource, /useParams\(\)/);
  assert.match(orderingPageSource, /<CustomerMenu[\s\S]*key=\{tableCode \|\| 'unassigned'\}/);
  assert.match(
    sessionHookSource,
    /useEffect\(\(\)\s*=>\s*\{[\s\S]*getSessionStorageKey\(tableCode\)[\s\S]*\},\s*\[tableCode\]\)/,
  );
});

test('REM-007 / BUG-FE-014: CustomerMenuOverlays assigns distinct keys to closed overlays', () => {
  const overlaysSource = readSrc('features/customer-menu/ui/CustomerMenuOverlays.jsx');

  assert.match(overlaysSource, /'item-options-closed'/);
  assert.match(overlaysSource, /'order-success-closed'/);
  assert.doesNotMatch(overlaysSource, /['"]closed['"]/);
});
