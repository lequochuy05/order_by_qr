const CategoryFilterV2 = ({ categories, selectedCategory, onSelectCategory, hasTopBanner = true }) => {
  const chipBase =
    'qros-v2-lobster inline-flex h-[44px] min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full px-[20px] pb-[2px] text-[18px] leading-none whitespace-nowrap transition-all active:scale-95';

  return (
    <nav
      aria-label="Danh mục món"
      className={`relative z-[2] ${hasTopBanner ? 'mt-[17px]' : 'mt-[20px]'}`}
    >
      <div className="qros-v2-no-scrollbar flex items-center gap-[8px] overflow-x-auto pl-[18px] pr-[18px]">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`${chipBase} ${
            selectedCategory === 'all'
              ? 'border border-[#C4471A] bg-[#C4471A] text-white'
              : 'qros-v2-chip-inactive border border-[#E8DFC8] bg-white text-[#17482A]'
          }`}
        >
          Tất cả
        </button>

        {categories.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`${chipBase} ${
                isActive
                  ? 'border border-[#C4471A] bg-[#C4471A] text-white'
                  : 'qros-v2-chip-inactive border border-[#E8DFC8] bg-white text-[#17482A]'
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

export default CategoryFilterV2;
