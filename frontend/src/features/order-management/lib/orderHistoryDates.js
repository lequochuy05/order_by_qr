import { addDaysToBusinessDate, formatBusinessDate } from '@shared/lib';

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
