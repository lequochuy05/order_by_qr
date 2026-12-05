import MenuCardV2 from './MenuCardV2.jsx';

const TIME_SUBTITLE_MAP = {
  Sáng: 'Buổi sáng',
  Trưa: 'Buổi trưa',
  Chiều: 'Buổi chiều',
  Tối: 'Buổi tối',
};

const RecommendationSectionV2 = ({
  recommendations,
  selectedCategory,
  timeContext,
  getCartItemQty,
  onAddToCart,
  onFly,
}) => {
  if (!recommendations || recommendations.length === 0 || selectedCategory !== 'all') {
    return null;
  }

  const subtitle = TIME_SUBTITLE_MAP[timeContext] || 'Hôm nay';

  return (
    <section
      aria-labelledby="qros-v2-rec-heading"
      className="relative mt-[26px] py-[22px]"
    >
      {/* Background band sits at z-0 below the single page-wide FoodPatternBackground (z-[1]) so pattern icons never misalign or double at the edges */}
      <div
        className="qros-v2-rec-band pointer-events-none absolute inset-0 z-0 bg-white"
        aria-hidden="true"
      />

      <div className="relative z-[2] mb-[14px] px-[18px]">
        <h2
          id="qros-v2-rec-heading"
          className="qros-v2-condensed qros-v2-section-title text-[30px] uppercase leading-[1.04] text-[#17482A]"
        >
          GỢI Ý CHO BẠN
        </h2>
        <p className="qros-v2-lobster -mt-[1px] text-[24px] leading-[1.1] text-[#C4471A]">
          {subtitle}
        </p>
      </div>

      <div className="qros-v2-no-scrollbar relative z-[2] flex items-stretch gap-[15px] overflow-x-auto px-[18px] pb-1">
        {recommendations.map((item) => (
          <MenuCardV2
            key={item.id}
            variant="recommendation"
            item={item}
            quantity={getCartItemQty(item)}
            onAddToCart={(product, quantity, needsOptions) =>
              onAddToCart(product, quantity, false, needsOptions)
            }
            onFly={onFly}
          />
        ))}
      </div>
    </section>
  );
};

export default RecommendationSectionV2;
