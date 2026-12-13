import { createElement } from 'react';
import { AlertTriangle, Search, ShieldAlert, SlidersHorizontal, StickyNote } from 'lucide-react';
import { formatTime } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { FilterDropdown } from '@shared/ui';

const FilterButton = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`qros-tk-chip !min-h-[40px] !px-4 !text-[15px] ${active ? 'on' : ''}`}
  >
    {icon && createElement(icon, { size: 15 })}
    <span>{label}</span>
  </button>
);

const KitchenFilters = ({
  searchTerm,
  categoryFilter,
  attentionFilter,
  categories,
  lastUpdatedAt,
  onSearchChange,
  onCategoryChange,
  onAttentionChange,
}) => {
  const { isEn } = useTranslation('kitchen');

  return (
    <section className="qros-admin-tray relative z-20 space-y-3 !p-3 sm:!px-4 sm:!py-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={16}
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={
              isEn
                ? 'Search table, dish, order code or note...'
                : 'Tìm theo bàn, món, mã đơn hoặc ghi chú...'
            }
            className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-2.5 pl-10 pr-4 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:bg-[var(--qros-white)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 sm:text-sm"
          />
        </label>
        <FilterDropdown
          options={[
            { id: 'ALL', label: isEn ? 'All categories' : 'Tất cả danh mục' },
            ...categories.map((category) => ({ id: category, label: category })),
          ]}
          value={categoryFilter}
          allValue="ALL"
          icon={SlidersHorizontal}
          ariaLabel={isEn ? 'Dish category' : 'Danh mục món'}
          fullWidth
          className="sm:w-64 sm:shrink-0"
          onChange={onCategoryChange}
        />
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="qros-tk-chips !py-0.5">
          <FilterButton
            active={attentionFilter === 'ALL'}
            onClick={() => onAttentionChange('ALL')}
            label={isEn ? 'All' : 'Tất cả'}
          />
          <FilterButton
            active={attentionFilter === 'OVERDUE'}
            onClick={() => onAttentionChange('OVERDUE')}
            label={isEn ? 'Overdue' : 'Quá hạn'}
            icon={AlertTriangle}
          />
          <FilterButton
            active={attentionFilter === 'NOTES'}
            onClick={() => onAttentionChange('NOTES')}
            label={isEn ? 'Has notes' : 'Có ghi chú'}
            icon={StickyNote}
          />
          <FilterButton
            active={attentionFilter === 'ALLERGEN'}
            onClick={() => onAttentionChange('ALLERGEN')}
            label={isEn ? 'Allergy' : 'Dị ứng'}
            icon={ShieldAlert}
          />
        </div>

        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-1.5 font-mono text-[11px] font-bold text-[var(--qros-muted)]">
          {lastUpdatedAt
            ? `${isEn ? 'Updated at ' : 'Cập nhật lúc '}${formatTime(lastUpdatedAt)}`
            : isEn
              ? 'Syncing...'
              : 'Đang đồng bộ...'}
        </span>
      </div>
    </section>
  );
};

export default KitchenFilters;
