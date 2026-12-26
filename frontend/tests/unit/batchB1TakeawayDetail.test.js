import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('BD-01 / BUG-FE-026: orderService exposes getActiveTakeawayOrderById without changing getOrderById', () => {
  const orderServiceSource = readSrc('entities/order/api/orderService.js');

  assert.match(orderServiceSource, /getOrderById:\s*\(id\)\s*=>\s*api\.get\(`\/orders\/\$\{id\}`\)/);
  assert.match(
    orderServiceSource,
    /getActiveTakeawayOrderById:\s*\(id\)\s*=>\s*api\.get\(`\/orders\/active-takeaway\/\$\{id\}`\)/,
  );
});

test('BD-01 / BUG-FE-026: TakeawayManagement uses active-takeaway detail endpoint for handleDetail and OrderDetailModal reload while keeping handlePay gated', () => {
  const source = readSrc('features/takeaway-management/ui/TakeawayManagement.jsx');

  const handleDetailBlock = source.slice(
    source.indexOf('const handleDetail ='),
    source.indexOf('const handlePay ='),
  );
  assert.match(handleDetailBlock, /orderService\.getActiveTakeawayOrderById\(order\.id\)/);
  assert.doesNotMatch(handleDetailBlock, /orderService\.getOrderById\(/);
  assert.match(handleDetailBlock, /status === 403 \|\| status === 404/);

  const handlePayStart = source.indexOf('const handlePay =');
  const handlePayBlock = source.slice(handlePayStart, source.indexOf('return (', handlePayStart));
  assert.match(handlePayBlock, /if \(!canPay \|\| order\?\.paymentStatus === 'PAID'\) return;/);

  const onOrderUpdateBlock = source.slice(
    source.indexOf('onOrderUpdate='),
    source.indexOf('<PaymentModal'),
  );
  assert.match(onOrderUpdateBlock, /\{ reloadOrder = true \} = \{\}/);
  assert.match(
    onOrderUpdateBlock,
    /orderService\.getActiveTakeawayOrderById\(detailModal\.order\.id\)/,
  );
  assert.doesNotMatch(onOrderUpdateBlock, /orderService\.getOrderById\(/);
  assert.match(onOrderUpdateBlock, /status === 403 \|\| status === 404/);
  assert.match(onOrderUpdateBlock, /setDetailModal\(\{ open: false, order: null \}\)/);
});
