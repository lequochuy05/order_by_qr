import { useCallback, useMemo, useState } from 'react';

import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import { getOrderHistoryDateRange } from '../lib/orderHistoryDates.js';

const DEFAULT_ORDER_HISTORY_PAGE_SIZE = 25;

const useOrderHistoryFilters = (itemsPerPage = DEFAULT_ORDER_HISTORY_PAGE_SIZE) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [channel, setChannel] = useState('ALL'); // 'ALL' | 'DINE_IN' | 'TAKEAWAY'
  const [status, setStatus] = useState(''); // '' | 'COMPLETED' | 'AWAITING_PAYMENT' | 'PREPARING' | 'CANCELLED'
  const [datePreset, setDatePreset] = useState('7days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const debouncedSearch = useDebouncedValue(searchTerm, 300);

  const dateRange = useMemo(() => {
    if (datePreset === 'custom') {
      return { startDate: customStartDate, endDate: customEndDate };
    }
    return getOrderHistoryDateRange(datePreset);
  }, [customEndDate, customStartDate, datePreset]);

  const normalizedOrderType = channel === 'DINE_IN' || channel === 'TAKEAWAY' ? channel : undefined;
  const normalizedSearch = debouncedSearch.trim() || undefined;

  // Summary omits `status` so all 4 status filter chips stay populated while switching chips.
  const summaryParams = useMemo(
    () => ({
      ...(dateRange.startDate && { from: dateRange.startDate }),
      ...(dateRange.endDate && { to: dateRange.endDate }),
      ...(normalizedOrderType && { orderType: normalizedOrderType }),
      ...(normalizedSearch && { search: normalizedSearch }),
    }),
    [dateRange.endDate, dateRange.startDate, normalizedOrderType, normalizedSearch],
  );

  const cursorFilterParams = useMemo(
    () => ({
      ...summaryParams,
      ...(status && { status }),
      size: itemsPerPage,
    }),
    [itemsPerPage, status, summaryParams],
  );

  const handleDatePresetChange = useCallback((preset) => {
    setDatePreset(preset);
  }, []);

  const handleCustomStartDateChange = useCallback((value) => {
    setCustomStartDate(value);
  }, []);

  const handleCustomEndDateChange = useCallback((value) => {
    setCustomEndDate(value);
  }, []);

  return {
    searchTerm,
    channel,
    status,
    datePreset,
    customStartDate,
    customEndDate,
    filterParams: summaryParams,
    summaryParams,
    cursorFilterParams,
    queryParams: cursorFilterParams,
    setSearchTerm,
    setChannel,
    setStatus,
    setDatePreset: handleDatePresetChange,
    setCustomStartDate: handleCustomStartDateChange,
    setCustomEndDate: handleCustomEndDateChange,
  };
};

export default useOrderHistoryFilters;
