import { ShoppingBag, X } from 'lucide-react';
import { formatCurrency } from '@shared/lib';

const AddItemCartPane = ({
  cart,
  total,
  onClose,
  onUpdateItem,
  onRemoveItem,
  onConfirm,
  isSubmitting,
}) => (
  <div className="flex max-h-[42dvh] w-full min-w-0 shrink-0 flex-col bg-[var(--qros-white)] md:max-h-none md:w-[360px]">
    <div className="flex items-center justify-between border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-2.5 sm:px-5 sm:py-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--qros-lime)] text-[var(--qros-forest)] sm:h-9 sm:w-9">
          <ShoppingBag size={16} />
        </span>
        <div className="flex items-center gap-2">
          <h3 className="qros-admin-head m-0 text-base text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:text-lg">
            Món đã chọn
          </h3>
          <span className="rounded-full bg-[var(--qros-orange)] px-2.5 py-0.5 font-mono text-xs font-extrabold text-white">
            {cart.length}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] transition-colors hover:bg-[var(--qros-forest)] hover:text-white dark:text-[var(--qros-lime)] sm:h-9 sm:w-9"
        aria-label="Đóng"
      >
        <X size={17} />
      </button>
    </div>

    <div className="flex-1 space-y-2.5 overflow-y-auto p-3 custom-scrollbar sm:space-y-3 sm:p-4">
      {cart.length === 0 && (
        <div className="my-4 text-center text-sm font-semibold text-[var(--qros-muted)] sm:mt-12">
          Chưa chọn món nào
        </div>
      )}
      {cart.map((item, index) => (
        <div
          key={item.cartId}
          className="flex flex-col gap-2 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] p-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="text-[13px] font-extrabold text-[var(--qros-ink)]">{item.name}</div>
            <div className="font-mono text-xs font-extrabold text-[var(--qros-orange)]">
              {formatCurrency(item.price)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              className="w-14 rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 text-center font-mono text-xs font-extrabold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/55"
              value={item.qty}
              onChange={(event) => onUpdateItem(index, { qty: parseInt(event.target.value) || 1 })}
            />
            <input
              type="text"
              className="flex-1 rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1.5 text-xs text-[var(--qros-ink)] outline-none placeholder:text-[var(--qros-muted)] transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/55"
              placeholder="Ghi chú món..."
              value={item.notes}
              onChange={(event) => onUpdateItem(index, { notes: event.target.value })}
            />
            <button
              type="button"
              onClick={() => onRemoveItem(index)}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-rose-600 transition-colors hover:bg-rose-100 active:scale-95"
              title="Xóa khỏi giỏ"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>

    <div className="border-t border-[var(--qros-line)] bg-[var(--qros-cream)] p-3.5 sm:p-5">
      <div className="mb-2.5 flex items-center justify-between sm:mb-4">
        <span className="qros-admin-lbl">Tổng tạm tính</span>
        <span className="qros-admin-head text-xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:text-2xl">
          {formatCurrency(total)}
        </span>
      </div>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isSubmitting || cart.length === 0}
        className="qros-admin-btn-pri w-full"
      >
        {isSubmitting ? 'Đang xử lý...' : 'Xác nhận thêm món'}
      </button>
    </div>
  </div>
);

export default AddItemCartPane;
