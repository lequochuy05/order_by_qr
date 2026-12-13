import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  getAdminPreferencesScope,
  getAdminPreferencesStorageKey,
  readAdminPreferences,
  setAdminPreferencesScope,
} from '../../src/shared/hooks/useAdminPreferences.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('REM-008 / BUG-FE-018: admin preferences storage key and state isolate per authenticated user', () => {
  const store = new Map();
  const previousDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => {
        store.set(key, String(value));
      },
      removeItem: (key) => {
        store.delete(key);
      },
    },
  });

  try {
    setAdminPreferencesScope(null);
    assert.equal(getAdminPreferencesScope(), null);
    assert.equal(getAdminPreferencesStorageKey(), 'admin_preferences');

    store.set('admin_preferences_user_4', JSON.stringify({ darkMode: true, language: 'en' }));
    store.set('admin_preferences_user_7', JSON.stringify({ darkMode: false, language: 'vi' }));

    setAdminPreferencesScope(4);
    assert.equal(getAdminPreferencesStorageKey(), 'admin_preferences_user_4');
    assert.deepEqual(readAdminPreferences(), {
      notificationSound: true,
      loudSound: false,
      darkMode: true,
      language: 'en',
    });

    setAdminPreferencesScope(7);
    assert.equal(getAdminPreferencesStorageKey(), 'admin_preferences_user_7');
    assert.deepEqual(readAdminPreferences(), {
      notificationSound: true,
      loudSound: false,
      darkMode: false,
      language: 'vi',
    });

    setAdminPreferencesScope(999);
    assert.deepEqual(readAdminPreferences(), {
      notificationSound: true,
      loudSound: false,
      darkMode: false,
      language: 'vi',
    });

    setAdminPreferencesScope(null);
    assert.equal(getAdminPreferencesStorageKey(), 'admin_preferences');
  } finally {
    setAdminPreferencesScope(null);
    if (previousDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', previousDescriptor);
    }
  }
});

test('REM-008 / BUG-FE-021: AuthContext syncs admin preferences scope on login, refresh, logout, and auth failure', () => {
  const authSource = readSrc('entities/session/model/AuthContext.jsx');
  assert.match(authSource, /setAdminPreferencesScope\(data\.userId\)/);
  assert.match(authSource, /setAdminPreferencesScope\(null\)/);
});

test('REM-009 / BUG-FE-020: operational dynamic lists use entity identifiers instead of bare array index keys', () => {
  const orderRowSource = readSrc('widgets/order-modals/ui/detail/OrderDetailItemRow.jsx');
  const topDishesSource = readSrc('features/dashboard-overview/ui/TopSellingDishesCard.jsx');
  const categorySharesSource = readSrc('features/dashboard-overview/ui/CategorySharesCard.jsx');

  assert.doesNotMatch(orderRowSource, /key=\{idx\}/);
  assert.match(orderRowSource, /key=\{opt\.id \?\? `\$\{opt\.optionName\}-\$\{opt\.optionValueName\}-\$\{idx\}`\}/);

  assert.doesNotMatch(topDishesSource, /key=\{idx\}/);
  assert.match(topDishesSource, /key=\{dish\.menuItemId \?\? dish\.id \?\? `\$\{dish\.name\}-\$\{idx\}`\}/);

  assert.doesNotMatch(categorySharesSource, /key=\{`cell-\$\{index\}`\}/);
  assert.doesNotMatch(categorySharesSource, /key=\{`legend-\$\{index\}`\}/);
});
