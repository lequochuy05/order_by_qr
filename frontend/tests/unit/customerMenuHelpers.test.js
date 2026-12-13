import test from 'node:test';
import assert from 'node:assert/strict';

import {
  filterCustomerMenuItems,
  normalizeSearchText,
  resolveCustomerOrderingBlock,
} from '../../src/features/customer-menu/lib/menuFilterHelpers.js';
import { translations } from '../../src/shared/lib/i18n/translations.js';

const SAMPLE_ITEMS = [
  { id: 1, name: 'Trà Đào Cam Sả', description: 'Đồ uống thanh nhiệt', category: { id: 10, name: 'Đồ Uống' } },
  { id: 2, name: 'Ba Chỉ Bò Mỹ Nướng', description: 'Thịt nướng BBQ', category: { id: 20, name: 'Món Nướng' } },
  { id: 3, name: 'Salad Ức Gà', description: 'Món khai vị nhẹ', category: { id: 30, name: 'Khai Vị' } },
];

test('normalizeSearchText strips Vietnamese diacritics and folds đ/Đ', () => {
  assert.equal(normalizeSearchText('  Trà Đào Cam Sả  '), 'tra dao cam sa');
  assert.equal(normalizeSearchText('Đồ Uống Đá'), 'do uong da');
});

test('filterCustomerMenuItems filters by category and accent-insensitive keyword', () => {
  const byKeyword = filterCustomerMenuItems(SAMPLE_ITEMS, {
    selectedCategory: 'all',
    searchQuery: 'tra dao',
  });
  assert.deepEqual(
    byKeyword.map((i) => i.id),
    [1],
  );

  const byCategoryAndKeyword = filterCustomerMenuItems(SAMPLE_ITEMS, {
    selectedCategory: 20,
    searchQuery: 'nuong',
  });
  assert.deepEqual(
    byCategoryAndKeyword.map((i) => i.id),
    [2],
  );

  const noMatches = filterCustomerMenuItems(SAMPLE_ITEMS, {
    selectedCategory: 'all',
    searchQuery: 'mon-khong-ton-tai-xyz',
  });
  assert.deepEqual(noMatches, []);
});

test('resolveCustomerOrderingBlock detects tampered QR, inactive table, and active valid table', () => {
  const invalidQrState = resolveCustomerOrderingBlock({
    tableCode: 'TB-B02',
    isSessionError: false,
    tableInfo: { status: 'AVAILABLE', qrValid: false, canStartSession: false },
    restaurantSettings: { maintenanceMode: false, orderingEnabled: true },
  });
  assert.equal(invalidQrState.invalidQr, true);
  assert.equal(invalidQrState.tableInactive, false);
  assert.equal(invalidQrState.orderingBlocked, true);

  const inactiveTableState = resolveCustomerOrderingBlock({
    tableCode: 'TB-B03',
    isSessionError: false,
    tableInfo: { status: 'INACTIVE', qrValid: true, canStartSession: false },
    restaurantSettings: { maintenanceMode: false, orderingEnabled: true },
  });
  assert.equal(inactiveTableState.tableInactive, true);
  assert.equal(inactiveTableState.invalidQr, false);
  assert.equal(inactiveTableState.orderingBlocked, true);

  const validState = resolveCustomerOrderingBlock({
    tableCode: 'TB-B02',
    isSessionError: false,
    tableInfo: { status: 'AVAILABLE', qrValid: true, canStartSession: true },
    restaurantSettings: { maintenanceMode: false, orderingEnabled: true },
  });
  assert.equal(validState.orderingBlocked, false);
});

test('customerMenu i18n dictionaries define matching non-empty VI and EN keys', () => {
  const viCopy = translations.vi.customerMenu || {};
  const enCopy = translations.en.customerMenu || {};
  const viKeys = Object.keys(viCopy).sort();
  const enKeys = Object.keys(enCopy).sort();
  assert.ok(viKeys.length >= 25);
  assert.deepEqual(viKeys, enKeys);
  for (const key of viKeys) {
    assert.ok(String(viCopy[key]).trim().length > 0, `Missing VI copy for ${key}`);
    assert.ok(String(enCopy[key]).trim().length > 0, `Missing EN copy for ${key}`);
  }
});
