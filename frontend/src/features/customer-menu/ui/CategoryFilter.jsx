import { useTranslation } from '@shared/lib/i18n';

const CategoryFilter = ({ categories, selectedCategory, onSelectCategory, hasTopBanner = true }) => {
  const { t } = useTranslation('customerMenu');
  const chipBase =
    'qros-menu-lobster inline-flex h-[44px] min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full px-[20px] pb-[2px] text-[18px] leading-none whitespace-nowrap transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qros-forest)] focus-visible:ring-offset-2';

  return (
    <nav
      aria-label={t('categoriesNavLabel')}
      className={`relative z-[2] ${hasTopBanner ? 'mt-[17px]' : 'mt-[14px]'}`}
    >
      <div className="qros-menu-no-scrollbar flex items-center gap-[8px] overflow-x-auto pl-[18px] pr-[18px]">
        <button
          type="button"
          aria-pressed={selectedCategory === 'all'}
          onClick={() => onSelectCategory('all')}
          className={`${chipBase} ${
            selectedCategory === 'all'
              ? 'border border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white'
              : 'qros-menu-chip-inactive border border-[var(--qros-line)] bg-white text-[var(--qros-forest)]'
          }`}
        >
          {t('allCategories')}
        </button>

        {categories.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(category.id)}
              className={`${chipBase} ${
                isActive
                  ? 'border border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white'
                  : 'qros-menu-chip-inactive border border-[var(--qros-line)] bg-white text-[var(--qros-forest)]'
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryFilter;
