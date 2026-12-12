import { Grid3x3, LayoutGrid, MapPin, Search, Sparkles, X } from 'lucide-react';
import { formatNumber } from '@shared/lib';
import { FilterDropdown } from '@shared/ui';
import { AREA_FILTERS } from '../lib/tableBoardFilters.js';

const TableBoardToolbar = ({
  copy,
  searchQuery,
  onSearchChange,
  prioritizeAttention,
  onTogglePrioritizeAttention,
  areaTabs,
  effectiveAreaFilter,
  onAreaChange,
  filter,
  onFilterChange,
  tableStatusFilterOptions = [],
  countsByStatus = {},
  viewMode,
  onViewModeChange,
}) => (
  <>
    <div className="qros-admin-tray relative z-20 flex flex-col gap-3 !p-3 sm:flex-row sm:items-center sm:justify-between sm:!px-4 sm:!py-3">
      <div className="relative min-w-0 flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-2 pl-10 pr-9 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:bg-[var(--qros-white)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 sm:text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={copy.clearFilter}
            className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-line)] hover:text-[var(--qros-ink)]"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onTogglePrioritizeAttention}
          aria-pressed={prioritizeAttention}
          className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-extrabold transition sm:px-3.5 sm:text-xs ${
            prioritizeAttention
              ? 'border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
              : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)]'
          }`}
        >
          <Sparkles size={14} className="shrink-0" />
          <span className="truncate">{copy.prioritizeAttention}</span>
        </button>

        <FilterDropdown
          options={areaTabs}
          value={effectiveAreaFilter}
          allValue={AREA_FILTERS.ALL}
          icon={MapPin}
          ariaLabel={copy.area}
          fullWidth
          className="sm:w-auto"
          onChange={onAreaChange}
        />
      </div>
    </div>

    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
      <div className="qros-tk-chips min-w-0 flex-1 !py-1" role="tablist" aria-label={copy.title}>
        {[{ id: 'ALL', name: copy.allStatuses }, ...tableStatusFilterOptions].map((option) => {
          const active = filter === option.id;
          const count = countsByStatus[option.id] ?? 0;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFilterChange(option.id)}
              className={`qros-tk-chip ${active ? 'on' : ''}`}
            >
              <span>{option.name}</span>
              <em>{formatNumber(count)}</em>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center justify-end">
        <div className="qros-admin-seg inline-flex !p-1" role="group" aria-label="View mode">
          <button
            type="button"
            onClick={() => onViewModeChange('detail')}
            className={`inline-flex items-center gap-1.5 !px-3.5 !py-1.5 !text-xs ${
              viewMode === 'detail' ? 'on' : ''
            }`}
          >
            <LayoutGrid size={14} />
            <span>{copy.detailView}</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('compact')}
            className={`inline-flex items-center gap-1.5 !px-3.5 !py-1.5 !text-xs ${
              viewMode === 'compact' ? 'on' : ''
            }`}
          >
            <Grid3x3 size={14} />
            <span>{copy.compactView}</span>
          </button>
        </div>
      </div>
    </div>
  </>
);

export default TableBoardToolbar;
