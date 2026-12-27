export const extractTableNumberLabel = (request) => {
  const raw = String(request?.tableNumber ?? request?.tableCode ?? request?.tableId ?? '--')
    .trim()
    .replace(/^(?:bàn|table)\s+/i, '');
  if (!raw) return '--';
  if (/^\d+$/.test(raw)) {
    return raw.padStart(2, '0');
  }
  return raw.toUpperCase();
};

export const getTableLabelSizeClass = (label) => {
  const len = String(label || '').length;
  if (len <= 3) return 'text-3xl';
  if (len <= 6) return 'text-xl sm:text-2xl';
  return 'text-base sm:text-lg';
};
