import { Loader2 } from 'lucide-react';
import { formatCurrency, formatStatus } from '@shared/lib';

const AddItemCatalogPane = ({
  sourceLabel,
  activeTab,
  onTabChange,
  categories,
  selectedCategory,
  onCategoryChange,
  catalogLoading,
  displayList,
  onItemClick,
}) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col border-b border-[var(--qros-line)] bg-[var(--qros-cream)] md:border-r md:border-b-0">
    <div className="border-b border-[var(--qros-line)] bg-[var(--qros-white)] p-3.5 sm:p-5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <div>
          <p className="qros-admin-script m-0 text-base text-[var(--qros-orange)] sm:text-[18px]">
            Chọn món &amp; combo
          </p>
          <h3 className="qros-admin-head m-0 text-xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:text-2xl">
            Thêm món
          </h3>
        </div>
        <span className="rounded-full bg-[var(--qros-lime)] px-3 py-1 text-xs font-extrabold text-[var(--qros-forest)]">
          {sourceLabel}
        </span>
      </div>

      {/* Segmented Tab Switcher */}
      <div className="qros-admin-seg mb-2.5 flex w-full sm:mb-4">
        {[
          ['ITEMS', 'Món lẻ'],
          ['COMBOS', 'Combo'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onTabChange(value)}
            className={`flex-1 ${activeTab === value ? 'on' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'ITEMS' && (
        <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => onCategoryChange('ALL')}
            className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-extrabold transition-all active:scale-95 ${
              selectedCategory === 'ALL'
                ? 'border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white shadow-sm'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest)] hover:border-[var(--qros-forest)] dark:text-[var(--qros-ink)]'
            }`}
          >
            Tất cả
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(category.id)}
              className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-extrabold transition-all active:scale-95 ${
                selectedCategory === category.id
                  ? 'border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white shadow-sm'
                  : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest)] hover:border-[var(--qros-forest)] dark:text-[var(--qros-ink)]'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}
    </div>

    <div className="grid flex-1 grid-cols-1 content-start gap-2.5 overflow-y-auto p-3 custom-scrollbar min-[360px]:grid-cols-2 sm:gap-3 sm:p-4 lg:grid-cols-3">
      {catalogLoading ? (
        <div className="col-span-full flex h-52 items-center justify-center text-[var(--qros-muted)]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--qros-orange)]" />
          <span className="text-sm font-bold">Đang tải món...</span>
        </div>
      ) : (
        displayList.map((item) => {
          const available = item.available !== false;
          return (
            <button
              key={item.id}
              type="button"
              disabled={!available}
              onClick={() => onItemClick(item, activeTab === 'ITEMS' ? 'ITEM' : 'COMBO')}
              className={`flex min-h-[78px] flex-col justify-between rounded-[18px] border bg-[var(--qros-white)] p-3 text-left transition-all duration-200 sm:min-h-[90px] sm:rounded-[20px] sm:p-3.5 ${
                available
                  ? 'cursor-pointer border-[var(--qros-line)] hover:-translate-y-0.5 hover:border-[var(--qros-forest)] hover:shadow-md active:scale-95'
                  : 'cursor-not-allowed border-[var(--qros-line)]/50 opacity-55'
              }`}
            >
              <div className="text-[13px] font-extrabold leading-snug text-[var(--qros-ink)]">
                {item.name}
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold text-[var(--qros-orange)]">
                  {formatCurrency(item.price)}
                </span>
                {!available && (
                  <span className="rounded-full bg-[var(--qros-cream)] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--qros-muted)]">
                    {formatStatus('available', false).label}
                  </span>
                )}
              </div>
            </button>
          );
        })
      )}
      {!catalogLoading && displayList.length === 0 && (
        <div className="col-span-full flex h-52 items-center justify-center text-sm font-bold text-[var(--qros-muted)]">
          Không có món phù hợp
        </div>
      )}
    </div>
  </div>
);

export default AddItemCatalogPane;
