import { CheckCircle, Edit3, Loader2, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { useAuth } from '@entities/session';
import { formatOrderCode, formatOrderSource } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { SharedModal } from '@shared/ui';
import { useOrderDetailActions } from '../model/useOrderDetailActions.js';
import OrderDetailItemRow from './detail/OrderDetailItemRow.jsx';

const OrderDetailModal = ({ isOpen, onClose, table, order, onOrderUpdate }) => {
  const { user } = useAuth();
  const { language } = useTranslation('tables');
  const isStaff = user?.role === 'STAFF';
  const isOrderPaid = order?.paymentStatus === 'PAID';

  const {
    items,
    editingId,
    setEditingId,
    editVal,
    setEditVal,
    confirmDeleteId,
    setConfirmDeleteId,
    isDeleting,
    isSavingEdit,
    preparingItemIds,
    handlePrepared,
    cancelDelete,
    handleDelete,
    startEdit,
    saveEdit,
  } = useOrderDetailActions({
    isOpen,
    order,
    userId: user?.userId,
    onOrderUpdate,
  });

  if (!isOpen || !table) return null;

  const hasTable = Boolean(table?.displayName || table?.tableNumber);
  const sourceLabel = formatOrderSource(hasTable ? table : order, { language });
  const orderCode = formatOrderCode(order, { fallback: '' });

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={`Chi tiết đơn ${sourceLabel}`}
      className="max-w-2xl !h-[92dvh] !max-h-[92dvh] !w-[calc(100vw-1rem)] !overflow-hidden !rounded-[28px] !p-0 sm:!h-[80vh] sm:!max-h-[85vh] sm:!w-full"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-3 transition-colors sm:px-6 sm:py-4">
        <div className="min-w-0">
          <h3 className="truncate font-['Anton'] text-lg tracking-wide text-[var(--qros-ink)] sm:text-xl">
            <span className="text-[var(--qros-forest-ink)]">{sourceLabel}</span>
            {!hasTable && orderCode ? (
              <span className="ml-1.5 font-mono text-[var(--qros-orange)]">{orderCode}</span>
            ) : null}
            {' - '}
            {items.length > 0 ? 'Chi tiết đơn' : 'Trạng thái'}
          </h3>
          <span
            className={`mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
              items.length > 0
                ? 'border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)]'
            }`}
          >
            {items.length > 0 ? (
              <>
                Mã đơn: <span className="ml-1 font-mono font-black">{orderCode}</span>
              </>
            ) : hasTable ? (
              'Bàn trống'
            ) : (
              'Đơn chưa có món'
            )}
          </span>
        </div>
        <button
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-95"
          aria-label="Đóng"
        >
          <X size={18} />
        </button>
      </div>

      <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto bg-[var(--qros-cream)]/60 p-4 transition-colors sm:space-y-3.5 sm:p-6">
        {items.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center space-y-4 text-[var(--qros-muted)]">
            <div className="flex h-20 w-20 items-center justify-center rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest-ink)] shadow-sm">
              <UtensilsCrossed size={34} className="opacity-70" />
            </div>
            <div className="text-center">
              <p className="font-['Anton'] text-lg tracking-wide text-[var(--qros-ink)]">
                Bàn này đang trống
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
                Chưa có món ăn nào được gọi.
              </p>
            </div>
            <button
              onClick={onClose}
              className="mt-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-6 py-2 text-xs font-extrabold text-[var(--qros-ink)] shadow-sm transition hover:border-[var(--qros-forest)]/40 active:scale-95"
            >
              Đóng
            </button>
          </div>
        )}

        {items.map((item) => {
          const isPreparing = preparingItemIds.has(item.id);
          return (
            <OrderDetailItemRow
              key={item.id}
              item={item}
              language={language}
              editingId={editingId}
              editVal={editVal}
              setEditVal={setEditVal}
              setEditingId={setEditingId}
              saveEdit={saveEdit}
              isSavingEdit={isSavingEdit}
              confirmDeleteId={confirmDeleteId}
              handleDelete={handleDelete}
              cancelDelete={cancelDelete}
              isDeleting={isDeleting}
              renderIdleActions={() => (
                <div className="flex items-center gap-1.5">
                  {!isStaff && (
                    <button
                      onClick={() => handlePrepared(item.id)}
                      disabled={isPreparing}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] px-3.5 py-2 text-xs font-extrabold text-[var(--qros-lime)] shadow-sm transition hover:brightness-110 active:scale-95 disabled:cursor-wait disabled:opacity-60"
                    >
                      {isPreparing ? (
                        <span className="flex items-center gap-1">
                          <Loader2 size={14} className="animate-spin" /> Đợi...
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <CheckCircle size={14} /> Xong
                        </span>
                      )}
                    </button>
                  )}

                  {!isOrderPaid && (
                    <>
                      <button
                        onClick={() => startEdit(item)}
                        className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] p-2 text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-forest-ink)] active:scale-95"
                        title="Sửa số lượng/ghi chú"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 p-2 text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white active:scale-95"
                        title="Hủy món"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              )}
            />
          );
        })}
      </div>
    </SharedModal>
  );
};

export default OrderDetailModal;
