import { normalizeSearchText } from '@shared/lib';
import { ORDER_STATUSES } from '@entities/order';
import { TABLE_STATUSES } from '@entities/table';

export const AREA_FILTERS = {
  ALL: 'ALL',
  UNASSIGNED: '__UNASSIGNED__',
};

export const DETAIL_PAGE_SIZE = 24;
export const COMPACT_PAGE_SIZE = 48;

export const normalizeAreaName = (area) => {
  const trimmed = String(area || '').trim();
  return trimmed || null;
};

export const extractTableAreas = (tables = []) => {
  const unique = new Set();
  for (const table of Array.isArray(tables) ? tables : []) {
    const area = normalizeAreaName(table?.area);
    if (area) unique.add(area);
  }
  return Array.from(unique).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
  );
};

export const buildAreaTabs = (tables = [], { allLabel = 'Tất cả khu vực', unassignedLabel = 'Chưa phân khu' } = {}) => {
  const list = Array.isArray(tables) ? tables : [];
  const areas = extractTableAreas(list);
  if (areas.length === 0) return [];

  const counts = new Map();
  let unassignedCount = 0;

  for (const table of list) {
    const area = normalizeAreaName(table?.area);
    if (area) {
      counts.set(area, (counts.get(area) || 0) + 1);
    } else {
      unassignedCount += 1;
    }
  }

  const tabs = [
    { id: AREA_FILTERS.ALL, label: allLabel, count: list.length },
    ...areas.map((area) => ({
      id: area,
      label: area,
      count: counts.get(area) || 0,
    })),
  ];

  if (unassignedCount > 0) {
    tabs.push({
      id: AREA_FILTERS.UNASSIGNED,
      label: unassignedLabel,
      count: unassignedCount,
    });
  }

  return tabs;
};

export const resolveTableServiceRequestSummary = (table, serviceRequestsByTable = {}) => {
  if (!table) return null;
  const ids = new Set(
    [table.id, ...(Array.isArray(table.memberTableIds) ? table.memberTableIds : [])]
      .filter((id) => id != null)
      .map(String),
  );

  let openCount = 0;
  let pendingCount = 0;
  let hasOverdue = false;

  ids.forEach((id) => {
    const entry = serviceRequestsByTable[id];
    if (!entry) return;
    openCount += entry.openCount || 0;
    pendingCount += entry.pendingCount || 0;
    if (entry.hasOverdue) hasOverdue = true;
  });

  return openCount > 0 ? { openCount, pendingCount, hasOverdue } : null;
};

export const matchesTableArea = (table, areaFilter = AREA_FILTERS.ALL) => {
  if (!areaFilter || areaFilter === AREA_FILTERS.ALL) return true;
  const area = normalizeAreaName(table?.area);
  if (areaFilter === AREA_FILTERS.UNASSIGNED) return area === null;
  return area === areaFilter;
};

export const matchesTableSearch = (table, searchQuery = '') => {
  const normalizedQuery = normalizeSearchText(searchQuery);
  if (!normalizedQuery) return true;

  const candidates = [
    table?.tableNumber,
    table?.displayName,
    table?.area,
    ...(Array.isArray(table?.memberTableNumbers) ? table.memberTableNumbers : []),
  ];

  return candidates.some((field) => normalizeSearchText(field).includes(normalizedQuery));
};

export const getTableAttentionRank = ({ table, order, serviceRequestSummary }) => {
  if (serviceRequestSummary?.hasOverdue) return 0;
  const isWaitingPayment =
    table?.status === TABLE_STATUSES.WAITING_FOR_PAYMENT ||
    order?.status === ORDER_STATUSES.AWAITING_PAYMENT;
  if (isWaitingPayment) return 1;
  if (serviceRequestSummary?.openCount > 0) return 2;
  if (table?.status === TABLE_STATUSES.OCCUPIED) return 3;
  if (table?.status === TABLE_STATUSES.AVAILABLE) return 4;
  return 5;
};

export const filterAndSortTables = (
  tables = [],
  {
    areaFilter = AREA_FILTERS.ALL,
    statusFilter = 'ALL',
    searchQuery = '',
    prioritizeAttention = false,
    orders = {},
    serviceRequestsByTable = {},
  } = {},
) => {
  const list = Array.isArray(tables) ? tables : [];
  const filtered = list.filter(
    (table) =>
      matchesTableArea(table, areaFilter) &&
      (statusFilter === 'ALL' || table?.status === statusFilter) &&
      matchesTableSearch(table, searchQuery),
  );

  return [...filtered].sort((a, b) => {
    if (prioritizeAttention) {
      const rankA = getTableAttentionRank({
        table: a,
        order: orders[a?.id],
        serviceRequestSummary: resolveTableServiceRequestSummary(a, serviceRequestsByTable),
      });
      const rankB = getTableAttentionRank({
        table: b,
        order: orders[b?.id],
        serviceRequestSummary: resolveTableServiceRequestSummary(b, serviceRequestsByTable),
      });
      if (rankA !== rankB) return rankA - rankB;
    }

    return String(a?.tableNumber || '').localeCompare(String(b?.tableNumber || ''), undefined, {
      numeric: true,
    });
  });
};

export const paginateTables = (tables = [], requestedPage = 0, pageSize = DETAIL_PAGE_SIZE) => {
  const list = Array.isArray(tables) ? tables : [];
  const safePageSize = Math.max(1, Number(pageSize) || DETAIL_PAGE_SIZE);
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(0, Number(requestedPage) || 0), totalPages - 1);
  const startIndex = currentPage * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, totalItems);

  return {
    items: list.slice(startIndex, endIndex),
    currentPage,
    totalPages,
    totalItems,
    pageSize: safePageSize,
    startItem: totalItems === 0 ? 0 : startIndex + 1,
    endItem: endIndex,
  };
};
