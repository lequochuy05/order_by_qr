import { useEffect, useMemo, useState } from 'react';
import { getOrderFinalAmount, ORDER_STATUSES } from '@entities/order';
import { tableOrderCatalogService } from '@entities/public-menu';
import { isServiceRequestOverdue, useServiceRequestsQueueQuery } from '@entities/service-request';
import {
  TABLE_STATUS,
  TABLE_STATUS_EN,
  TABLE_STATUSES,
  useTableBoardQuery,
} from '@entities/table';
import {
  AREA_FILTERS,
  buildAreaTabs,
  COMPACT_PAGE_SIZE,
  DETAIL_PAGE_SIZE,
  extractTableAreas,
  filterAndSortTables,
  matchesTableArea,
  matchesTableSearch,
  paginateTables,
  resolveTableServiceRequestSummary,
} from '../lib/tableBoardFilters.js';

export const useTableBoard = ({ userRole, isEn, copy, quickActionTableId }) => {
  const [filter, setFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState(AREA_FILTERS.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [prioritizeAttention, setPrioritizeAttention] = useState(true);
  const [viewMode, setViewMode] = useState('detail');
  const [page, setPage] = useState(0);
  const [serviceNowMs, setServiceNowMs] = useState(() => Date.now());

  const tableStatusFilterOptions = useMemo(
    () =>
      Object.entries(TABLE_STATUS).map(([id, meta]) => ({
        id,
        name: isEn ? TABLE_STATUS_EN[id]?.label || meta.label : meta.label,
      })),
    [isEn],
  );

  const { data: board, isLoading: loading } = useTableBoardQuery();
  const canSeeServiceRequests = ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'].includes(userRole);
  const { data: openServiceRequests } = useServiceRequestsQueueQuery(
    { status: 'OPEN', mineOnly: false, tableId: null },
    { enabled: canSeeServiceRequests },
  );

  // Shared 15s clock tick used by both service-request SLA indicators and all TableCard timers.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setServiceNowMs(Date.now());
    }, 15 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (loading) return undefined;
    const timeout = window.setTimeout(() => {
      tableOrderCatalogService.getCatalog().catch(() => {});
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  const serviceRequestStats = useMemo(() => {
    const byTable = {};
    const list = Array.isArray(openServiceRequests) ? openServiceRequests : [];
    let totalOverdue = 0;

    list.forEach((req) => {
      if (!req?.tableId) return;
      const key = String(req.tableId);
      if (!byTable[key]) {
        byTable[key] = { openCount: 0, pendingCount: 0, hasOverdue: false };
      }
      byTable[key].openCount += 1;
      if (req.status === 'PENDING') byTable[key].pendingCount += 1;
      if (isServiceRequestOverdue(req, serviceNowMs)) {
        byTable[key].hasOverdue = true;
        totalOverdue += 1;
      }
    });

    return {
      byTable,
      totalOpen: list.length,
      totalOverdue,
    };
  }, [openServiceRequests, serviceNowMs]);

  const rawTables = board?.tables;
  const rawActiveOrders = board?.activeOrders;

  const tables = useMemo(() => {
    const tableData = Array.isArray(rawTables) ? rawTables : [];
    return [...tableData].sort((a, b) =>
      String(a.tableNumber).localeCompare(String(b.tableNumber), undefined, { numeric: true }),
    );
  }, [rawTables]);

  const orders = useMemo(() => {
    const activeOrders = Array.isArray(rawActiveOrders) ? rawActiveOrders : [];
    const newOrdersMap = {};
    activeOrders.forEach((ord) => {
      if (ord.tableId && !newOrdersMap[ord.tableId]) {
        newOrdersMap[ord.tableId] = {
          id: ord.id,
          status: ord.status,
          paymentStatus: ord.paymentStatus,
          finalAmount: ord.finalAmount,
          createdAt: ord.createdAt,
          table: {
            id: ord.tableId,
            tableNumber: ord.tableNumber,
          },
        };
      }
    });
    return newOrdersMap;
  }, [rawActiveOrders]);

  const existingAreas = useMemo(() => extractTableAreas(tables), [tables]);

  const areaTabs = useMemo(
    () =>
      buildAreaTabs(tables, {
        allLabel: copy.allAreas,
        unassignedLabel: copy.unassignedArea,
      }),
    [copy.allAreas, copy.unassignedArea, tables],
  );

  const effectiveAreaFilter = useMemo(() => {
    if (areaFilter === AREA_FILTERS.ALL) return AREA_FILTERS.ALL;
    return areaTabs.some((tab) => tab.id === areaFilter) ? areaFilter : AREA_FILTERS.ALL;
  }, [areaFilter, areaTabs]);

  const tableStats = useMemo(() => {
    const overallCounts = {
      ALL: tables.length,
      [TABLE_STATUSES.AVAILABLE]: 0,
      [TABLE_STATUSES.OCCUPIED]: 0,
      [TABLE_STATUSES.WAITING_FOR_PAYMENT]: 0,
      [TABLE_STATUSES.INACTIVE]: 0,
    };

    const scopedCounts = {
      ALL: 0,
      [TABLE_STATUSES.AVAILABLE]: 0,
      [TABLE_STATUSES.OCCUPIED]: 0,
      [TABLE_STATUSES.WAITING_FOR_PAYMENT]: 0,
      [TABLE_STATUSES.INACTIVE]: 0,
    };

    let awaitingPaymentCount = 0;
    let activeOrdersCount = 0;
    let activeRevenue = 0;

    tables.forEach((table) => {
      if (overallCounts[table.status] != null) {
        overallCounts[table.status] += 1;
      }
      if (
        matchesTableArea(table, effectiveAreaFilter) &&
        matchesTableSearch(table, searchQuery)
      ) {
        scopedCounts.ALL += 1;
        if (scopedCounts[table.status] != null) {
          scopedCounts[table.status] += 1;
        }
      }
      const tableOrder = orders[table.id];
      if (tableOrder?.id) {
        activeOrdersCount += 1;
        activeRevenue += getOrderFinalAmount(tableOrder);
      }
      if (
        table.status === TABLE_STATUSES.WAITING_FOR_PAYMENT ||
        tableOrder?.status === ORDER_STATUSES.AWAITING_PAYMENT
      ) {
        awaitingPaymentCount += 1;
      }
    });

    return {
      countsByStatus: scopedCounts,
      totalCount: tables.length,
      availableCount: overallCounts[TABLE_STATUSES.AVAILABLE] || 0,
      occupiedCount: overallCounts[TABLE_STATUSES.OCCUPIED] || 0,
      awaitingPaymentCount,
      activeOrdersCount,
      activeRevenue,
    };
  }, [effectiveAreaFilter, orders, searchQuery, tables]);

  const filteredTables = useMemo(
    () =>
      filterAndSortTables(tables, {
        areaFilter: effectiveAreaFilter,
        statusFilter: filter,
        searchQuery,
        prioritizeAttention,
        orders,
        serviceRequestsByTable: serviceRequestStats.byTable,
      }),
    [
      effectiveAreaFilter,
      filter,
      orders,
      prioritizeAttention,
      searchQuery,
      serviceRequestStats.byTable,
      tables,
    ],
  );

  const pageSize = viewMode === 'compact' ? COMPACT_PAGE_SIZE : DETAIL_PAGE_SIZE;
  const pagination = useMemo(
    () => paginateTables(filteredTables, page, pageSize),
    [filteredTables, page, pageSize],
  );

  const quickActionTable = useMemo(
    () => tables.find((t) => t.id === quickActionTableId) || null,
    [quickActionTableId, tables],
  );
  const quickActionOrder = quickActionTable ? orders[quickActionTable.id] : null;
  const quickActionServiceSummary = useMemo(
    () =>
      quickActionTable
        ? resolveTableServiceRequestSummary(quickActionTable, serviceRequestStats.byTable)
        : null,
    [quickActionTable, serviceRequestStats.byTable],
  );

  const hasActiveFilter =
    filter !== 'ALL' || effectiveAreaFilter !== AREA_FILTERS.ALL || Boolean(searchQuery.trim());

  const resetFilters = () => {
    setFilter('ALL');
    setAreaFilter(AREA_FILTERS.ALL);
    setSearchQuery('');
    setPage(0);
  };

  return {
    board,
    loading,
    filter,
    setFilter,
    effectiveAreaFilter,
    setAreaFilter,
    searchQuery,
    setSearchQuery,
    prioritizeAttention,
    setPrioritizeAttention,
    viewMode,
    setViewMode,
    page,
    setPage,
    serviceNowMs,
    tableStatusFilterOptions,
    serviceRequestStats,
    tables,
    orders,
    existingAreas,
    areaTabs,
    tableStats,
    pagination,
    quickActionTable,
    quickActionOrder,
    quickActionServiceSummary,
    hasActiveFilter,
    resetFilters,
  };
};
