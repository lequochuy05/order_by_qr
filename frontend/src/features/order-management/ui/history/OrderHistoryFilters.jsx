import { Calendar, Search } from 'lucide-react';

import { getDatePresets } from '@features/order-management/lib/orderHistoryDates.js';
import { useTranslation } from '@shared/lib/i18n';

const CHANNEL_OPTIONS = [
  { id: 'ALL', labelVi: 'Tất cả', labelEn: 'All' },
  { id: 'DINE_IN', labelVi: 'Tại bàn', labelEn: 'Dine-in' },
  { id: 'TAKEAWAY', labelVi: 'Mang về', labelEn: 'Takeaway' },
];

function OrderHistoryFilters({
  searchTerm,
  channel,
  datePreset,
  customStartDate,
  customEndDate,
  onSearchTermChange,
  onChannelChange,
  onDatePresetChange,
  onCustomStartDateChange,
  onCustomEndDateChange,
}) {
  const { isEn, language } = useTranslation('orders');
  const presets = getDatePresets(language);

  return (
    <section className="space-y-2.5">
      {/* Row 1: Date Preset Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {presets.map((preset) => {
          const isActive = datePreset === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onDatePresetChange(preset.value)}
              className={`qros-tk-chip !min-h-[38px] shrink-0 !px-4 !text-[14px] ${
                isActive ? 'on' : ''
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onDatePresetChange('custom')}
          className={`qros-tk-chip !min-h-[38px] shrink-0 !px-4 !text-[14px] ${
            datePreset === 'custom' ? 'on' : ''
          }`}
        >
          <Calendar size={14} />
          <span>{isEn ? 'Custom' : 'Tùy chọn'}</span>
        </button>
      </div>

      {/* Custom Date Range */}
      {datePreset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-[18px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-3 shadow-xs">
          <Calendar size={16} className="text-[var(--qros-orange)]" />
          <input
            type="date"
            value={customStartDate}
            onChange={(event) => onCustomStartDateChange(event.target.value)}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3.5 py-1.5 text-xs font-bold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest-ink)]"
          />
          <span className="font-bold text-[var(--qros-muted)]">→</span>
          <input
            type="date"
            value={customEndDate}
            onChange={(event) => onCustomEndDateChange(event.target.value)}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3.5 py-1.5 text-xs font-bold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest-ink)]"
          />
        </div>
      )}

      {/* Row 2: Search + Channel Segmented Control */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="group relative w-full sm:max-w-[280px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)] transition-colors group-focus-within:text-[var(--qros-orange)]"
            size={15}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchTermChange(event.target.value)}
            placeholder={isEn ? 'Order ID or table...' : 'Mã đơn hoặc số bàn...'}
            className="h-10 w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] pl-9 pr-4 text-xs font-semibold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)] focus:border-[var(--qros-forest-ink)]"
          />
        </div>

        <div className="grid w-full grid-cols-3 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] p-1 sm:inline-flex sm:w-auto">
          {CHANNEL_OPTIONS.map((opt) => {
            const isActive = channel === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChannelChange(opt.id)}
                className={`rounded-full px-4 py-1.5 text-center text-xs font-extrabold transition ${
                  isActive
                    ? 'bg-[var(--qros-forest)] text-white shadow-xs'
                    : 'text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]'
                }`}
              >
                {isEn ? opt.labelEn : opt.labelVi}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default OrderHistoryFilters;
