import React, { useEffect, useRef } from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  CreditCard,
  DoorOpen,
  Edit,
  FileText,
  Link2,
  MapPin,
  PlusCircle,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { formatCurrency, formatElapsedDuration, formatOrderSource } from '@shared/lib';
import { getOrderFinalAmount } from '@entities/order';
import { getTableStatusMeta, TABLE_STATUSES } from '@entities/table';
import { useTranslation } from '@shared/lib/i18n';

const TableQuickActionModal = ({
  isOpen,
  onClose,
  table,
  order,
  nowMs,
  userRole,
  serviceRequestSummary = null,
  onAction,
  onOpenServiceRequests,
}) => {
  const { language, isEn, copy } = useTranslation('tables');
  const closeRef = useRef(null);
  const open = Boolean(isOpen && table);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, table?.id]);

  if (!open) return null;

  const finalAmount = getOrderFinalAmount(order);
  const hasOrder = Boolean(order?.id);
  const isOrderPaid = order?.paymentStatus === 'PAID';
  const isManager = userRole === 'ADMIN' || userRole === 'MANAGER';
  const canPay = ['ADMIN', 'MANAGER', 'CASHIER'].includes(userRole);
  const canCloseEmpty =
    ['ADMIN', 'MANAGER', 'STAFF'].includes(userRole) &&
    table.status === TABLE_STATUSES.OCCUPIED &&
    Boolean(table.sessionId) &&
    !hasOrder;

  const tableTitle = formatOrderSource(table, { language });
  const totalCapacity = table.totalCapacity || table.capacity;
  const memberNumbers = table.memberTableNumbers || [];
  const status = getTableStatusMeta(table.status, language);
  const timeElapsed =
    order?.createdAt && nowMs != null
      ? formatElapsedDuration(order.createdAt, { language, nowMs, fallback: null })
      : null;

  const runAndClose = (type) => {
    onClose();
    onAction?.({ type, table, order });
  };

  return (
    <div className="qros-tbl-drawer-layer">
      <button
        type="button"
        className="qros-tbl-drawer-scrim"
        onClick={onClose}
        aria-label={copy.closePanel}
        tabIndex={-1}
      />
      <aside className="qros-tbl-drawer" role="dialog" aria-label={tableTitle}>
        <span className="qros-tbl-drawer-grip" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-['Anton'] text-xl tracking-wide text-[var(--qros-ink)]">
              {tableTitle}
            </h3>
            <span className="rounded-full bg-[var(--qros-forest)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-lime)]">
              {status.label}
            </span>
          </div>
          <p className="mt-0.5 text-xs font-semibold text-[var(--qros-muted)]">
            {copy.quickActionSubtitle}
          </p>
        </div>
        <button
          type="button"
          ref={closeRef}
          onClick={onClose}
          aria-label={copy.closePanel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)]"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4 bg-[var(--qros-cream)]/60 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--qros-muted)]">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-1 font-bold text-[var(--qros-ink)]">
            <Users size={13} className="text-[var(--qros-forest-ink)]" />
            {table.guestCount ? `${table.guestCount} ${isEn ? 'guests' : 'khách'} / ` : ''}
            {totalCapacity} {isEn ? 'seats' : 'chỗ'}
          </span>
          {table.area && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-1 font-bold text-[var(--qros-forest-ink)]">
              <MapPin size={12} /> {table.area}
            </span>
          )}
          {table.merged && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 px-2.5 py-1 font-extrabold text-[var(--qros-forest-ink)]">
              <Link2 size={12} /> {memberNumbers.join(' + ')}
            </span>
          )}
          {timeElapsed && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-1 font-bold text-[var(--qros-ink)]">
              <Clock size={12} className="text-[var(--qros-orange)]" /> {timeElapsed}
            </span>
          )}
          {serviceRequestSummary?.openCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenServiceRequests?.(table.id);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/15 px-2.5 py-1 font-extrabold text-[var(--qros-orange)]"
            >
              <BellRing size={12} /> {serviceRequestSummary.openCount} {copy.serviceRequestBadge}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-3 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            {isEn ? 'Subtotal' : 'Tạm tính'}
          </span>
          <span
            className={`font-['Anton'] text-2xl tracking-wide ${
              hasOrder ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-forest-ink)]'
            }`}
          >
            {hasOrder ? formatCurrency(finalAmount) : formatCurrency(0)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => runAndClose('DETAIL')}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-3 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition hover:border-[var(--qros-forest)]/40"
          >
            <FileText size={15} className="text-[var(--qros-muted)]" />
            <span>{isEn ? 'Details' : 'Chi tiết'}</span>
          </button>
          <button
            type="button"
            onClick={() => runAndClose('ADD_ITEM')}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-4 py-3 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110"
          >
            <PlusCircle size={15} />
            <span>{isEn ? 'Add items' : 'Thêm món'}</span>
          </button>

          {hasOrder && isOrderPaid && (
            <div className="col-span-2 flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 px-4 py-2.5 text-xs font-extrabold text-[var(--qros-forest-ink)]">
              <CheckCircle2 size={15} /> {isEn ? 'Paid • Preparing' : 'Đã thanh toán • Đang ra món'}
            </div>
          )}

          {hasOrder && !isOrderPaid && canPay && (
            <button
              type="button"
              onClick={() => runAndClose('PAY')}
              className="qros-admin-btn-pri col-span-2 flex items-center justify-center gap-1.5 !min-h-[44px] !rounded-full !text-sm"
            >
              <CreditCard size={15} /> {isEn ? 'Payment' : 'Thanh toán'}
            </button>
          )}

          {canCloseEmpty && (
            <button
              type="button"
              onClick={() => runAndClose('CLOSE_EMPTY')}
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-2.5 text-xs font-extrabold text-[var(--qros-orange)]"
            >
              <DoorOpen size={15} /> {isEn ? 'Release empty table' : 'Trả bàn trống'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--qros-line)] pt-3">
          <button
            type="button"
            onClick={() => runAndClose('MERGE')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2 text-xs font-extrabold text-[var(--qros-forest-ink)] hover:border-[var(--qros-forest)]/40"
          >
            <Link2 size={14} /> {table.merged ? (isEn ? 'Add merged table' : 'Gộp thêm bàn') : copy.merge}
          </button>
          {isManager && (
            <>
              <button
                type="button"
                onClick={() => runAndClose('EDIT')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2 text-xs font-extrabold text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40"
              >
                <Edit size={14} /> {isEn ? 'Edit' : 'Sửa'}
              </button>
              <button
                type="button"
                onClick={() => runAndClose('DELETE')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-3.5 py-2 text-xs font-extrabold text-[var(--qros-orange)] hover:bg-[var(--qros-orange)] hover:text-white"
              >
                <Trash2 size={14} /> {isEn ? 'Delete' : 'Xóa'}
              </button>
            </>
          )}
        </div>
      </div>
      </aside>
    </div>
  );
};

export default TableQuickActionModal;
