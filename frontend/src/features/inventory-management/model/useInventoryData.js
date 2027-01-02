import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useState, useEffect, useMemo } from 'react';
import { INVENTORY_PAGE_SIZE } from '../lib/inventoryConstants.js';
import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import {
  useInventoryPageQuery,
  useInventorySummaryQuery,
  useStockMovementsInfiniteQuery,
} from '@entities/inventory';

const deduplicateMovements = (pages = []) => {
  const seen = new Set();
  const rows = [];
  for (const page of pages) {
    const content = Array.isArray(page?.content) ? page.content : [];
    for (const row of content) {
      const key = row?.id;
      if (key != null && seen.has(key)) continue;
      if (key != null) seen.add(key);
      rows.push(row);
    }
  }
  return rows;
};

const useInventoryData = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('ALL');
  const [movementTypeFilter, setMovementTypeFilter] = useState('');
  const [activeTab, setActiveTab] = useState('items');
  const [currentPage, setCurrentPage] = useState(0);

  const debouncedSearchTerm = useDebouncedValue(searchTerm);

  const { data: inventoryData, isFetching: loading } = useInventoryPageQuery({
    page: currentPage,
    size: INVENTORY_PAGE_SIZE,
    keyword: debouncedSearchTerm.trim() || undefined,
    stockFilter,
  });

  const { data: summary } = useInventorySummaryQuery();

  const movementsQuery = useStockMovementsInfiniteQuery(
    {
      size: 20,
      ...(movementTypeFilter ? { type: movementTypeFilter } : {}),
    },
    { enabled: activeTab === 'history' },
  );

  const movements = useMemo(
    () => deduplicateMovements(movementsQuery.data?.pages || []),
    [movementsQuery.data],
  );
  const movementsLoading = movementsQuery.isFetching && !movementsQuery.isFetchingNextPage;

  useEffect(() => {
    // eslint-disable-next-line
    setCurrentPage(0);
  }, [debouncedSearchTerm, stockFilter]);

  const refreshAfterMutation = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
  };

  const refreshInventoryView = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
  };

  return {
    items: inventoryData?.content || [],
    summary,
    movements,
    movementTypeFilter,
    searchTerm,
    stockFilter,
    activeTab,
    loading,
    movementsLoading,
    hasNextMovements: Boolean(movementsQuery.hasNextPage),
    fetchingMoreMovements: Boolean(movementsQuery.isFetchingNextPage),
    fetchMoreMovements: movementsQuery.fetchNextPage,
    currentPage,
    totalPages: inventoryData?.totalPages || 0,
    totalElements: inventoryData?.totalElements || 0,
    setMovementTypeFilter,
    setSearchTerm,
    setStockFilter,
    setActiveTab,
    setCurrentPage,
    refreshAfterMutation,
    refreshInventoryView,
  };
};

export default useInventoryData;
