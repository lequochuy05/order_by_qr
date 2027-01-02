import { ORDER_STATUSES } from '@entities/order';
import { formatCurrency, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

function OrderHistoryStats({ summary, status, onStatusChange }) {
  const { isEn } = useTranslation('orders');
  const total = Math.max(1, summary.totalCount);

  const segments = [
    {
      key: ORDER_STATUSES.COMPLETED,
      count: summary.completedCount,
      colorClass: 'bg-[var(--qros-lime)]',
    },
    {
      key: ORDER_STATUSES.AWAITING_PAYMENT,
      count: summary.awaitingCount,
      colorClass: 'bg-[var(--qros-orange)]',
    },
    {
      key: 'PREPARING',
      count: summary.preparingCount,
      colorClass: 'bg-[var(--qros-forest)] dark:bg-[var(--qros-chart-series-5)]',
    },
    {
      key: ORDER_STATUSES.CANCELLED,
      count: summary.cancelledCount,
      colorClass: 'bg-[var(--qros-line)] dark:bg-[var(--qros-muted)]/60',
    },
  ];

  const chips = [
    {
      id: '',
      label: isEn ? 'All' : 'Tất cả',
      count: summary.totalCount,
      dotClass: null,
      extra: null,
    },
    {
      id: ORDER_STATUSES.COMPLETED,
      label: isEn ? 'Paid' : 'Đã thanh toán',
      count: summary.completedCount,
      dotClass: 'bg-[var(--qros-lime)]',
      extra: null,
    },
    {
      id: ORDER_STATUSES.AWAITING_PAYMENT,
      label: isEn ? 'Awaiting payment' : 'Chờ thanh toán',
      count: summary.awaitingCount,
      dotClass: 'bg-[var(--qros-orange)]',
      extra: summary.awaitingAmount > 0 ? formatCurrency(summary.awaitingAmount) : null,
    },
    {
      id: 'PREPARING',
      label: isEn ? 'Preparing' : 'Đang chuẩn bị',
      count: summary.preparingCount,
      dotClass: 'bg-[var(--qros-forest)] dark:bg-[var(--qros-chart-series-5)]',
      extra: null,
    },
    {
      id: ORDER_STATUSES.CANCELLED,
      label: isEn ? 'Cancelled' : 'Đã hủy',
      count: summary.cancelledCount,
      dotClass: 'bg-[var(--qros-line)] dark:bg-[var(--qros-muted)]',
      extra: null,
    },
  ];

  return (
    <section
      aria-label={isEn ? 'Order summary' : 'Tổng quan đơn hàng'}
      className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        {/* Left: Collected Revenue */}
        <div className="min-w-0 shrink-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            {isEn ? 'Collected in selected range' : 'Đã thu trong khoảng lọc'}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="font-['Anton'] text-3xl leading-none tracking-wide text-[var(--qros-forest-ink)] sm:text-4xl">
              {formatCurrency(summary.completedRevenue)}
            </span>
            <span className="text-xs font-semibold text-[var(--qros-muted)]">
              {formatNumber(summary.totalCount)} {isEn ? 'orders' : 'đơn'} ·{' '}
              {isEn ? 'Avg' : 'TB'} {formatCurrency(summary.avgCollected)} /{' '}
              {isEn ? 'paid order' : 'đơn đã thu'}
            </span>
          </div>
        </div>

        {/* Right: Segmented Bar + Status Chips */}
        <div className="min-w-0 flex-1 space-y-2.5 lg:max-w-[560px]">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
            {segments.map((seg) =>
              seg.count > 0 ? (
                <div
                  key={seg.key}
                  style={{ width: `${(seg.count / total) * 100}%` }}
                  className={`h-full transition-all duration-300 ${seg.colorClass}`}
                />
              ) : null,
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => {
              const isSelected = status === chip.id;
              return (
                <button
                  key={chip.id || 'all'}
                  type="button"
                  onClick={() => onStatusChange(chip.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs dark:border-[var(--qros-forest-ink)]/50'
                      : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest-ink)]/45'
                  }`}
                >
                  {chip.dotClass && (
                    <span className={`h-2 w-2 shrink-0 rounded-full ${chip.dotClass}`} />
                  )}
                  <span>{chip.label}</span>
                  <span className="font-extrabold">{formatNumber(chip.count)}</span>
                  {chip.extra && (
                    <span className={isSelected ? 'text-white/85' : 'text-[var(--qros-muted)]'}>
                      · {chip.extra}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrderHistoryStats;
