import { useState } from 'react';

export const DEFAULT_ITEM_OPTION_LABELS = {
  required: 'Bắt buộc',
  basePrice: 'Giá gốc',
  subtotal: 'Tạm tính',
  addToCart: 'Thêm vào giỏ',
  maxSelectionTitle: 'Vượt quá số lựa chọn',
  maxSelection: (max) => `Bạn chỉ được chọn tối đa ${max} mục cho phần này.`,
  requiredTitle: 'Thiếu lựa chọn bắt buộc',
  requiredMessage: (name) => `Vui lòng chọn ${name} trước khi thêm vào giỏ.`,
};

const buildDefaultOptionSelections = (item) => {
  const defaultSelections = {};
  if (item?.itemOptions) {
    item.itemOptions.forEach((opt) => {
      if (opt.required && opt.maxSelection === 1 && opt.optionValues?.length > 0) {
        defaultSelections[opt.id] = opt.optionValues[0].id;
      } else {
        defaultSelections[opt.id] = opt.maxSelection > 1 ? [] : null;
      }
    });
  }
  return defaultSelections;
};

/**
 * Shared option-selection state, validation, pricing, and confirmation hook
 * used by both POS and customer-menu ItemOptionsModal variants.
 */
export const useItemOptionSelection = ({
  item,
  labels = DEFAULT_ITEM_OPTION_LABELS,
  onConfirm,
  onError,
  onFly,
  onClose,
}) => {
  const [selectedOptions, setSelectedOptions] = useState(() => buildDefaultOptionSelections(item));
  const [submitted, setSubmitted] = useState(false);

  const isOptionSelected = (optionId, valueId, maxSelection) => {
    const selection = selectedOptions[optionId];
    return maxSelection > 1 ? (selection || []).includes(valueId) : selection === valueId;
  };

  const hasRequiredSelection = (opt) => {
    const selection = selectedOptions[opt.id];
    return Array.isArray(selection) ? selection.length > 0 : !!selection;
  };

  const handleOptionSelect = (optionId, valueId, maxSelection) => {
    setSelectedOptions((prev) => {
      if (maxSelection > 1) {
        const currentSelected = Array.isArray(prev[optionId]) ? prev[optionId] : [];
        if (currentSelected.includes(valueId)) {
          return { ...prev, [optionId]: currentSelected.filter((id) => id !== valueId) };
        }
        if (currentSelected.length >= maxSelection) {
          onError?.(labels.maxSelection(maxSelection), labels.maxSelectionTitle);
          return prev;
        }
        return { ...prev, [optionId]: [...currentSelected, valueId] };
      }

      const required = item?.itemOptions?.find((o) => o.id === optionId)?.required;
      if (prev[optionId] === valueId && !required) {
        return { ...prev, [optionId]: null };
      }
      return { ...prev, [optionId]: valueId };
    });
  };

  const calculateTotalPrice = () => {
    let total = Number(item?.price || 0);
    item?.itemOptions?.forEach((opt) => {
      const selection = selectedOptions[opt.id];
      if (Array.isArray(selection)) {
        selection.forEach((valId) => {
          const val = opt.optionValues?.find((v) => v.id === valId);
          if (val?.extraPrice) total += Number(val.extraPrice);
        });
      } else if (selection) {
        const val = opt.optionValues?.find((v) => v.id === selection);
        if (val?.extraPrice) total += Number(val.extraPrice);
      }
    });
    return total;
  };

  const handleConfirm = () => {
    setSubmitted(true);
    const requiredOptions = item?.itemOptions?.filter((o) => o.required) || [];
    for (const opt of requiredOptions) {
      if (!hasRequiredSelection(opt)) {
        onError?.(labels.requiredMessage(opt.name), labels.requiredTitle);
        return;
      }
    }

    const selectedValueIds = [];
    Object.values(selectedOptions).forEach((val) => {
      if (Array.isArray(val)) selectedValueIds.push(...val);
      else if (val) selectedValueIds.push(val);
    });

    const selectedOptionObjs =
      item?.itemOptions?.flatMap((opt) => {
        const selection = selectedOptions[opt.id];
        if (Array.isArray(selection)) {
          return selection
            .map((valId) => {
              const val = opt.optionValues?.find((v) => v.id === valId);
              return val
                ? { optionName: opt.name, valueName: val.name, extraPrice: val.extraPrice }
                : null;
            })
            .filter(Boolean);
        }
        if (selection) {
          const val = opt.optionValues?.find((v) => v.id === selection);
          return val
            ? [{ optionName: opt.name, valueName: val.name, extraPrice: val.extraPrice }]
            : [];
        }
        return [];
      }) || [];

    onConfirm?.(item, selectedValueIds, selectedOptionObjs, calculateTotalPrice());
    if (onFly && item?.img) {
      const el = document.querySelector(`[data-modal-img="${item.id}"]`);
      if (el) {
        onFly(el.getBoundingClientRect(), item.img);
      }
    }
    onClose?.();
  };

  return {
    submitted,
    isOptionSelected,
    hasRequiredSelection,
    handleOptionSelect,
    calculateTotalPrice,
    handleConfirm,
  };
};
