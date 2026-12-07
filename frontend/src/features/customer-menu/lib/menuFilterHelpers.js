/**
 * Normalizes Vietnamese/Unicode text for accent-insensitive menu keyword matching.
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

/**
 * Filters menu items by selected category and optional keyword query (matching name or category).
 * @param {Array} items
 * @param {{ selectedCategory?: string|number, searchQuery?: string }} options
 * @returns {Array}
 */
export function filterCustomerMenuItems(items, { selectedCategory = 'all', searchQuery = '' } = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const categoryFiltered =
    selectedCategory === 'all'
      ? safeItems
      : safeItems.filter((item) => item?.category?.id === parseInt(selectedCategory, 10));

  const normalizedQuery = normalizeSearchText(searchQuery);
  if (!normalizedQuery) {
    return categoryFiltered;
  }

  return categoryFiltered.filter((item) => {
    const nameMatch = normalizeSearchText(item?.name).includes(normalizedQuery);
    const descMatch = normalizeSearchText(item?.description).includes(normalizedQuery);
    const categoryMatch = normalizeSearchText(item?.category?.name).includes(normalizedQuery);
    return nameMatch || descMatch || categoryMatch;
  });
}

/**
 * Resolves whether customer ordering should be blocked upfront on SCR-05
 * due to restaurant settings, inactive table, invalid table code, or tampered QR signature.
 */
export function resolveCustomerOrderingBlock({
  tableCode,
  isSessionError = false,
  tableInfo = null,
  restaurantSettings = {},
} = {}) {
  const settingsUnavailable = Boolean(
    restaurantSettings?.maintenanceMode || restaurantSettings?.orderingEnabled === false,
  );
  const tableInactive = Boolean(tableInfo && tableInfo.status === 'INACTIVE');
  const invalidQr = Boolean(
    tableCode &&
      (isSessionError ||
        (tableInfo && (tableInfo.qrValid === false || tableInfo.canStartSession === false && !tableInactive))),
  );
  const orderingBlocked = settingsUnavailable || tableInactive || invalidQr;

  return {
    settingsUnavailable,
    invalidQr,
    tableInactive,
    orderingBlocked,
  };
}
