import { useCallback, useMemo, useState } from 'react';

import { getOrderHistoryDateRange } from '../lib/orderHistoryDates.js';

const useOrderHistoryFilters = (itemsPerPage = 100) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [channel, setChannel] = useState('ALL'); // 'ALL' | 'DINE_IN' | 'TAKEAWAY'
  const [status, setStatus] = useState(''); // '' | 'COMPLETED' | 'AWAITING_PAYMENT' | 'PREPARING' | 'CANCELLED'
  const [datePreset, setDatePreset] = useState('7days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const dateRange = useMemo(() => {
    if (datePreset === 'custom') {
      return { startDate: customStartDate, endDate: customEndDate };
    }
    return getOrderHistoryDateRange(datePreset);
  }, [customEndDate, customStartDate, datePreset]);

  const filterParams = useMemo(
    () => ({
      ...(dateRange.startDate && { from: dateRange.startDate }),
      ...(dateRange.endDate && { to: dateRange.endDate }),
    }),
    [dateRange.endDate, dateRange.startDate],
  );

  const queryParams = useMemo(
    () => ({
      ...filterParams,
      page: currentPage,
      size: itemsPerPage,
    }),
    [currentPage, filterParams, itemsPerPage],
  );

  const handleDatePresetChange = useCallback((preset) => {
    setDatePreset(preset);
    setCurrentPage(0);
  }, []);

  const handleCustomStartDateChange = useCallback((value) => {
    setCustomStartDate(value);
    setCurrentPage(0);
  }, []);

  const handleCustomEndDateChange = useCallback((value) => {
    setCustomEndDate(value);
    setCurrentPage(0);
  }, []);

  return {
    currentPage,
    searchTerm,
    channel,
    status,
    datePreset,
    customStartDate,
    customEndDate,
    filterParams,
    queryParams,
    setCurrentPage,
    setSearchTerm,
    setChannel,
    setStatus,
    setDatePreset: handleDatePresetChange,
    setCustomStartDate: handleCustomStartDateChange,
    setCustomEndDate: handleCustomEndDateChange,
  };
};

export default useOrderHistoryFilters;
