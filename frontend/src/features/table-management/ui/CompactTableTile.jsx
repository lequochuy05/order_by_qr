import React from 'react';
import { BellRing, Clock, Link2, MapPin, Users } from 'lucide-react';
import { formatCurrency, formatElapsedDuration, formatOrderSource } from '@shared/lib';
import { getOrderFinalAmount } from '@entities/order';
import { TABLE_STATUSES } from '@entities/table';
import { useTranslation } from '@shared/lib/i18n';

const getCompactStatusLabel = ({ status, isWaitingPayment, isEn }) => {
  if (isWaitingPayment) return isEn ? 'Pay' : 'Chờ TT';
  switch (status) {
    case TABLE_STATUSES.OCCUPIED:
      return isEn ? 'Occupied' : 'Có khách';
    case TABLE_STATUSES.INACTIVE:
      return isEn ? 'Off' : 'Tắt';
    case TABLE_STATUSES.AVAILABLE:
    default:
      return isEn ? 'Free' : 'Trống';
  }
};

const CompactTableTile = ({
  table,
  order,
  nowMs,
  serviceRequestSummary = null,
  onSelect,
}) => {
  const { language, isEn } = useTranslation('tables');
  const finalAmount = getOrderFinalAmount(order);
  const hasOrder = Boolean(order?.id);
  const totalCapacity = table.totalCapacity || table.capacity;
  const isWaitingPayment =
    table.status === TABLE_STATUSES.WAITING_FOR_PAYMENT || order?.status === 'AWAITING_PAYMENT';
  const tableTitle = formatOrderSource(table, { language });
  const shortStatusLabel = getCompactStatusLabel({
    status: table.status,
    isWaitingPayment,
    isEn,
  });
  const timeElapsed =
    order?.createdAt && nowMs != null
      ? formatElapsedDuration(order.createdAt, { language, nowMs, fallback: null })
      : null;

  const theme = (() => {
    if (isWaitingPayment) {
      return {
        card: 'border-2 border-[var(--qros-orange)] bg-[var(--qros-white)] shadow-[0_10px_24px_rgba(196,71,26,0.14)]',
        bar: 'bg-[var(--qros-orange)]',
        badge: 'bg-[var(--qros-orange)] text-white',
        footer: 'border-[var(--qros-orange)]/25 bg-[var(--qros-orange)]/10',
      };
    }
    switch (table.status) {
      case TABLE_STATUSES.OCCUPIED:
        return {
          card: 'border border-[var(--qros-forest)]/40 bg-[var(--qros-white)] shadow-xs',
          bar: 'bg-[var(--qros-forest)]',
          badge: 'bg-[var(--qros-forest)] text-[var(--qros-lime)]',
          footer: 'border-[var(--qros-forest)]/20 bg-[var(--qros-lime)]/20',
        };
      case TABLE_STATUSES.INACTIVE:
        return {
          card: 'border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 opacity-70',
          bar: 'bg-[var(--qros-line)]',
          badge: 'bg-[var(--qros-line)] text-[var(--qros-muted)]',
          footer: 'border-[var(--qros-line)] bg-[var(--qros-cream)]',
        };
      case TABLE_STATUSES.AVAILABLE:
      default:
        return {
          card: 'border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs',
          bar: 'bg-[var(--qros-line)]',
          badge: 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]',
          footer: 'border-[var(--qros-line)] bg-[var(--qros-cream)]/80',
        };
    }
  })();

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex min-w-0 flex-col overflow-hidden rounded-[20px] text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${theme.card}`}
    >
      <div className={`h-1.5 w-full shrink-0 ${theme.bar}`} />

      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1">
            <h4
              title={tableTitle}
              className="min-w-0 max-w-full truncate font-['Anton'] text-lg leading-tight tracking-wide text-[var(--qros-ink)]"
            >
              {tableTitle}
            </h4>
            <div className="flex shrink-0 items-center gap-1">
              {serviceRequestSummary?.openCount > 0 && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    serviceRequestSummary.hasOverdue
                      ? 'animate-pulse bg-[var(--qros-orange)] text-white'
                      : 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
                  }`}
                  title={`${serviceRequestSummary.openCount} ${isEn ? 'requests' : 'yêu cầu'}`}
                >
                  <BellRing size={10} />
                  {serviceRequestSummary.openCount}
                </span>
              )}
              <span
                className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide ${theme.badge}`}
              >
                {shortStatusLabel}
              </span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-[var(--qros-muted)]">
            {table.area && (
              <span className="inline-flex max-w-full items-center gap-0.5 truncate text-[var(--qros-forest-ink)]">
                <MapPin size={10} className="shrink-0" />
                <span className="truncate">{table.area}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              {table.merged ? (
                <Link2 size={10} className="text-[var(--qros-forest-ink)]" />
              ) : (
                <Users size={10} />
              )}
              {table.guestCount
                ? `${table.guestCount}/${totalCapacity}`
                : `${totalCapacity} ${isEn ? 'seats' : 'chỗ'}`}
            </span>
            {timeElapsed && (
              <span className="inline-flex items-center gap-0.5 font-bold text-[var(--qros-ink)]">
                <Clock size={10} className="text-[var(--qros-orange)]" />
                {timeElapsed}
              </span>
            )}
          </div>
        </div>

        <div
          className={`mt-2.5 flex flex-col gap-0.5 rounded-[12px] border px-2.5 py-1.5 ${theme.footer}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--qros-muted)]">
            {isEn ? 'Subtotal' : 'Tạm tính'}
          </span>
          <span
            className={`whitespace-nowrap font-['Anton'] text-base leading-tight tracking-wide ${
              hasOrder ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-forest-ink)]'
            }`}
          >
            {hasOrder ? formatCurrency(finalAmount) : formatCurrency(0)}
          </span>
        </div>
      </div>
    </button>
  );
};

export default CompactTableTile;
