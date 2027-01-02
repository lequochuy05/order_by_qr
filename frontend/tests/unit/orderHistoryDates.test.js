import assert from 'node:assert/strict';
import test from 'node:test';

import { formatBusinessDate } from '../../src/shared/lib/businessTime.js';
import {
  getDatePresets,
  getOrderHistoryDateRange,
  groupOrdersByDate,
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

test('formatBusinessDate normalizes date-only, local datetime, UTC ISO, and blank strings', () => {
  assert.equal(formatBusinessDate('2027-01-01'), '2027-01-01');
  assert.equal(formatBusinessDate('2027-01-01T12:43:15.123456'), '2027-01-01');
  assert.equal(formatBusinessDate('2027-01-01 12:04:00'), '2027-01-01');
  assert.equal(formatBusinessDate('2026-11-30T18:30:05Z'), '2026-12-01');
  assert.equal(formatBusinessDate(''), '');
});

test('groupOrdersByDate collapses orders on the same day into one group with accurate totals and relative labels', () => {
  const sampleOrders = [
    { id: 401, createdAt: '2027-01-01T12:43:15.123456', status: 'COMPLETED', finalAmount: 145800 },
    { id: 400, createdAt: '2027-01-01T12:04:02.654321', status: 'COMPLETED', finalAmount: 276000 },
    { id: 399, createdAt: '2027-01-01T11:48:00', status: 'CANCELLED', finalAmount: 35000 },
    { id: 350, createdAt: '2026-12-31T20:15:00', status: 'COMPLETED', finalAmount: 90000 },
    { id: 310, createdAt: '2026-12-30T09:00:00', status: 'COMPLETED', finalAmount: 50000 },
  ];

  const groups = groupOrdersByDate(sampleOrders, {
    isEn: false,
    today: new Date('2027-01-02T13:00:00+07:00'),
  });

  assert.equal(groups.length, 3);
  assert.deepEqual(
    groups.map((g) => g.dateKey),
    ['2027-01-01', '2026-12-31', '2026-12-30'],
  );
  assert.equal(groups[0].label, 'Thứ 6 · 01/01/2027 · Hôm qua');
  assert.equal(groups[0].orders.length, 3);
  assert.equal(groups[0].totalAmount, 421800);
  assert.equal(groups[1].label, 'Thứ 5 · 31/12/2026');
  assert.equal(groups[1].orders.length, 1);
  assert.equal(groups[2].label, 'Thứ 4 · 30/12/2026');
  assert.equal(groups[2].orders.length, 1);
});
