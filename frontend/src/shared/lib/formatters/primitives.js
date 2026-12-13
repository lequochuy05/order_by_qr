export const EMPTY_VALUE = '—';

export const toNumber = (value) => Number(value || 0);

export const normalizeZero = (num) => (Object.is(num, -0) ? 0 : num);

/**
 * Normalizes coupon/voucher/table/SKU codes with trim + uppercase.
 */
export const normalizeCode = (code) =>
  String(code ?? '')
    .trim()
    .toUpperCase();
