import { CheckCircle, Loader2, Save, Trash2, X } from 'lucide-react';
import { ORDER_ITEM_STATUSES } from '@entities/order';
import { NoteSafetyBadges } from '@entities/ai';

const OrderDetailItemRow = ({
  item,
  language,
  editingId,
  editVal,
  setEditVal,
  setEditingId,
  saveEdit,
  isSavingEdit,
  confirmDeleteId,
  handleDelete,
  cancelDelete,
  isDeleting,
  renderIdleActions,
}) => {
  const isCombo = !!item.combo;
  const name =
    item.itemNameSnapshot || (isCombo ? `Combo ${item.combo?.name || ''}` : item.menuItem?.name);
  const isPrepared = item.prepared;
  const isCancelled = item.status === ORDER_ITEM_STATUSES.CANCELLED;

  return (
    <div
      className={`flex flex-col gap-3 rounded-[20px] border p-3.5 transition-all sm:flex-row sm:gap-4 sm:p-4 ${
        isCancelled
          ? 'border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10'
          : isPrepared
            ? 'border-[var(--qros-forest)]/30 bg-[var(--qros-lime)]/15'
            : 'border-[var(--qros-line)] bg-[var(--qros-white)] shadow-sm'
      }`}
    >
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-[var(--qros-ink)]">
          {name}
          <span className="font-mono font-black text-[var(--qros-orange)]">
            x{editingId === item.id ? editVal.quantity : item.quantity}
          </span>
          {isCancelled && (
            <span className="rounded-full bg-[var(--qros-orange)] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              Đã hủy
            </span>
          )}
          {isPrepared && !isCancelled && (
            <span className="rounded-full bg-[var(--qros-forest)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-lime)]">
              Đã phục vụ
            </span>
          )}
        </div>

        {item.options && item.options.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {item.options.map((opt, idx) => (
              <span
                key={opt.id ?? `${opt.optionName}-${opt.optionValueName}-${idx}`}
                className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--qros-forest-ink)]"
              >
                {opt.optionName}: {opt.optionValueName}
              </span>
            ))}
          </div>
        )}

        {editingId === item.id ? (
          <div className="mt-3 space-y-3 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)] p-3.5">
            <div className="flex items-center gap-3">
              <label className="w-16 shrink-0 text-xs font-extrabold text-[var(--qros-forest-ink)]">
                Số lượng
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() =>
                    setEditVal((v) => ({ ...v, quantity: Math.max(1, v.quantity - 1) }))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] font-bold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/40 active:scale-95"
                >
                  −
                </button>
                <span className="w-10 text-center font-mono text-lg font-black text-[var(--qros-forest-ink)]">
                  {editVal.quantity}
                </span>
                <button
                  onClick={() =>
                    setEditVal((v) => ({ ...v, quantity: Math.min(99, v.quantity + 1) }))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] font-bold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/40 active:scale-95"
                >
                  +
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="w-16 shrink-0 text-xs font-extrabold text-[var(--qros-forest-ink)]">
                Ghi chú
              </label>
              <input
                type="text"
                className="flex-1 rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1.5 text-xs font-medium text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
                placeholder="Ghi chú cho món này..."
                value={editVal.notes}
                onChange={(e) => setEditVal((v) => ({ ...v, notes: e.target.value }))}
              />
            </div>
          </div>
        ) : (
          item.notes && (
            <div className="mt-1.5 space-y-1.5">
              <p className="inline-block rounded-xl border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-1 text-xs font-medium italic text-[var(--qros-muted)]">
                Ghi chú: {item.notes}
              </p>
              <NoteSafetyBadges note={item.notes} language={language} compact />
            </div>
          )
        )}
      </div>

      <div className="flex flex-row items-center justify-end gap-2 sm:flex-col sm:justify-center">
        {isCancelled ? (
          <X className="text-[var(--qros-orange)]" size={24} />
        ) : isPrepared ? (
          <CheckCircle className="text-[var(--qros-forest-ink)]" size={24} />
        ) : editingId === item.id ? (
          <div className="flex gap-2">
            <button
              onClick={() => saveEdit(item.id)}
              disabled={isSavingEdit}
              className="qros-admin-btn-pri inline-flex items-center gap-1.5 !min-h-[44px] !rounded-full !px-4 !text-sm active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingEdit ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {isSavingEdit ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              onClick={() => setEditingId(null)}
              disabled={isSavingEdit}
              className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2 text-xs font-bold text-[var(--qros-muted)] transition hover:text-[var(--qros-ink)] active:scale-95 disabled:opacity-60"
            >
              Hủy
            </button>
          </div>
        ) : confirmDeleteId === item.id ? (
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => handleDelete(item.id)}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-[var(--qros-orange)] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
              {isDeleting ? 'Đang hủy...' : 'Xác nhận hủy'}
            </button>
            <button
              onClick={cancelDelete}
              disabled={isDeleting}
              className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1.5 text-xs font-bold text-[var(--qros-muted)] transition hover:text-[var(--qros-ink)] active:scale-95 disabled:opacity-60"
            >
              Quay lại
            </button>
          </div>
        ) : (
          renderIdleActions(item)
        )}
      </div>
    </div>
  );
};

export default OrderDetailItemRow;
