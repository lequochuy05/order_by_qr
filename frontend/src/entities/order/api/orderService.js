import api from '@shared/api/httpClient.js';
import { sessionHeaderConfig } from '@shared/api/sessionHeaders.js';
import {
  createCachedRequest,
  createKeyedCachedRequest,
  stableStringify,
} from '@shared/lib/cacheUtils.js';

// In-flight deduplication only (cacheMs = 0); React Query owns caching & WebSocket invalidation.
const { requestFn: getOrderHistoryDeduped } = createKeyedCachedRequest(
  (params = {}) => api.get('/analytics/orders/history', { params }),
  0,
  stableStringify,
);

const { requestFn: getOrderHistoryCursorDeduped } = createKeyedCachedRequest(
  (params = {}) => api.get('/analytics/orders/history/cursor', { params }),
  0,
  stableStringify,
);

const { requestFn: getOrderAnalyticsDeduped } = createKeyedCachedRequest(
  (params = {}) => api.get('/analytics/orders/summary', { params }),
  0,
  stableStringify,
);

const { requestFn: getCurrentOrderDeduped } = createKeyedCachedRequest(
  (tableId) => api.get(`/orders/table/${tableId}/current`).catch(() => null),
  0,
  (tableId) => String(tableId),
);

const { requestFn: previewOrderDeduped } = createKeyedCachedRequest(
  (data) => api.post('/orders/preview', data),
  0,
  (data) =>
    stableStringify({
      tableId: data?.tableId,
      items: data?.items || [],
      combos: data?.combos || [],
      voucherCode: data?.voucherCode || null,
    }),
);

const { requestFn: getKitchenOrdersDeduped } = createCachedRequest(
  () => api.get('/kitchen/orders'),
  0,
);

export const orderService = {
  getOrderHistory: (params = {}, options) => getOrderHistoryDeduped(params, options),
  getOrderHistoryCursor: (params = {}, options) => getOrderHistoryCursorDeduped(params, options),
  getOrderAnalytics: (params = {}, options) => getOrderAnalyticsDeduped(params, options),
  getCurrentOrder: async (tableId, options) => {
    if (!tableId) return null;
    return getCurrentOrderDeduped(tableId, options);
  },
  getOrderById: (id) => api.get(`/orders/${id}`),
  getActiveTakeawayOrderById: (id) => api.get(`/orders/active-takeaway/${id}`),
  addItemsToOrder: (data) => api.post('/orders', data),
  updateOrderItem: (itemId, data) => api.patch(`/orders/items/${itemId}`, data),
  deleteOrderItem: (itemId, reason = null) =>
    api.delete(`/orders/items/${itemId}`, reason ? { params: { reason } } : undefined),
  previewOrder: (data) => previewOrderDeduped(data),
  getKitchenOrders: () => getKitchenOrdersDeduped(),
  updateItemStatus: (itemId, status) => api.patch(`/kitchen/items/${itemId}/status`, { status }),
  batchUpdateItemStatus: (itemIds, status) =>
    api.patch('/kitchen/items/batch-status', { itemIds, status }),
  createPublicOrder: (orderData) =>
    api.post('/public/orders', orderData, sessionHeaderConfig(orderData?.sessionToken)),
  reconcileOrder: (orderId) => api.post(`/orders/${orderId}/reconcile`),
};
