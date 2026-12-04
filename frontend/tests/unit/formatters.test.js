import assert from 'node:assert/strict';
import test from 'node:test';

import {
  EMPTY_VALUE,
  USER_STATUS,
  formatCompactCurrency,
  formatCountdown,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatDayOfWeek,
  formatDaysOfWeekSummary,
  formatDurationSeconds,
  formatElapsedDuration,
  formatFileSize,
  formatItemCount,
  formatNumber,
  formatOrderCode,
  formatOrderSource,
  formatPaymentMethod,
  formatPercent,
  formatRole,
  formatStatus,
  formatTime,
  formatTimeRange,
  formatUnlimited,
  getBusinessTimeParts,
  getStatusClasses,
  normalizeCode,
  parseBusinessDate,
} from '@shared/lib';

test('formatDate formats dates as dd/MM/yyyy in Asia/Ho_Chi_Minh timezone', () => {
  assert.equal(formatDate('2026-12-01'), '01/12/2026');
  // 2026-11-30T18:30:00Z is 2026-12-01 01:30:00 in Asia/Ho_Chi_Minh (+07:00)
  assert.equal(formatDate('2026-11-30T18:30:00Z'), '01/12/2026');
  assert.equal(formatDate(new Date('2026-05-09T10:00:00+07:00')), '09/05/2026');
  assert.equal(formatDate(''), '');
  assert.equal(formatDate(null), '');
  assert.equal(formatDate(undefined), '');
  assert.equal(formatDate('invalid-date'), '');
  assert.equal(formatDate('2026-02-31'), '');
});

test('formatTime formats 24h HH:mm and optional HH:mm:ss in Asia/Ho_Chi_Minh timezone', () => {
  assert.equal(formatTime('2026-12-01T10:30:45Z'), '17:30');
  assert.equal(formatTime('2026-12-01T10:30:45Z', { includeSeconds: true }), '17:30:45');
  // Midnight must use 00:00 (h23), never 24:00
  assert.equal(formatTime('2026-12-01T00:00:05+07:00'), '00:00');
  assert.equal(formatTime('8:05'), '08:05');
  assert.equal(formatTime('17:30:09', { includeSeconds: true }), '17:30:09');
  assert.equal(formatTime(''), '');
  assert.equal(formatTime(null), '');
});

test('formatDateTime formats dd/MM/yyyy HH:mm in Asia/Ho_Chi_Minh timezone', () => {
  assert.equal(formatDateTime('2026-12-01T10:30:00Z'), '01/12/2026 17:30');
  assert.equal(
    formatDateTime('2026-12-01T10:30:09Z', { includeSeconds: true }),
    '01/12/2026 17:30:09',
  );
  assert.equal(formatDateTime('2026-12-01T17:30:00'), '01/12/2026 17:30');
  assert.equal(formatDateTime(null), '');
  assert.equal(formatDateTime(''), '');
});

test('formatCurrency formats vi-VN integer with dot separator and VND suffix without ₫', () => {
  assert.equal(formatCurrency(150000), '150.000 VND');
  assert.equal(formatCurrency(0), '0 VND');
  assert.equal(formatCurrency(-0.2), '0 VND');
  assert.equal(formatCurrency(1234567.6), '1.234.568 VND');
  assert.equal(formatCurrency(-20000), '-20.000 VND');
  assert.equal(formatCurrency(null), '0 VND');
  assert.equal(formatCurrency(undefined), '0 VND');
  assert.doesNotMatch(formatCurrency(150000), /₫/);
});

test('formatNumber uses vi-VN separators and strips trailing fractional zeros', () => {
  assert.equal(formatNumber(1250000), '1.250.000');
  assert.equal(formatNumber(1000), '1.000');
  assert.equal(formatNumber(12.5), '12,5');
  assert.equal(formatNumber('3.2500'), '3,25');
  assert.equal(formatNumber(0.1254), '0,125');
  assert.equal(formatNumber(1.23456), '1,235');
  assert.equal(formatNumber(10.0), '10');
  assert.equal(formatNumber(null), '0');
});

test('formatPercent formats vi-VN percentage with at most 1 decimal digit', () => {
  assert.equal(formatPercent(12.5), '12,5%');
  assert.equal(formatPercent(10), '10%');
  assert.equal(formatPercent(12.56), '12,6%');
  assert.equal(formatPercent(0.125, { isRatio: true }), '12,5%');
  assert.equal(formatPercent(8.34, { showSign: true }), '+8,3%');
  assert.equal(formatPercent(-4.2, { showSign: true }), '-4,2%');
  assert.equal(formatPercent(0, { showSign: true }), '0%');
});

test('formatCompactCurrency formats chart axis ticks cleanly', () => {
  assert.equal(formatCompactCurrency(1500000), '1,5tr');
  assert.equal(formatCompactCurrency(2000000), '2tr');
  assert.equal(formatCompactCurrency(200000), '200k');
  assert.equal(formatCompactCurrency(500), '500');
});

test('parseBusinessDate and getBusinessTimeParts normalize inputs to Asia/Ho_Chi_Minh (+07:00)', () => {
  const fromBare = parseBusinessDate('2026-12-01T17:30:00');
  const fromUtc = parseBusinessDate('2026-12-01T10:30:00Z');
  assert.equal(fromBare?.getTime(), fromUtc?.getTime());
  assert.equal(parseBusinessDate('2026-02-30'), null);
  assert.equal(parseBusinessDate(''), null);

  const parts = getBusinessTimeParts('2026-11-30T18:30:05Z');
  assert.deepEqual(parts, {
    year: 2026,
    month: 12,
    day: 1,
    hour: 1,
    minute: 30,
    second: 5,
    weekday: 'TUESDAY',
  });
});

test('formatDate, formatTime, and formatDateTime support custom fallback options', () => {
  assert.equal(formatDate(null, { fallback: EMPTY_VALUE }), '—');
  assert.equal(formatTime('', { fallback: EMPTY_VALUE }), '—');
  assert.equal(formatDateTime('bad', { fallback: EMPTY_VALUE }), '—');
});

test('formatOrderCode formats canonical full order IDs with optional noun', () => {
  assert.equal(formatOrderCode(123), '#123');
  assert.equal(formatOrderCode('#123'), '#123');
  assert.equal(formatOrderCode({ id: 987654 }), '#987654');
  assert.equal(formatOrderCode({ orderId: 42 }, { withNoun: true, language: 'vi' }), 'Đơn #42');
  assert.equal(formatOrderCode({ orderId: 42 }, { withNoun: true, language: 'en' }), 'Order #42');
  assert.equal(formatOrderCode(null), EMPTY_VALUE);
});

test('formatOrderSource handles single tables, merged tables, takeaway, and unassigned without double prefixes', () => {
  assert.equal(formatOrderSource({ orderType: 'TAKEAWAY' }, { language: 'vi' }), 'Mang về');
  assert.equal(formatOrderSource({ orderType: 'TAKEAWAY' }, { language: 'en' }), 'Takeaway');
  assert.equal(formatOrderSource({ tableNumber: '01' }, { language: 'vi' }), 'Bàn 01');
  assert.equal(formatOrderSource({ tableNumber: 'Bàn 01' }, { language: 'vi' }), 'Bàn 01');
  assert.equal(formatOrderSource({ tableNumber: 'Bàn 01' }, { language: 'en' }), 'Table 01');
  assert.equal(
    formatOrderSource({ tableDisplayName: 'Table 01 + 02' }, { language: 'vi' }),
    'Bàn 01 + 02',
  );
  assert.equal(
    formatOrderSource({ tableDisplayName: 'Bàn 01 + Bàn 02' }, { language: 'en' }),
    'Table 01 + 02',
  );
  assert.equal(
    formatOrderSource({ tableDisplayName: 'Bàn 01 + 02' }, { includePrefix: false }),
    '01 + 02',
  );
  assert.equal(formatOrderSource(null, { language: 'vi' }), 'Chưa gán bàn');
  assert.equal(formatOrderSource('', { language: 'en' }), 'Unassigned');
});

test('normalizeCode trims and uppercases identifiers', () => {
  assert.equal(normalizeCode('  save10  '), 'SAVE10');
  assert.equal(normalizeCode(null), '');
});

test('formatElapsedDuration formats <60m and >=60m durations and clamps negative skew', () => {
  assert.equal(formatElapsedDuration(15, { language: 'vi' }), '15 phút');
  assert.equal(formatElapsedDuration(15, { language: 'vi', compact: true }), '15p');
  assert.equal(formatElapsedDuration(1, { language: 'en' }), '1 min');
  assert.equal(formatElapsedDuration(15, { language: 'en' }), '15 mins');
  assert.equal(formatElapsedDuration(15, { language: 'en', compact: true }), '15m');
  assert.equal(formatElapsedDuration(60, { language: 'vi' }), '1g');
  assert.equal(formatElapsedDuration(60, { language: 'en' }), '1h');
  assert.equal(formatElapsedDuration(80, { language: 'vi' }), '1g 20p');
  assert.equal(formatElapsedDuration(80, { language: 'en' }), '1h 20m');

  const nowMs = Date.parse('2026-12-01T10:30:00Z');
  assert.equal(
    formatElapsedDuration('2026-12-01T10:35:00Z', { nowMs, language: 'vi', compact: true }),
    '0p',
  );
  assert.equal(
    formatElapsedDuration('2026-12-01T09:10:00Z', { nowMs, language: 'vi' }),
    '1g 20p',
  );
  assert.equal(formatElapsedDuration(null), EMPTY_VALUE);
});

test('formatCountdown and formatDurationSeconds standardize MM:SS and rounded seconds', () => {
  assert.equal(formatCountdown(299), '04:59');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-5), '00:00');

  assert.equal(formatDurationSeconds(29.2, { language: 'vi' }), '30 giây');
  assert.equal(formatDurationSeconds(29.2, { language: 'en' }), '30s');
  assert.equal(formatDurationSeconds(29.2, { language: 'vi', compact: true }), '30s');
  assert.equal(formatDurationSeconds(-1, { language: 'vi' }), '0 giây');
});

test('formatTimeRange, formatDayOfWeek, and formatDaysOfWeekSummary format schedules cleanly', () => {
  assert.equal(formatTimeRange('11:00:00', '14:30:00'), '11:00 - 14:30');
  assert.equal(formatTimeRange('', ''), EMPTY_VALUE);

  assert.equal(formatDayOfWeek('MONDAY', { short: true, language: 'vi' }), 'T2');
  assert.equal(formatDayOfWeek('SUNDAY', { short: false, language: 'vi' }), 'Chủ nhật');
  assert.equal(formatDayOfWeek('FRIDAY', { short: true, language: 'en' }), 'Fri');

  assert.equal(formatDaysOfWeekSummary([], { language: 'vi' }), 'Mọi ngày trong tuần');
  assert.equal(formatDaysOfWeekSummary([], { language: 'en' }), 'Every day');
  assert.equal(
    formatDaysOfWeekSummary(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'], {
      language: 'vi',
    }),
    'Ngày thường (T2 - T6)',
  );
  assert.equal(
    formatDaysOfWeekSummary(['SATURDAY', 'SUNDAY'], { language: 'en' }),
    'Weekend (Sat - Sun)',
  );
  assert.equal(
    formatDaysOfWeekSummary(['FRIDAY', 'MONDAY'], { language: 'vi' }),
    'T2, T6',
  );
});

test('formatItemCount, formatFileSize, formatUnlimited, formatRole, and formatPaymentMethod match QROS standards', () => {
  assert.equal(formatItemCount(12, 'vi'), '12 món');
  assert.equal(formatItemCount(1, 'en'), '1 item');
  assert.equal(formatItemCount(12, 'en'), '12 items');

  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(512 * 1024), '512 KB');
  assert.equal(formatFileSize(2.45 * 1024 * 1024), '2,45 MB');

  assert.equal(formatUnlimited('vi'), 'Vô hạn');
  assert.equal(formatUnlimited('en'), 'Unlimited');

  assert.equal(formatRole('ADMIN', 'vi'), 'Quản trị viên');
  assert.equal(formatRole('CHEF', 'en'), 'Kitchen');

  assert.equal(formatPaymentMethod('PAYOS', 'vi'), 'VietQR (PayOS)');
  assert.equal(formatPaymentMethod('ONLINE', 'en'), 'VietQR (PayOS)');
  assert.equal(formatPaymentMethod('CASH', 'vi'), 'Tiền mặt');
  assert.equal(formatPaymentMethod('CASH', 'en'), 'Cash');
  assert.equal(formatPaymentMethod(null), EMPTY_VALUE);
});

test('formatStatus returns bilingual labels and dark-mode-safe semantic classes', () => {
  assert.equal(USER_STATUS.ACTIVE.color, 'emerald');
  assert.equal(typeof getStatusClasses('emerald'), 'string');

  const activeVi = formatStatus('active', true, 'vi');
  assert.equal(activeVi.label, 'Đang bán');
  assert.equal(activeVi.color, 'emerald');
  assert.match(activeVi.classes, /dark:/);

  const inactiveVi = formatStatus('active', false, 'vi');
  assert.equal(inactiveVi.label, 'Ngừng bán');

  const soldOutVi = formatStatus('available', false, 'vi');
  assert.equal(soldOutVi.label, 'Hết món');
  assert.equal(soldOutVi.color, 'rose');

  const soldOutEn = formatStatus('available', false, 'en');
  assert.equal(soldOutEn.label, 'Sold out');

  // Boolean false maps to INACTIVE (not BANNED)
  const staffInactive = formatStatus('staff', false, 'vi');
  assert.equal(staffInactive.label, 'Ngừng hoạt động');
  assert.equal(staffInactive.color, 'slate');

  const staffBanned = formatStatus('staff', 'BANNED', 'en');
  assert.equal(staffBanned.label, 'Banned');
  assert.equal(staffBanned.color, 'rose');
});
