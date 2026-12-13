import React from 'react';
import {
  BellRing,
  Users,
  FileText,
  PlusCircle,
  CreditCard,
  Edit,
  Trash2,
  Clock,
  Link2,
  CheckCircle2,
  DoorOpen,
  MapPin,
} from 'lucide-react';
import { formatCurrency, formatElapsedDuration, formatOrderSource } from '@shared/lib';
import { getOrderFinalAmount } from '@entities/order';
import { getTableStatusMeta, TABLE_STATUSES } from '@entities/table';
import { useTranslation } from '@shared/lib/i18n';

const TableCard = ({
  table,
  order,
  nowMs,
  onDetail,
  onAddItems,
  onPay,
  onCloseEmpty,
  onEdit,
  onDelete,
  onMerge,
  userRole,
  serviceRequestSummary = null,
  onOpenServiceRequests,
}) => {
  const { language, isEn, copy } = useTranslation('tables');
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
  const memberNumbers = table.memberTableNumbers || [];
  const totalCapacity = table.totalCapacity || table.capacity;

  const status = getTableStatusMeta(table.status, language);
  const isWaitingPayment =
    table.status === TABLE_STATUSES.WAITING_FOR_PAYMENT || order?.status === 'AWAITING_PAYMENT';

  const timeElapsed =
    order?.createdAt && nowMs != null
      ? formatElapsedDuration(order.createdAt, { language, nowMs, fallback: null })
      : null;

  const statusTheme = (() => {
    if (isWaitingPayment) {
      return {
        card: 'border-2 border-[var(--qros-orange)] bg-[var(--qros-orange)]/[0.06] shadow-[0_14px_34px_rgba(196,71,26,0.14)] ring-2 ring-[var(--qros-orange)]/20',
        badge: 'bg-[var(--qros-orange)] text-white shadow-xs',
      };
    }
    switch (table.status) {
      case TABLE_STATUSES.OCCUPIED:
        return {
          card: 'border border-[var(--qros-forest)]/40 bg-[var(--qros-white)] shadow-[0_12px_28px_rgba(23,72,42,0.08)]',
          badge: 'bg-[var(--qros-forest)] text-[var(--qros-lime)]',
        };
      case TABLE_STATUSES.INACTIVE:
        return {
          card: 'border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 opacity-75',
          badge: 'bg-[var(--qros-line)] text-[var(--qros-muted)]',
        };
      case TABLE_STATUSES.AVAILABLE:
      default:
        return {
          card: 'border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs',
          badge: 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]',
        };
    }
  })();

  return (
    <div
      className={`group relative min-w-0 rounded-[24px] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${statusTheme.card}`}
    >
      <div className="mb-3 flex min-w-0 items-start justify-between gap-2">
        <h3 className="min-w-0 font-['Anton'] text-xl tracking-wide text-[var(--qros-ink)]">
          {tableTitle}
        </h3>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span
            className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider sm:text-[11px] ${statusTheme.badge}`}
          >
            {status.label}
          </span>
          <div className="mt-0.5 flex gap-1.5">
            <button
              type="button"
              onClick={onMerge}
              aria-label={
                table.merged
                  ? isEn
                    ? 'Add merged table'
                    : 'Gộp thêm bàn'
                  : isEn
                    ? 'Merge table'
                    : 'Gộp bàn'
              }
              title={
                table.merged
                  ? isEn
                    ? 'Add merged table'
                    : 'Gộp thêm bàn'
                  : isEn
                    ? 'Merge table'
                    : 'Gộp bàn'
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest-ink)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] active:scale-95"
            >
              <Link2 size={14} />
            </button>
            {isManager && (
              <>
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={isEn ? 'Edit table' : 'Sửa bàn'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-forest-ink)] active:scale-95"
                  title={isEn ? 'Edit table' : 'Sửa bàn'}
                >
                  <Edit size={14} />
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={isEn ? 'Delete table' : 'Xóa bàn'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white active:scale-95"
                  title={isEn ? 'Delete table' : 'Xóa bàn'}
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[var(--qros-muted)]">
        <div className="flex items-center gap-1 font-semibold">
          <Users size={14} className="text-[var(--qros-forest-ink)]/70" />
          <span>
            {table.guestCount ? `${table.guestCount} ${isEn ? 'guests' : 'khách'} / ` : ''}
            {totalCapacity} {isEn ? 'seats' : 'chỗ'}
          </span>
        </div>
        {table.area && (
          <div className="flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 font-bold text-[var(--qros-forest-ink)]">
            <MapPin size={11} /> <span>{table.area}</span>
          </div>
        )}
        {table.merged && (
          <div className="flex items-center gap-1 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 px-2.5 py-0.5 font-extrabold text-[var(--qros-forest-ink)]">
            <Link2 size={12} /> <span>{memberNumbers.join(' + ')}</span>
          </div>
        )}
        {timeElapsed && (
          <div className="flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 font-bold text-[var(--qros-ink)]">
            <Clock size={12} className="text-[var(--qros-orange)]" /> <span>{timeElapsed}</span>
          </div>
        )}
        {serviceRequestSummary?.openCount > 0 && (
          <button
            type="button"
            onClick={onOpenServiceRequests}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-extrabold transition active:scale-95 ${
              serviceRequestSummary.hasOverdue
                ? 'animate-pulse border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white'
                : 'border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)] hover:bg-[var(--qros-orange)]/25'
            }`}
          >
            <BellRing size={12} />
            <span>
              {serviceRequestSummary.openCount} {copy.serviceRequestBadge}
            </span>
          </button>
        )}
      </div>

      <div className="mb-4 rounded-[18px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/80 p-3.5">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
          {isEn ? 'Subtotal' : 'Tạm tính'}
        </p>
        <p
          className={`mt-0.5 font-['Anton'] text-2xl tracking-wide ${
            hasOrder ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-forest-ink)]'
          }`}
        >
          {hasOrder ? formatCurrency(finalAmount) : formatCurrency(0)}
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <button
          onClick={onDetail}
          className="flex min-w-0 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2.5 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-95"
        >
          <FileText className="shrink-0 text-[var(--qros-muted)]" size={14} />{' '}
          <span className="truncate">{isEn ? 'Details' : 'Chi tiết'}</span>
        </button>
        <button
          onClick={onAddItems}
          className="flex min-w-0 items-center justify-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-3 py-2.5 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-95"
        >
          <PlusCircle className="shrink-0" size={14} />{' '}
          <span className="truncate">{isEn ? 'Add items' : 'Thêm món'}</span>
        </button>
        {hasOrder && isOrderPaid && (
          <div className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 px-3 py-2 text-xs font-extrabold text-[var(--qros-forest-ink)] min-[360px]:col-span-2">
            <CheckCircle2 size={15} /> {isEn ? 'Paid • Preparing' : 'Đã thanh toán • Đang ra món'}
          </div>
        )}
        {hasOrder && !isOrderPaid && canPay && (
          <button
            onClick={onPay}
            className="qros-admin-btn-pri flex items-center justify-center gap-1.5 !min-h-[44px] !rounded-full !px-3 !text-sm active:scale-95 min-[360px]:col-span-2"
          >
            <CreditCard size={15} /> {isEn ? 'Payment' : 'Thanh toán'}
          </button>
        )}
        {canCloseEmpty && onCloseEmpty && (
          <button
            type="button"
            onClick={onCloseEmpty}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-3 py-2.5 text-xs font-extrabold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white active:scale-95 min-[360px]:col-span-2"
          >
            <DoorOpen size={15} /> {isEn ? 'Release empty table' : 'Trả bàn trống'}
          </button>
        )}
      </div>
    </div>
  );
};

export default TableCard;
