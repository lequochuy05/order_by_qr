import { useCallback, useMemo, useState } from 'react';

import { useSettingsStore } from '@entities/settings';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import {
  getOrderFinalAmount,
  ORDER_STATUSES,
  printInvoice,
  useOrderAnalyticsQuery,
  useOrdersHistoryInfiniteQuery,
  useReconcileOrderMutation,
} from '@entities/order';
import { groupOrdersByDate } from '../lib/orderHistoryDates.js';
import useOrderHistoryFilters from './useOrderHistoryFilters.js';

const EMPTY_ANALYTICS = {};

const deduplicateOrdersById = (pages = []) => {
  const seen = new Set();
  const items = [];
  for (const page of pages) {
    const content = Array.isArray(page?.content) ? page.content : [];
    for (const order of content) {
      const key = order?.id;
      if (key != null && seen.has(key)) continue;
      if (key != null) seen.add(key);
      items.push(order);
    }
  }
  return items;
};

const useOrderHistory = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const filters = useOrderHistoryFilters();
  const ordersQuery = useOrdersHistoryInfiniteQuery(filters.cursorFilterParams);
  const analyticsQuery = useOrderAnalyticsQuery(filters.summaryParams);
  const reconcileMutation = useReconcileOrderMutation();

  const orders = useMemo(
    () => deduplicateOrdersById(ordersQuery.data?.pages || []),
    [ordersQuery.data],
  );
  const analytics = analyticsQuery.data || EMPTY_ANALYTICS;
  const loading =
    (ordersQuery.isFetching && !ordersQuery.isFetchingNextPage) || analyticsQuery.isFetching;

  const statusSummary = useMemo(() => {
    const totalCount = Number(analytics.allCount ?? analytics.totalOrders ?? 0);
    const completedCount = Number(analytics.completedCount ?? 0);
    const completedRevenue = Number(analytics.completedRevenue ?? analytics.totalRevenue ?? 0);
    const awaitingCount = Number(analytics.awaitingCount ?? 0);
    const awaitingAmount = Number(analytics.awaitingAmount ?? 0);
    const preparingCount = Number(analytics.preparingCount ?? 0);
    const cancelledCount = Number(analytics.cancelledCount ?? 0);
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
  }, [analytics]);

  const activeChipCount = useMemo(() => {
    if (filters.status === ORDER_STATUSES.COMPLETED) return statusSummary.completedCount;
    if (filters.status === ORDER_STATUSES.AWAITING_PAYMENT) return statusSummary.awaitingCount;
    if (filters.status === 'PREPARING') return statusSummary.preparingCount;
    if (filters.status === ORDER_STATUSES.CANCELLED) return statusSummary.cancelledCount;
    return statusSummary.totalCount;
  }, [filters.status, statusSummary]);

  const buildDateGroups = useCallback(
    (isEn = false) =>
      groupOrdersByDate(orders, {
        isEn,
        getOrderAmount: getOrderFinalAmount,
        cancelledStatus: ORDER_STATUSES.CANCELLED,
      }),
    [orders],
  );

  const refreshData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.historyCursor() });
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
    orders,
    analytics,
    statusSummary,
    activeChipCount,
    buildDateGroups,
    loading,
    reconcilingId,
    hasNextPage: Boolean(ordersQuery.hasNextPage),
    isFetchingNextPage: Boolean(ordersQuery.isFetchingNextPage),
    fetchNextPage: ordersQuery.fetchNextPage,
    setSelectedOrder,
    refreshData,
    printOrder,
    reconcileOrder,
  };
};

export default useOrderHistory;
