import { normalizeZero } from './primitives.js';

const currencyIntegerFormatter = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Format currency in vi-VN with dot thousands separator, no decimals, and uniform "VND" suffix
 * (e.g. "150.000 VND"). Never uses the "₫" symbol.
 */
export const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  const safe = Number.isFinite(num) ? normalizeZero(Math.round(num)) : 0;
  return `${currencyIntegerFormatter.format(safe)} VND`;
};

/**
 * Format number or stock/recipe quantity in vi-VN (dot thousands separator, comma decimal separator),
 * stripping trailing fractional zeros by default (up to 3 decimals).
 */
export const formatNumber = (value, options = {}) => {
  const { minimumFractionDigits = 0, maximumFractionDigits = 3 } = options;
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  const threshold = 0.5 * 10 ** -maximumFractionDigits;
  const safe = Math.abs(num) < threshold ? 0 : normalizeZero(num);
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safe);
};

/**
 * Format percentage in vi-VN with at most 1 decimal place (e.g. "12,5%", "10%").
 */
export const formatPercent = (value, options = {}) => {
  const {
    isRatio = false,
    maximumFractionDigits = 1,
    minimumFractionDigits = 0,
    showSign = false,
  } = options;
  const raw = Number(value ?? 0);
  if (!Number.isFinite(raw)) return '0%';
  const pct = isRatio ? raw * 100 : raw;
  const threshold = 0.5 * 10 ** -maximumFractionDigits;
  const safe = Math.abs(pct) < threshold ? 0 : normalizeZero(pct);
  const formatted = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safe);
  const prefix = showSign && safe > 0 ? '+' : '';
  return `${prefix}${formatted}%`;
};

/**
 * Format compact VND amount for chart axes (e.g. "1,5tr", "200k", "0").
 */
export const formatCompactCurrency = (value) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  const abs = Math.abs(num);
  if (abs >= 1_000_000) {
    return `${formatNumber(num / 1_000_000, { maximumFractionDigits: 1 })}tr`;
  }
  if (abs >= 1_000) {
    return `${formatNumber(num / 1_000, { maximumFractionDigits: 0 })}k`;
  }
  return formatNumber(num, { maximumFractionDigits: 0 });
};
