import { useState } from 'react';
import { addDaysToBusinessDate, formatBusinessDate, getBusinessToday } from '@shared/lib';

const getDefaultDateRange = () => {
  const to = getBusinessToday();
  const from = addDaysToBusinessDate(to, -6);
  return { from, to };
};

const useDateRangeFilter = () => {
  const [dateRange, setDateRange] = useState(getDefaultDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(dateRange);

  const handleApplyFilters = (resetPage) => {
    setAppliedDateRange({
      from: formatBusinessDate(dateRange.from),
      to: formatBusinessDate(dateRange.to),
    });
    resetPage?.();
  };

  return { dateRange, setDateRange, appliedDateRange, handleApplyFilters };
};

export default useDateRangeFilter;
