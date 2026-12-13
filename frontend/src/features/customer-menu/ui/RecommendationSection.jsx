import { useTranslation } from '@shared/lib/i18n';
import MenuCard from './MenuCard.jsx';

const TIME_SUBTITLE_MAP_VI = {
  Sáng: 'Buổi sáng',
  Trưa: 'Buổi trưa',
  Chiều: 'Buổi chiều',
  Tối: 'Buổi tối',
};

const TIME_SUBTITLE_MAP_EN = {
  Sáng: 'Morning picks',
  Trưa: 'Lunch picks',
  Chiều: 'Afternoon picks',
  Tối: 'Evening picks',
};

const RecommendationSection = ({
  recommendations,
  selectedCategory,
  timeContext,
  getCartItemQty,
  onAddToCart,
  onFly,
  orderingDisabled = false,
}) => {
  const { t, isEn } = useTranslation('customerMenu');
  if (!recommendations || recommendations.length === 0 || selectedCategory !== 'all') {
    return null;
  }

  const subtitleMap = isEn ? TIME_SUBTITLE_MAP_EN : TIME_SUBTITLE_MAP_VI;
  const subtitle = subtitleMap[timeContext] || t('recommendedToday');

  return (
    <section
      aria-labelledby="qros-menu-rec-heading"
      className="relative mt-[26px] py-[22px]"
    >
      {/* Background band sits at z-0 below the single page-wide FoodPatternBackground (z-[1]) so pattern icons never misalign or double at the edges */}
      <div
        className="qros-menu-rec-band pointer-events-none absolute inset-0 z-0 bg-white"
        aria-hidden="true"
      />

      <div className="relative z-[2] mb-[14px] px-[18px]">
        <h2
          id="qros-menu-rec-heading"
          className="qros-menu-condensed qros-menu-section-title text-[30px] uppercase leading-[1.04] text-[var(--qros-forest)]"
        >
          {t('recommendedHeading')}
        </h2>
        <p className="qros-menu-lobster -mt-[1px] text-[24px] leading-[1.1] text-[var(--qros-orange)]">
          {subtitle}
        </p>
      </div>

      <div className="qros-menu-no-scrollbar relative z-[2] flex items-stretch gap-[15px] overflow-x-auto px-[18px] pb-1">
        {recommendations.map((item) => (
          <MenuCard
            key={item.id}
            variant="recommendation"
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
    </section>
  );
};

export default RecommendationSection;
