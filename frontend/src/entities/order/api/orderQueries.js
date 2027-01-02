import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys.js';
import { orderService } from './orderService.js';

export const useOrdersHistoryQuery = (filters = {}, options = {}) =>
  useQuery({
    queryKey: queryKeys.orders.history(filters),
    queryFn: () => orderService.getOrderHistory(filters),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useOrdersHistoryInfiniteQuery = (filters = {}, options = {}) =>
  useInfiniteQuery({
    queryKey: queryKeys.orders.historyCursor(filters),
    initialPageParam: undefined,
    queryFn: ({ pageParam }) =>
      orderService.getOrderHistoryCursor({
        ...filters,
        ...(pageParam ? { cursor: pageParam } : {}),
      }),
    getNextPageParam: (lastPage) => (lastPage?.hasNext ? lastPage.nextCursor : undefined),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useOrderAnalyticsQuery = (filters = {}, options = {}) =>
  useQuery({
    queryKey: [
      ...queryKeys.orders.all,
      'analytics',
      filters.from,
      filters.to,
      filters.status,
      filters.orderType,
      filters.search,
      filters.tableNumber,
      filters.orderId,
    ],
    queryFn: () => orderService.getOrderAnalytics(filters),
    ...options,
  });
