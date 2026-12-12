import { UtensilsCrossed } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';
import MenuCard from './MenuCard.jsx';

const MenuItemGrid = ({
  items,
  getCartItemQty,
  onAddToCart,
  onFly,
  orderingDisabled = false,
  isFiltering = false,
  isSearching = false,
  onClearFilters,
}) => {
  const { t } = useTranslation('customerMenu');

  return (
    <section
      aria-labelledby="qros-menu-heading"
      className="relative z-[2] mt-[26px] pl-[18px] pr-[24px]"
    >
      <div className="mb-[16px]">
        <h2
          id="qros-menu-heading"
          className="qros-menu-condensed qros-menu-section-title text-[40px] uppercase leading-[1.02] text-[var(--qros-forest)]"
        >
          {t('menuHeading')}
        </h2>
        <p className="qros-menu-lobster -mt-[2px] text-[24px] leading-[1.1] text-[var(--qros-orange)]">
          {t('menuSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-2 items-stretch gap-x-[12px] gap-y-[20px]">
        {items.map((item) => (
          <MenuCard
            key={item.id}
            variant="grid"
            item={item}
            quantity={getCartItemQty(item)}
            onAddToCart={(product, quantity, needsOptions) =>
              onAddToCart(product, quantity, false, needsOptions)
            }
            onFly={onFly}
            orderingDisabled={orderingDisabled}
          />
        ))}
      </div>

      {items.length === 0 && (
        <div
          data-testid="menu-empty-state"
          className="mt-4 flex flex-col items-center rounded-[18px] border border-[var(--qros-line)] bg-white/90 px-4 py-10 text-center text-[13px] font-medium text-[var(--qros-muted)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-muted)]"
        >
          <UtensilsCrossed size={28} className="mb-2 text-[var(--qros-forest-ink)]/60" />
          <p>{isSearching ? t('emptySearch') : t('emptyCategory')}</p>
          {isFiltering && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              data-testid="clear-menu-filters-btn"
              className="mt-4 inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] px-5 py-2 text-[12px] font-bold uppercase tracking-wide text-white transition-transform active:scale-95"
            >
              {t('clearFilter')}
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default MenuItemGrid;
