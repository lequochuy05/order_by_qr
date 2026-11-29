import { useMemo, useState } from 'react';

import { useTranslation } from '@shared/lib/i18n';
import {
  buildKitchenItems,
  groupKitchenItems,
  summarizeKitchenItems,
} from '../lib/kitchenItems.js';

const useKitchenFilters = (orders, now, overdueMinutes) => {
  const { language, copy } = useTranslation('kitchen');
  const [searchTerm, setSearchTerm] = useState('');
  const [attentionFilter, setAttentionFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const kitchenItems = useMemo(
    () => buildKitchenItems(orders, now, overdueMinutes, copy),
    [copy, now, orders, overdueMinutes],
  );
  const categories = useMemo(
    () =>
      [...new Set(kitchenItems.map((item) => item.category))].sort((a, b) =>
        a.localeCompare(b, language),
      ),
    [kitchenItems, language],
  );
  const filteredItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase(language);
    return kitchenItems.filter((item) => {
      const searchableText = [
        item.itemName,
        item.tableName,
        item.orderId,
        item.notes,
        ...(item.options || []).flatMap((option) => [option.optionName, option.optionValueName]),
      ]
        .join(' ')
        .toLocaleLowerCase(language);

      return (
        (!normalizedSearch || searchableText.includes(normalizedSearch)) &&
        (categoryFilter === 'ALL' || item.category === categoryFilter) &&
        (attentionFilter === 'ALL' ||
          (attentionFilter === 'OVERDUE' && item.isOverdue) ||
          (attentionFilter === 'NOTES' && item.hasNotes) ||
          (attentionFilter === 'ALLERGEN' && item.hasAllergenAlert))
      );
    });
  }, [attentionFilter, categoryFilter, kitchenItems, language, searchTerm]);

  return {
    searchTerm,
    attentionFilter,
    categoryFilter,
    categories,
    filteredItems,
    itemsByStatus: useMemo(() => groupKitchenItems(filteredItems), [filteredItems]),
    summary: useMemo(() => summarizeKitchenItems(kitchenItems), [kitchenItems]),
    setSearchTerm,
    setAttentionFilter,
    setCategoryFilter,
  };
};

export default useKitchenFilters;
