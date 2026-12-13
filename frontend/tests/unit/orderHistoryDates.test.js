import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getDatePresets,
  getOrderHistoryDateRange,
} from '../../src/features/order-management/lib/orderHistoryDates.js';

const TODAY = new Date('2026-06-20T12:00:00+07:00');

test('order history exposes expected date presets in VI and EN', () => {
  assert.deepEqual(
    getDatePresets('vi').map((preset) => preset.value),
    ['all', 'today', 'yesterday', '7days', '30days'],
  );
  assert.equal(getDatePresets('en')[1].label, 'Today');
});

test('today range uses the same local date for both ends', () => {
  assert.deepEqual(getOrderHistoryDateRange('today', TODAY), {
    startDate: '2026-06-20',
    endDate: '2026-06-20',
  });
});

test('yesterday range subtracts one calendar day', () => {
  assert.deepEqual(getOrderHistoryDateRange('yesterday', TODAY), {
    startDate: '2026-06-19',
    endDate: '2026-06-19',
  });
});

test('seven day range includes today', () => {
  assert.deepEqual(getOrderHistoryDateRange('7days', TODAY), {
    startDate: '2026-06-14',
    endDate: '2026-06-20',
  });
});

test('thirty day range includes today', () => {
  assert.deepEqual(getOrderHistoryDateRange('30days', TODAY), {
    startDate: '2026-05-22',
    endDate: '2026-06-20',
  });
});

test('all range has no date boundaries', () => {
  assert.deepEqual(getOrderHistoryDateRange('all', TODAY), {
    startDate: '',
    endDate: '',
  });
});

test('date range correctly crosses a year boundary', () => {
  assert.deepEqual(
    getOrderHistoryDateRange('7days', new Date('2026-01-03T12:00:00+07:00')),
    {
      startDate: '2025-12-28',
      endDate: '2026-01-03',
    },
  );
});
