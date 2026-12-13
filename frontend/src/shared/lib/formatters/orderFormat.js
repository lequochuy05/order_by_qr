import { EMPTY_VALUE } from './primitives.js';
import { formatNumber } from './currency.js';

/**
 * Formats an order identifier canonically as "#123" (or "Đơn #123" / "Order #123" when withNoun is true).
 * Never truncates the ID.
 */
export const formatOrderCode = (orderOrId, options = {}) => {
  const { withNoun = false, language = 'vi', fallback = EMPTY_VALUE } = options;
  const rawId =
    orderOrId !== null && typeof orderOrId === 'object'
      ? (orderOrId.orderId ?? orderOrId.id)
      : orderOrId;

  if (rawId === null || rawId === undefined) return fallback;
  const normalized = String(rawId).trim().replace(/^#+/, '');
  if (!normalized) return fallback;
  if (!withNoun) return `#${normalized}`;
  return language === 'en' ? `Order #${normalized}` : `Đơn #${normalized}`;
};

/**
 * Formats order source / table display cleanly without duplicated prefixes:
 * - Takeaway -> "Mang về" / "Takeaway"
 * - Merged session ("Table 01 + 02") -> "Bàn 01 + 02" / "Table 01 + 02"
 * - Single table ("01" or "Bàn 01") -> "Bàn 01" / "Table 01"
 * - Unassigned -> "Chưa gán bàn" / "Unassigned"
 */
export const formatOrderSource = (target, options = {}) => {
  const { language = 'vi', includePrefix = true } = options;
  const isEn = language === 'en';
  const takeawayLabel = isEn ? 'Takeaway' : 'Mang về';
  const unassignedLabel = isEn ? 'Unassigned' : 'Chưa gán bàn';

  if (target === null || target === undefined || target === '') {
    return unassignedLabel;
  }

  let rawLabel = '';
  if (typeof target === 'object') {
    if (String(target.orderType || '').toUpperCase() === 'TAKEAWAY') {
      return takeawayLabel;
    }
    rawLabel =
      target.tableDisplayName ??
      target.displayName ??
      target.tableNumber ??
      target.table?.displayName ??
      target.table?.tableNumber ??
      '';
  } else {
    rawLabel = String(target);
  }

  const trimmed = String(rawLabel ?? '').trim();
  if (!trimmed) return unassignedLabel;

  const upper = trimmed.toUpperCase();
  if (upper === 'TAKEAWAY' || upper === 'MANG VỀ' || upper === 'MANG ĐI') {
    return takeawayLabel;
  }
  if (
    upper === 'UNASSIGNED' ||
    upper === 'CHƯA GÁN' ||
    upper === 'CHƯA GÁN BÀN' ||
    upper === 'BÀN CHƯA GÁN BÀN'
  ) {
    return unassignedLabel;
  }

  const stripped = trimmed
    .replace(/^(?:bàn|table)\s+/i, '')
    .replace(/\+\s*(?:bàn|table)\s+/gi, '+ ')
    .trim();

  if (!stripped) return unassignedLabel;
  if (!includePrefix) return stripped;
  return `${isEn ? 'Table' : 'Bàn'} ${stripped}`;
};

/**
 * Formats dish/item counts consistently ("12 món" / "12 items").
 */
export const formatItemCount = (count, language = 'vi') => {
  const num = Number(count ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = formatNumber(safe, { maximumFractionDigits: 0 });
  if (language === 'en') {
    return `${formatted} ${Math.abs(safe) === 1 ? 'item' : 'items'}`;
  }
  return `${formatted} món`;
};
