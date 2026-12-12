import { BellRing, Droplets, MessageSquarePlus, ReceiptText, RefreshCw, UserCheck, X } from 'lucide-react';
import { formatNumber } from '@shared/lib';

const ServiceRequestFilters = ({
  copy,
  isEn = false,
  statusFilter,
  onSelectStatus,
  reasonFilter,
  onSelectReason,
  reasonCounts = {},
  mineOnly,
  onToggleMineOnly,
  tableIdFilter,
  tableFilterLabel,
  onClearTableFilter,
  summary,
  onRefresh,
  isFetching = false,
  refreshAriaLabel = 'Làm mới hàng đợi',
}) => {
  const statusTabs = [
    { id: 'OPEN', label: copy.filterOpen, count: summary?.openTotal },
    { id: 'PENDING', label: copy.filterPending, count: summary?.pending },
    { id: 'CLAIMED', label: copy.filterClaimed, count: summary?.claimed },
    { id: 'RESOLVED', label: copy.filterResolved },
    { id: 'CANCELLED', label: copy.filterCancelled },
  ];

  const reasonTabs = [
    { id: 'ALL', label: isEn ? 'All' : 'Tất cả', count: reasonCounts.ALL ?? 0, icon: null },
    {
      id: 'SERVICE',
      label: isEn ? 'Service' : 'Gọi phục vụ',
      count: reasonCounts.SERVICE ?? 0,
      icon: BellRing,
    },
    {
      id: 'REQUEST_BILL',
      label: isEn ? 'Payment' : 'Thanh toán',
      count: reasonCounts.REQUEST_BILL ?? 0,
      icon: ReceiptText,
    },
    {
      id: 'WATER_ICE',
      label: isEn ? 'Water / Ice' : 'Thêm nước/đá',
      count: reasonCounts.WATER_ICE ?? 0,
      icon: Droplets,
    },
    {
      id: 'OTHER',
      label: isEn ? 'Other' : 'Khác',
      count: reasonCounts.OTHER ?? 0,
      icon: MessageSquarePlus,
    },
  ];

  return (
    <div className="min-w-0 space-y-2.5 sm:rounded-[22px] sm:border sm:border-[var(--qros-line)] sm:bg-[var(--qros-white)] sm:p-4 sm:shadow-[0_4px_14px_rgba(23,72,42,0.04)]">
      {/* Row 1: Status chips */}
      <div className="qros-tk-chips min-w-0 !py-0.5" role="tablist" aria-label={copy.title}>
        {statusTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectStatus(tab.id)}
              className={`qros-tk-chip !min-h-[38px] ${isActive ? 'on' : ''}`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && <em>{formatNumber(tab.count)}</em>}
            </button>
          );
        })}
      </div>

      {/* Row 2: Desktop type pills (left) + Mine Only & Refresh (right, both mobile & desktop) */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:border-t sm:border-[var(--qros-line)]/50 sm:pt-2.5">
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            {isEn ? 'TYPE' : 'LOẠI'}
          </span>
          {reasonTabs.map((tab) => {
            const active = reasonFilter === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectReason(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                    : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/45 text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/35'
                }`}
              >
                {Icon && <Icon size={13} className={active ? 'text-[var(--qros-lime)]' : ''} />}
                <span>
                  {tab.label} · {formatNumber(tab.count)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onToggleMineOnly(!mineOnly)}
            aria-pressed={mineOnly}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95 ${
              mineOnly
                ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
                : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
            }`}
          >
            <UserCheck size={14} />
            <span>{copy.mineOnly}</span>
          </button>

          {tableIdFilter != null && (
            <button
              type="button"
              onClick={onClearTableFilter}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/15 px-3.5 py-2 text-xs font-extrabold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/25"
            >
              <span>{tableFilterLabel || `#${tableIdFilter}`}</span>
              <X size={13} aria-label={copy.clearingTableFilter} />
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label={refreshAriaLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest-ink)] shadow-xs transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceRequestFilters;
