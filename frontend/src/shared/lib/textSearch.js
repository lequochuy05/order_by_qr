/**
 * Normalizes Vietnamese/Unicode text for accent-insensitive keyword matching.
 * @param {string} value
 * @returns {string}
 */
export function normalizeSearchText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}
