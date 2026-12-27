const FORMULA_PREFIX_PATTERN = /^[ \t\r\n]*[=+\-@\t\r]/;

/**
 * Escapes a CSV cell value and neutralizes spreadsheet formula injection (CWE-1236).
 */
export const escapeCsvValue = (value) => {
  const raw = String(value ?? '');
  const safe = FORMULA_PREFIX_PATTERN.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
};
