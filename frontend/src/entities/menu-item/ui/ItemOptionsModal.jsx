import { X } from 'lucide-react';
import { formatCurrency } from '@shared/lib';
import { SharedModal } from '@shared/ui';
import {
  DEFAULT_ITEM_OPTION_LABELS,
  useItemOptionSelection,
} from '../model/useItemOptionSelection.js';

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

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="bottom"
      closeOnBackdrop
      ariaLabel={`Tùy chọn món ${item.name}`}
      className="!max-h-[88dvh] !max-w-md !overflow-hidden !rounded-t-[28px] sm:!rounded-[28px] !p-0"
    >
      <div className="sticky top-0 z-10 border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 pt-5 pb-4 transition-colors">
        <div className="flex items-start gap-3">
          {item.img && (
            <img
              src={item.img}
              alt={item.name}
              data-modal-img={item.id}
              className="h-14 w-14 shrink-0 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-['Anton'] text-lg leading-tight tracking-wide text-[var(--qros-ink)] transition-colors">
              {item.name}
            </h3>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)] transition-colors">
              {labels.basePrice}
            </p>
            <p className="font-mono text-sm font-black text-[var(--qros-orange)] transition-colors">
              {formatCurrency(item.price)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition-colors hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)]"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-[var(--qros-cream)]/60 px-5 py-4">
        {item.itemOptions?.map((opt) => {
          const invalid = submitted && opt.required && !hasRequiredSelection(opt);
          const groupRole = opt.maxSelection === 1 ? 'radiogroup' : 'group';
          const optionRole = opt.maxSelection === 1 ? 'radio' : 'checkbox';
          return (
            <div
              key={opt.id}
              role={groupRole}
              aria-label={opt.name}
              aria-required={opt.required}
              className={`space-y-3 rounded-[20px] border p-3.5 transition-colors ${
                invalid
                  ? 'border-[var(--qros-orange)] bg-[var(--qros-orange)]/10'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--qros-ink)] transition-colors">
                  {opt.name}
                </h4>
                {opt.required && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                      invalid
                        ? 'bg-[var(--qros-orange)] text-white'
                        : 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                    }`}
                  >
                    {labels.required}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {opt.optionValues?.map((val) => (
                  <button
                    key={val.id}
                    type="button"
                    role={optionRole}
                    aria-checked={isOptionSelected(opt.id, val.id, opt.maxSelection)}
                    onClick={() => handleOptionSelect(opt.id, val.id, opt.maxSelection)}
                    className={`min-h-14 rounded-2xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                      isOptionSelected(opt.id, val.id, opt.maxSelection)
                        ? 'border-[var(--qros-forest)] bg-[var(--qros-lime)]/25 text-[var(--qros-forest-ink)] shadow-xs'
                        : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/60 text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
                    }`}
                  >
                    <span className="line-clamp-2 block text-xs font-extrabold leading-tight">
                      {val.name}
                    </span>
                    {val.extraPrice > 0 && (
                      <span className="mt-1 block font-mono text-[11px] font-extrabold text-[var(--qros-orange)]">
                        +{formatCurrency(val.extraPrice)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="sticky bottom-0 z-10 border-t border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-4 transition-colors"
        style={{ paddingBottom: 'calc(1rem + var(--safe-area-inset-bottom))' }}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            {labels.subtotal}
          </span>
          <span className="font-['Anton'] text-2xl tracking-wide text-[var(--qros-orange)]">
            {formatCurrency(calculateTotalPrice())}
          </span>
        </div>
        <button
          onClick={handleConfirm}
          className="qros-admin-btn-pri flex w-full items-center justify-center !rounded-full active:scale-95"
        >
          <span>{labels.addToCart}</span>
        </button>
      </div>
    </SharedModal>
  );
};

export default ItemOptionsModal;
