import { addDaysToBusinessDate, formatBusinessDate, getBusinessTimeParts } from '@shared/lib';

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

export const groupOrdersByDate = (
  orders = [],
  {
    isEn = false,
    today = new Date(),
    getOrderAmount = (order) => Number(order?.finalAmount ?? 0),
    cancelledStatus = 'CANCELLED',
  } = {},
) => {
  const todayKey = formatBusinessDate(today);
  const yesterdayKey = addDaysToBusinessDate(todayKey, -1);
  const groupsMap = new Map();

  for (const order of orders) {
    const dateKey = order?.createdAt ? formatBusinessDate(order.createdAt) || 'unknown' : 'unknown';
    if (!groupsMap.has(dateKey)) {
      const parts = order?.createdAt ? getBusinessTimeParts(order.createdAt) : null;
      groupsMap.set(dateKey, {
        dateKey,
        label: formatDateGroupLabel(dateKey, parts, todayKey, yesterdayKey, isEn),
        orders: [],
        totalAmount: 0,
      });
    }
    const group = groupsMap.get(dateKey);
    group.orders.push(order);
    if (order?.status !== cancelledStatus) {
      group.totalAmount += Number(getOrderAmount(order) || 0);
    }
  }

  return Array.from(groupsMap.values());
};

export const getDatePresets = (language = 'vi') => [
  { label: language === 'en' ? 'All' : 'Tất cả', value: 'all' },
  { label: language === 'en' ? 'Today' : 'Hôm nay', value: 'today' },
  { label: language === 'en' ? 'Yesterday' : 'Hôm qua', value: 'yesterday' },
  { label: language === 'en' ? '7 days' : '7 ngày', value: '7days' },
  { label: language === 'en' ? '30 days' : '30 ngày', value: '30days' },
];

export const getOrderHistoryDateRange = (preset, today = new Date()) => {
  const todayStr = formatBusinessDate(today);
  switch (preset) {
    case 'today':
      return { startDate: todayStr, endDate: todayStr };
    case 'yesterday': {
      const yesterday = addDaysToBusinessDate(todayStr, -1);
      return { startDate: yesterday, endDate: yesterday };
    }
    case '7days':
      return { startDate: addDaysToBusinessDate(todayStr, -6), endDate: todayStr };
    case '30days':
      return { startDate: addDaysToBusinessDate(todayStr, -29), endDate: todayStr };
    default:
      return { startDate: '', endDate: '' };
  }
};
