import { Calendar, Download, Filter } from 'lucide-react';
import { addDaysToBusinessDate, formatBusinessDate, getBusinessToday } from '@shared/lib';

const StatsToolbar = ({ dateRange, setDateRange, onApply, onExport, title }) => {
  const handleDateChange = (type, value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      setDateRange((prev) => ({ ...prev, [type]: value }));
    }
  };

  const setPreset = (days) => {
    const to = getBusinessToday();
    const from = addDaysToBusinessDate(to, -(days - 1));
    setDateRange({ from, to });
  };

  return (
    <div className="qros-admin-tray flex min-w-0 flex-col gap-3 !p-4 sm:!px-5 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <span className="qros-admin-lbl mr-1">{title}</span>
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3.5 py-2 min-[480px]:flex min-[480px]:items-center">
          <Calendar size={15} className="text-[var(--qros-forest)] dark:text-[var(--qros-lime)]" />
          <input
            type="date"
            aria-label="Từ ngày"
            className="min-w-0 bg-transparent text-xs font-extrabold text-[var(--qros-ink)] outline-none"
            value={formatBusinessDate(dateRange.from)}
            onChange={(e) => handleDateChange('from', e.target.value)}
          />
          <span className="hidden font-bold text-[var(--qros-muted)] min-[480px]:inline">-</span>
          <input
            type="date"
            aria-label="Đến ngày"
            className="col-start-2 min-w-0 bg-transparent text-xs font-extrabold text-[var(--qros-ink)] outline-none"
            value={formatBusinessDate(dateRange.to)}
            onChange={(e) => handleDateChange('to', e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreset(7)}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]"
          >
            7 ngày
          </button>
          <button
            type="button"
            onClick={() => setPreset(30)}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]"
          >
            30 ngày
          </button>
          {onApply && (
            <button
              type="button"
              onClick={onApply}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-95"
            >
              <Filter size={14} />
              Áp dụng
            </button>
          )}
        </div>
      </div>
      {onExport && (
        <button
          type="button"
          onClick={onExport}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-full bg-[var(--qros-forest)] px-4 py-2 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-95 sm:w-auto"
        >
          <Download size={14} /> Xuất CSV
        </button>
      )}
    </div>
  );
};

export default StatsToolbar;
