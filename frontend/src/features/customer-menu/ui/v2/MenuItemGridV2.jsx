import MenuCardV2 from './MenuCardV2.jsx';

const MenuItemGridV2 = ({ items, getCartItemQty, onAddToCart, onFly }) => (
  <section
    aria-labelledby="qros-v2-menu-heading"
    className="relative z-[2] mt-[26px] pl-[18px] pr-[24px]"
  >
    <div className="mb-[16px]">
      <h2
        id="qros-v2-menu-heading"
        className="qros-v2-condensed qros-v2-section-title text-[40px] uppercase leading-[1.02] text-[#17482A]"
      >
        DANH SÁCH MÓN
      </h2>
      <p className="qros-v2-lobster -mt-[2px] text-[24px] leading-[1.1] text-[#C4471A]">
        Tươi ngon mỗi ngày
      </p>
    </div>

    <div className="grid grid-cols-2 items-stretch gap-x-[12px] gap-y-[20px]">
      {items.map((item) => (
        <MenuCardV2
          key={item.id}
          variant="grid"
          item={item}
          quantity={getCartItemQty(item)}
          onAddToCart={(product, quantity, needsOptions) =>
            onAddToCart(product, quantity, false, needsOptions)
          }
          onFly={onFly}
        />
      ))}
    </div>

    {items.length === 0 && (
      <div className="mt-4 rounded-[18px] border border-[#E8DFC8] bg-white/80 py-10 text-center text-[13px] font-medium text-[#55624F]">
        Danh mục này hiện tại chưa có món.
      </div>
    )}
  </section>
);

export default MenuItemGridV2;
