import { Filter, Plus, Search } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';
import FilterDropdown from './FilterDropdown.jsx';

const ManagementHeader = ({
  // Các Props để tùy chỉnh
  title,
  searchPlaceholder,
  searchTerm,
  setSearchTerm,
  onAddClick,
  addButtonText,
  addButtonIcon: AddButtonIcon,
  hideAddButton = false,

  // Phần mở rộng cho bộ lọc
  showFilter = false,
  filterAllLabel,
  filterValue,
  setFilterValue,
  filterOptions = [],
}) => {
  const { isEn } = useTranslation('common');
  const resolvedPlaceholder = searchPlaceholder || (isEn ? 'Search...' : 'Tìm kiếm...');
  const resolvedAddText = addButtonText || (isEn ? 'Add new' : 'Thêm mới');
  const resolvedFilterAll = filterAllLabel || (isEn ? 'All' : 'Tất cả danh mục');
  const normalizedFilterOptions = [
    { id: 'ALL', label: resolvedFilterAll },
    ...filterOptions.map((opt) => ({
      id: opt.id,
      label: opt.name ?? opt.label,
      ...(opt.count != null ? { count: opt.count } : {}),
    })),
  ];
  const useChips = showFilter && filterOptions.length > 0 && filterOptions.length <= 4;
  const useDropdown = showFilter && !useChips;

  return (
    <div className="mb-4 space-y-2.5">
      <div className="qros-admin-tray relative z-20 flex min-w-0 flex-col gap-3 !p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:!px-4 sm:!py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center sm:gap-3.5">
          {title && (
            <h2 className="[font-family:var(--qros-font-head)] text-xl uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:mr-1">
              {title}
            </h2>
          )}
          {/* 1. Ô tìm kiếm */}
          {setSearchTerm && (
            <div className="relative min-w-0 flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
                size={16}
              />
              <input
                type="text"
                placeholder={resolvedPlaceholder}
                className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-2.5 pl-10 pr-4 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:bg-[var(--qros-white)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 sm:text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}

          {/* 2. Bộ lọc Dropdown (khi có nhiều lựa chọn) */}
          {useDropdown && (
            <FilterDropdown
              options={normalizedFilterOptions}
              value={filterValue}
              allValue="ALL"
              icon={Filter}
              align="left"
              ariaLabel={resolvedFilterAll}
              onChange={(val) => setFilterValue?.(val)}
            />
          )}
        </div>

        {/* 3. Nút Thêm mới */}
        {!hideAddButton && Boolean(onAddClick) && (
          <button
            type="button"
            onClick={onAddClick}
            className="qros-admin-btn-pri !min-h-[42px] !px-5 !text-sm sm:w-auto"
          >
            {AddButtonIcon ? (
              <AddButtonIcon className="shrink-0" size={17} />
            ) : (
              <Plus className="shrink-0" size={17} />
            )}
            <span className="truncate">{resolvedAddText}</span>
          </button>
        )}
      </div>

      {/* 4. Dải chip lọc ngang (khi ít lựa chọn) */}
      {useChips && (
        <div className="qros-tk-chips min-w-0 !py-1" role="tablist" aria-label={resolvedFilterAll}>
          {normalizedFilterOptions.map((option) => {
            const active = filterValue === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterValue?.(option.id)}
                className={`qros-tk-chip ${active ? 'on' : ''}`}
              >
                <span>{option.label}</span>
                {option.count != null && <em>{option.count}</em>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManagementHeader;
