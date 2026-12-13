import { ArrowDownToLine, ClipboardCheck, Package } from 'lucide-react';
import { formatNumber } from '@shared/lib';
import { ModalActions, ModalHeader, SharedModal, TextField } from '@shared/ui';

const StockModal = ({ action, form, setForm, onClose, onSubmit, isSubmitting = false }) => {
  const isStockIn = action.type === 'stock-in';
  const currentQty = Number(action.item.quantityOnHand || 0);
  const delta = isStockIn
    ? Number(form.quantity || 0)
    : form.quantityOnHand === ''
      ? 0
      : Number(form.quantityOnHand) - currentQty;
  const nextQty = isStockIn
    ? currentQty + Math.max(0, Number(form.quantity || 0))
    : Number(form.quantityOnHand || 0);

  return (
    <SharedModal
      isOpen
      onClose={onClose}
      className="max-w-md !p-0"
      ariaLabel={isStockIn ? 'Nhập kho nguyên liệu' : 'Kiểm kê tồn kho'}
    >
      <ModalHeader
        title={isStockIn ? 'Nhập kho nguyên liệu' : 'Kiểm kê tồn kho'}
        subtitle="Cập nhật số lượng tồn kho thực tế"
        icon={isStockIn ? ArrowDownToLine : ClipboardCheck}
        onClose={onClose}
        disabled={isSubmitting}
      />

      <form
        id="stockAdjustForm"
        onSubmit={onSubmit}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-white)] p-6 sm:p-7"
      >
        <div className="rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/75 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
                <Package size={17} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                  Nguyên liệu
                </p>
                <p className="truncate text-sm font-extrabold text-[var(--qros-ink)]">
                  {action.item.name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                Hiện có
              </p>
              <p className="font-mono text-sm font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                {formatNumber(currentQty)} {action.item.unit}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--qros-line)] pt-2.5 text-xs">
            <span className="font-semibold text-[var(--qros-muted)]">
              {isStockIn ? 'Dự kiến sau nhập' : 'Chênh lệch kiểm kê'}
            </span>
            <span
              className={`font-mono font-black ${
                !isStockIn && delta < 0
                  ? 'text-[var(--qros-orange)]'
                  : 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
              }`}
            >
              {isStockIn
                ? `${formatNumber(nextQty)} ${action.item.unit}`
                : `${delta > 0 ? '+' : ''}${formatNumber(delta)} ${action.item.unit}`}
            </span>
          </div>
        </div>

        {isStockIn ? (
          <TextField
            type="number"
            min="0.001"
            step="0.001"
            label="Số lượng nhập thêm"
            suffix={action.item.unit}
            value={form.quantity}
            onChange={(value) => setForm({ ...form, quantity: value })}
            required
          />
        ) : (
          <TextField
            type="number"
            min="0"
            step="0.001"
            label="Tồn thực tế sau kiểm kê"
            suffix={action.item.unit}
            value={form.quantityOnHand}
            onChange={(value) => setForm({ ...form, quantityOnHand: value })}
            required
          />
        )}

        <TextField
          label="Ghi chú"
          placeholder="Lý do nhập / điều chỉnh tồn kho..."
          value={form.note}
          onChange={(value) => setForm({ ...form, note: value })}
        />
      </form>

      <ModalActions
        formId="stockAdjustForm"
        onClose={onClose}
        submitLabel={isStockIn ? 'Xác nhận nhập' : 'Lưu kiểm kê'}
        isSubmitting={isSubmitting}
      />
    </SharedModal>
  );
};

export default StockModal;
