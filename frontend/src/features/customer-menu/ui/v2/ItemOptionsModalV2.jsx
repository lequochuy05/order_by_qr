import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { formatCurrency, formatNumber } from '@shared/lib';
import { SharedModal } from '@shared/ui';

const DEFAULT_LABELS = {
  required: 'Bắt buộc',
  basePrice: 'Giá gốc',
  subtotal: 'Tạm tính',
  addToCart: 'Thêm vào giỏ',
  maxSelectionTitle: 'Vượt quá số lựa chọn',
  maxSelection: (max) => `Bạn chỉ được chọn tối đa ${max} mục cho phần này.`,
  requiredTitle: 'Thiếu lựa chọn bắt buộc',
  requiredMessage: (name) => `Vui lòng chọn ${name} trước khi thêm vào giỏ.`,
};

const ItemOptionsModalV2 = ({
  item,
  isOpen,
  onClose,
  onConfirm,
  onError,
  onFly,
  labels = DEFAULT_LABELS,
}) => {
  const [selectedOptions, setSelectedOptions] = useState(() => {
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
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !item) return null;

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

      const required = item.itemOptions?.find((o) => o.id === optionId)?.required;
      if (prev[optionId] === valueId && !required) {
        return { ...prev, [optionId]: null };
      }
      return { ...prev, [optionId]: valueId };
    });
  };

  const calculateTotalPrice = () => {
    let total = Number(item.price || 0);
    item.itemOptions?.forEach((opt) => {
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
    const requiredOptions = item.itemOptions?.filter((o) => o.required) || [];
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
      item.itemOptions?.flatMap((opt) => {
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

    onConfirm(item, selectedValueIds, selectedOptionObjs, calculateTotalPrice());
    if (onFly && item?.img) {
      const el = document.querySelector(`[data-modal-img="${item.id}"]`);
      if (el) {
        const rect = el.getBoundingClientRect();
        onFly(rect, item.img);
      }
    }
    onClose();
  };

  const titleText = String(item.name || '');
  const titleSizeClass =
    titleText.length > 20 ? 'text-[28px] leading-[1.28]' : 'text-[32px] leading-[1.24]';

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="bottom"
      closeOnBackdrop
      ariaLabel={`Tùy chọn món ${item.name}`}
      backdropClassName="bg-[#17482A]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu-v2 !max-h-[calc(100dvh-100px)] sm:!max-h-[calc(100dvh-144px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[22px] !rounded-b-none !border-0 !bg-[#FBF5E6] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[#0D2416]"
    >
      {/* Header sheet: y144 -> title y178, lề 16 */}
      <div className="shrink-0 px-[16px] pt-[24px] pb-[14px]">
        <div className="flex items-start justify-between gap-[12px]">
          <div className="min-w-0 flex-1 pt-[6px]">
            <h3
              data-modal-img={item.id}
              className={`qros-v2-condensed uppercase text-[#17482A] dark:text-[#FBF5E6] ${titleSizeClass}`}
            >
              {item.name}
            </h3>
            <p className="mt-[6px] text-[19px] font-medium leading-[1.25] text-[#1C2A1B] dark:text-[#E4E3C4]">
              {labels.basePrice} {formatCurrency(item.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8DFC8] bg-white text-[#17482A] shadow-xs transition-transform active:scale-95 dark:border-[#28563A] dark:bg-[#163A24] dark:text-[#FBF5E6]"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Options body */}
      <div className="qros-v2-no-scrollbar flex-1 space-y-[22px] overflow-y-auto px-[16px] pt-[6px] pb-[18px]">
        {item.itemOptions?.map((opt) => {
          const invalid = submitted && opt.required && !hasRequiredSelection(opt);
          const isMulti = opt.maxSelection > 1;
          const groupRole = isMulti ? 'group' : 'radiogroup';
          const optionRole = isMulti ? 'checkbox' : 'radio';
          const valueCount = opt.optionValues?.length || 0;
          const gridColsClass =
            valueCount === 3 ? 'grid-cols-3 gap-[10px]' : 'grid-cols-2 gap-[14px]';

          return (
            <div
              key={opt.id}
              role={groupRole}
              aria-label={opt.name}
              aria-required={opt.required}
            >
              <div className="mb-[12px] flex items-center justify-between gap-2">
                <h4 className="text-[19px] font-bold uppercase leading-[1.2] tracking-[0.01em] text-[#17482A] dark:text-[#FBF5E6]">
                  {opt.name}
                </h4>
                {opt.required && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      invalid
                        ? 'bg-[#FDECEA] text-[#C4471A]'
                        : 'bg-[#E4E3C4]/60 text-[#17482A] dark:bg-[#163A24] dark:text-[#C3D62F]'
                    }`}
                  >
                    {labels.required}
                  </span>
                )}
              </div>

              {isMulti ? (
                <div
                  className={`overflow-hidden rounded-[18px] border bg-white divide-y divide-[#E8DFC8] dark:bg-[#143521] dark:divide-[#28563A] ${
                    invalid
                      ? 'border-[#C4471A]'
                      : 'border-[#E8DFC8] dark:border-[#28563A]'
                  }`}
                >
                  {opt.optionValues?.map((val) => {
                    const selected = isOptionSelected(opt.id, val.id, opt.maxSelection);
                    return (
                      <button
                        key={val.id}
                        type="button"
                        role={optionRole}
                        aria-checked={selected}
                        onClick={() => handleOptionSelect(opt.id, val.id, opt.maxSelection)}
                        className="flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 px-[16px] py-[12px] text-left transition-colors active:bg-[#FBF5E6]/70 dark:active:bg-[#1B4229]"
                      >
                        <span className="min-w-0 flex-1 text-[14px] font-medium leading-[1.35] text-[#1C2A1B] dark:text-[#FBF5E6]">
                          {val.name}
                          {Number(val.extraPrice) > 0 && (
                            <span className="font-normal text-[#55624F] dark:text-[#B9C7B0]">
                              {' '}
                              · +{formatNumber(val.extraPrice)}
                            </span>
                          )}
                        </span>

                        <span
                          aria-hidden="true"
                          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
                            selected
                              ? 'border-[#17482A] bg-[#17482A] text-white dark:border-[#C3D62F] dark:bg-[#C3D62F] dark:text-[#17482A]'
                              : 'border-[#8B9483] bg-white dark:border-[#55624F] dark:bg-transparent'
                          }`}
                        >
                          {selected && <Check size={14} strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className={`grid ${gridColsClass}`}>
                  {opt.optionValues?.map((val) => {
                    const selected = isOptionSelected(opt.id, val.id, opt.maxSelection);
                    return (
                      <button
                        key={val.id}
                        type="button"
                        role={optionRole}
                        aria-checked={selected}
                        onClick={() => handleOptionSelect(opt.id, val.id, opt.maxSelection)}
                        className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-[18px] border px-3 py-2 text-center transition-all active:scale-[0.98] ${
                          selected
                            ? 'border-[#17482A] bg-[#17482A] font-bold text-white dark:border-[#C3D62F] dark:bg-[#C3D62F] dark:text-[#17482A]'
                            : invalid
                              ? 'border-[#C4471A]/60 bg-white font-semibold text-[#1C2A1B] dark:bg-[#143521] dark:text-[#FBF5E6]'
                              : 'border-[#E8DFC8] bg-white font-semibold text-[#1C2A1B] dark:border-[#28563A] dark:bg-[#143521] dark:text-[#FBF5E6]'
                        }`}
                      >
                        <span className="text-[14px] leading-[1.2]">{val.name}</span>
                        {Number(val.extraPrice) > 0 && (
                          <span
                            className={`mt-0.5 text-[11px] font-semibold ${
                              selected
                                ? 'text-[#C3D62F] dark:text-[#17482A]'
                                : 'text-[#55624F] dark:text-[#B9C7B0]'
                            }`}
                          >
                            +{formatNumber(val.extraPrice)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sticky Footer */}
      <div
        className="shrink-0 border-t border-[#E8DFC8]/70 bg-[#FBF5E6] px-[16px] pt-[12px] dark:border-[#28563A] dark:bg-[#0D2416]"
        style={{ paddingBottom: 'calc(18px + var(--safe-area-inset-bottom))' }}
      >
        <div className="mb-[12px] flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-bold uppercase tracking-[0.03em] text-[#55624F] dark:text-[#B9C7B0]">
            {labels.subtotal}
          </span>
          <span className="text-[22px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
            {formatCurrency(calculateTotalPrice())}
          </span>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="qros-v2-condensed flex h-[48px] min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[18px] bg-[#C4471A] text-[18px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98]"
        >
          {labels.addToCart}
        </button>
      </div>
    </SharedModal>
  );
};

export default ItemOptionsModalV2;
