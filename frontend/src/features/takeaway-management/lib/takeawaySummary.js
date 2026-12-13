import {
  getOrderFinalAmount,
  ORDER_ITEM_STATUSES,
  ORDER_PAYMENT_STATUSES,
  ORDER_STATUSES,
} from '@entities/order';

export const TAKEAWAY_FILTERS = [
  { id: 'all', vi: 'Tất cả', en: 'All' },
  { id: 'new', vi: 'Đã nhận đơn', en: 'Received' },
  { id: 'cook', vi: 'Đang chuẩn bị', en: 'Preparing' },
  { id: 'ready', vi: 'Sẵn sàng giao', en: 'Ready' },
];

export const TAKEAWAY_BUCKET_LABELS = {
  new: { vi: 'Đã nhận đơn', en: 'Received' },
  cook: { vi: 'Đang chuẩn bị', en: 'Preparing' },
  ready: { vi: 'Sẵn sàng giao', en: 'Ready' },
  paid: { vi: 'Đã thanh toán', en: 'Paid' },
};

export const getTakeawayBucket = (order) => {
  if (
    order?.paymentStatus === ORDER_PAYMENT_STATUSES.PAID ||
    order?.status === ORDER_STATUSES.COMPLETED
  ) {
    return 'paid';
  }
  if (order?.status === ORDER_STATUSES.AWAITING_PAYMENT) {
    return 'ready';
  }
  if (order?.status === ORDER_STATUSES.SERVING) {
    return 'cook';
  }
  return 'new';
};

export const getOrderElapsedMinutes = (createdAt, nowMs = Date.now()) => {
  if (!createdAt) return 0;
  const parsedMs =
    typeof createdAt === 'number' ? createdAt : new Date(createdAt).getTime();
  if (!Number.isFinite(parsedMs)) return 0;
  return Math.max(0, Math.floor((nowMs - parsedMs) / 60_000));
};

export const getActiveTakeawayItems = (order) => {
  const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
  return items.filter((item) => item?.status !== ORDER_ITEM_STATUSES.CANCELLED);
};

export const formatOrderItemsPreview = (order, language = 'vi') => {
  const activeItems = getActiveTakeawayItems(order);
  if (activeItems.length === 0) return '';

  return activeItems
    .map((item) => {
      const fallbackName = language === 'en' ? 'Dish' : 'Món ăn';
      const name =
        item.itemNameSnapshot ||
        (item.combo ? `Combo ${item.combo?.name || ''}`.trim() : item.menuItem?.name) ||
        fallbackName;
      const qty = Number(item.quantity) || 1;
      return `${name} ×${qty}`;
    })
    .join(', ');
};

export const computeTakeawayStats = (orders = []) => {
  const list = Array.isArray(orders) ? orders : [];
  const countsByBucket = { all: list.length, new: 0, cook: 0, ready: 0, paid: 0 };
  let totalRevenue = 0;
  let paidRevenue = 0;

  for (const order of list) {
    const bucket = getTakeawayBucket(order);
    countsByBucket[bucket] = (countsByBucket[bucket] || 0) + 1;

    const amount = getOrderFinalAmount(order);
    totalRevenue += amount;
    if (bucket === 'paid') {
      paidRevenue += amount;
    }
  }

  return {
    totalCount: list.length,
    preparingCount: countsByBucket.cook,
    awaitingPaymentCount: list.length - countsByBucket.paid,
    totalRevenue,
    paidRevenue,
    countsByBucket,
  };
};
