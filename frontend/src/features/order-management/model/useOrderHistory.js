import { useCallback, useMemo, useState } from 'react';

import { useSettingsStore } from '@entities/settings';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import {
  addDaysToBusinessDate,
  formatBusinessDate,
  getBusinessTimeParts,
  normalizeSearchText,
} from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import {
  getOrderFinalAmount,
  ORDER_STATUSES,
  printInvoice,
  useOrderAnalyticsQuery,
  useOrdersHistoryQuery,
  useReconcileOrderMutation,
} from '@entities/order';
import useOrderHistoryFilters from './useOrderHistoryFilters.js';

const WEEKDAY_LABELS_VI = {
  MONDAY: 'Thứ 2',
  TUESDAY: 'Thứ 3',
  WEDNESDAY: 'Thứ 4',
  THURSDAY: 'Thứ 5',
  FRIDAY: 'Thứ 6',
  SATURDAY: 'Thứ 7',
  SUNDAY: 'Chủ nhật',
};

const WEEKDAY_LABELS_EN = {
  MONDAY: 'Mon',
  TUESDAY: 'Tue',
  WEDNESDAY: 'Wed',
  THURSDAY: 'Thu',
  FRIDAY: 'Fri',
  SATURDAY: 'Sat',
  SUNDAY: 'Sun',
};

const isTakeawayOrder = (order) =>
  order?.orderType === 'TAKEAWAY' ||
  !(
    order?.tableDisplayName ||
    order?.tableNumber ||
    order?.table?.displayName ||
    order?.table?.tableNumber ||
    order?.table?.name
  );

const isPreparingStatus = (status) =>
  status === ORDER_STATUSES.PENDING || status === ORDER_STATUSES.SERVING;

const formatDateGroupLabel = (dateKey, parts, todayKey, yesterdayKey, isEn = false) => {
  if (!parts) return dateKey;
  const weekdayMap = isEn ? WEEKDAY_LABELS_EN : WEEKDAY_LABELS_VI;
  const weekday = weekdayMap[parts.weekday] || '';
  const dd = String(parts.day).padStart(2, '0');
  const mm = String(parts.month).padStart(2, '0');
  const base = `${weekday} · ${dd}/${mm}/${parts.year}`;
  if (dateKey === todayKey) return `${base} · ${isEn ? 'Today' : 'Hôm nay'}`;
  if (dateKey === yesterdayKey) return `${base} · ${isEn ? 'Yesterday' : 'Hôm qua'}`;
  return base;
};

const useOrderHistory = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const filters = useOrderHistoryFilters();
  const ordersQuery = useOrdersHistoryQuery(filters.queryParams);
  const analyticsQuery = useOrderAnalyticsQuery(filters.filterParams);
  const reconcileMutation = useReconcileOrderMutation();

  const rawOrders = useMemo(() => ordersQuery.data?.content || [], [ordersQuery.data]);
  const analytics = analyticsQuery.data || { totalOrders: 0, totalRevenue: 0 };
  const loading = ordersQuery.isFetching || analyticsQuery.isFetching;

  const baseFilteredOrders = useMemo(() => {
    const query = normalizeSearchText(filters.searchTerm || '').replace(/^#/, '').trim();
    return rawOrders.filter((order) => {
      if (filters.channel === 'TAKEAWAY' && !isTakeawayOrder(order)) return false;
      if (filters.channel === 'DINE_IN' && isTakeawayOrder(order)) return false;

      if (!query) return true;
      const orderIdStr = String(order.id || '');
      const orderCodeStr = normalizeSearchText(order.orderCode || '');
      const tableStr = normalizeSearchText(
        order.tableDisplayName ||
          order.tableNumber ||
          order.table?.displayName ||
          order.table?.tableNumber ||
          order.table?.name ||
          (isTakeawayOrder(order) ? 'mang ve takeaway' : ''),
      );
      return (
        orderIdStr.includes(query) ||
        orderCodeStr.includes(query) ||
        tableStr.includes(query)
      );
    });
  }, [rawOrders, filters.channel, filters.searchTerm]);

  const statusSummary = useMemo(() => {
    let completedCount = 0;
    let completedRevenue = 0;
    let awaitingCount = 0;
    let awaitingAmount = 0;
    let preparingCount = 0;
    let cancelledCount = 0;

    for (const order of baseFilteredOrders) {
      const amount = getOrderFinalAmount(order);
      if (order.status === ORDER_STATUSES.COMPLETED) {
        completedCount += 1;
        completedRevenue += amount;
      } else if (order.status === ORDER_STATUSES.AWAITING_PAYMENT) {
        awaitingCount += 1;
        awaitingAmount += amount;
      } else if (isPreparingStatus(order.status)) {
        preparingCount += 1;
      } else if (order.status === ORDER_STATUSES.CANCELLED) {
        cancelledCount += 1;
      }
    }

    const totalCount = baseFilteredOrders.length;
    const avgCollected = completedCount > 0 ? completedRevenue / completedCount : 0;

    return {
      totalCount,
      completedCount,
      completedRevenue,
      awaitingCount,
      awaitingAmount,
      preparingCount,
      cancelledCount,
      avgCollected,
    };
  }, [baseFilteredOrders]);

  const visibleOrders = useMemo(() => {
    if (!filters.status) return baseFilteredOrders;
    if (filters.status === 'PREPARING') {
      return baseFilteredOrders.filter((order) => isPreparingStatus(order.status));
    }
    return baseFilteredOrders.filter((order) => order.status === filters.status);
  }, [baseFilteredOrders, filters.status]);

  const buildDateGroups = useCallback(
    (isEn = false) => {
      const todayKey = formatBusinessDate(new Date());
      const yesterdayKey = addDaysToBusinessDate(todayKey, -1);
      const groupsMap = new Map();

      for (const order of visibleOrders) {
        const dateKey = formatBusinessDate(order.createdAt) || 'unknown';
        if (!groupsMap.has(dateKey)) {
          const parts = getBusinessTimeParts(order.createdAt);
          groupsMap.set(dateKey, {
            dateKey,
            label: formatDateGroupLabel(dateKey, parts, todayKey, yesterdayKey, isEn),
            orders: [],
            totalAmount: 0,
          });
        }
        const group = groupsMap.get(dateKey);
        group.orders.push(order);
        if (order.status !== ORDER_STATUSES.CANCELLED) {
          group.totalAmount += getOrderFinalAmount(order);
        }
      }

      return Array.from(groupsMap.values());
    },
    [visibleOrders],
  );

  const refreshData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.history() });
    queryClient.invalidateQueries({ queryKey: ['orders', 'analytics'] });
  }, []);

  const printOrder = useCallback((order) => {
    if (order.status !== ORDER_STATUSES.COMPLETED) {
      showErrorToast('Chỉ có thể in hóa đơn cho đơn hàng đã hoàn tất');
      return;
    }

    printInvoice({
      order,
      table: order.table,
      paidBy: order.paidByName || 'Nhân viên',
      paidAt: order.paymentTime,
      settings: useSettingsStore.getState().settings,
    });
  }, []);

  const [reconcilingId, setReconcilingId] = useState(null);

  const reconcileOrder = useCallback(
    async (orderId) => {
      if (reconcilingId) return;
      setReconcilingId(orderId);
      try {
        const reconciledOrder = await reconcileMutation.mutateAsync(orderId);
        showSuccessToast(`Tra soát thành công: #${reconciledOrder?.id || orderId}`);
      } catch (error) {
        showErrorToast(error);
      } finally {
        setReconcilingId(null);
      }
    },
    [reconcileMutation, reconcilingId],
  );

  return {
    ...filters,
    selectedOrder,
    orders: visibleOrders,
    rawTotalCount: rawOrders.length,
    analytics,
    statusSummary,
    buildDateGroups,
    loading,
    reconcilingId,
    totalPages: ordersQuery.data?.totalPages || 0,
    totalElements: ordersQuery.data?.totalElements || 0,
    setSelectedOrder,
    refreshData,
    printOrder,
    reconcileOrder,
  };
};

export default useOrderHistory;
