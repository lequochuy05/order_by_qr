import { Check, X } from 'lucide-react';
import { DEFAULT_ITEM_OPTION_LABELS, useItemOptionSelection } from '@entities/menu-item';
import { formatCurrency, formatNumber } from '@shared/lib';
import { SharedModal } from '@shared/ui';

const ItemOptionsModal = ({
  item,
  isOpen,
  onClose,
  onConfirm,
  onError,
  onFly,
  labels = DEFAULT_ITEM_OPTION_LABELS,
}) => {
  const {
    submitted,
    isOptionSelected,
    hasRequiredSelection,
    handleOptionSelect,
    calculateTotalPrice,
    handleConfirm,
  } = useItemOptionSelection({ item, labels, onConfirm, onError, onFly, onClose });

  if (!isOpen || !item) return null;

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
      backdropClassName="bg-[var(--qros-forest)]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu !max-h-[calc(100dvh-100px)] sm:!max-h-[calc(100dvh-144px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[22px] !rounded-b-none !border-0 !bg-[var(--qros-cream)] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[var(--qros-cream)]"
    >
      <div className="shrink-0 px-[16px] pt-[24px] pb-[14px]">
        <div className="flex items-start justify-between gap-[12px]">
          <div className="min-w-0 flex-1 pt-[6px]">
            <h3
              data-modal-img={item.id}
              className={`qros-menu-condensed uppercase text-[var(--qros-forest)] dark:text-[var(--qros-ink)] ${titleSizeClass}`}
            >
              {item.name}
            </h3>
            <p className="mt-[6px] text-[19px] font-medium leading-[1.25] text-[var(--qros-ink)]">
              {labels.basePrice} {formatCurrency(item.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-white text-[var(--qros-forest)] shadow-xs transition-transform active:scale-95 dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)]"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <div className="qros-menu-no-scrollbar flex-1 space-y-[22px] overflow-y-auto px-[16px] pt-[6px] pb-[18px]">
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
                <h4 className="text-[19px] font-bold uppercase leading-[1.2] tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
                  {opt.name}
                </h4>
                {opt.required && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      invalid
                        ? 'bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)]'
                        : 'bg-[var(--qros-line)]/60 text-[var(--qros-forest-ink)] dark:bg-[var(--qros-white)]'
                    }`}
                  >
                    {labels.required}
                  </span>
                )}
              </div>

              {isMulti ? (
                <div
                  className={`overflow-hidden rounded-[18px] border bg-white divide-y divide-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:divide-[var(--qros-line)] ${
                    invalid ? 'border-[var(--qros-orange)]' : 'border-[var(--qros-line)]'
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
                        className="flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 px-[16px] py-[12px] text-left transition-colors active:bg-[var(--qros-cream)]/70"
                      >
                        <span className="min-w-0 flex-1 text-[14px] font-medium leading-[1.35] text-[var(--qros-ink)]">
                          {val.name}
                          {Number(val.extraPrice) > 0 && (
                            <span className="font-normal text-[var(--qros-muted)]">
                              {' '}
                              · +{formatNumber(val.extraPrice)}
                            </span>
                          )}
                        </span>

                        <span
                          aria-hidden="true"
                          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors ${
                            selected
                              ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white dark:border-[var(--qros-lime)] dark:bg-[var(--qros-lime)] dark:text-[var(--qros-forest)]'
                              : 'border-[var(--qros-muted)] bg-[var(--qros-white)] dark:bg-transparent'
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
                            ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] font-bold text-white dark:border-[var(--qros-lime)] dark:bg-[var(--qros-lime)] dark:text-[var(--qros-forest)]'
                            : invalid
                              ? 'border-[var(--qros-orange)]/60 bg-[var(--qros-white)] font-semibold text-[var(--qros-ink)]'
                              : 'border-[var(--qros-line)] bg-[var(--qros-white)] font-semibold text-[var(--qros-ink)]'
                        }`}
                      >
                        <span className="text-[14px] leading-[1.2]">{val.name}</span>
                        {Number(val.extraPrice) > 0 && (
                          <span
                            className={`mt-0.5 text-[11px] font-semibold ${
                              selected
                                ? 'text-[var(--qros-lime)] dark:text-[var(--qros-forest)]'
                                : 'text-[var(--qros-muted)]'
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

      <div
        className="shrink-0 border-t border-[var(--qros-line)]/70 bg-[var(--qros-cream)] px-[16px] pt-[12px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)]"
        style={{ paddingBottom: 'calc(18px + var(--safe-area-inset-bottom))' }}
      >
        <div className="mb-[12px] flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-bold uppercase tracking-[0.03em] text-[var(--qros-muted)]">
            {labels.subtotal}
          </span>
          <span className="text-[22px] font-extrabold tabular-nums leading-none text-[var(--qros-forest-ink)]">
            {formatCurrency(calculateTotalPrice())}
          </span>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="qros-menu-condensed flex h-[52px] min-h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-[18px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98]"
        >
          {labels.addToCart}
        </button>
      </div>
    </SharedModal>
  );
};

export default ItemOptionsModal;
