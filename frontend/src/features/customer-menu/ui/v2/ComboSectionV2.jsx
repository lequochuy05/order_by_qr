import ComboCardV2 from './ComboCardV2.jsx';

const ComboSectionV2 = ({ combos, cart, onAddToCart, onFly }) => {
  if (!combos || combos.length === 0) return null;

  const isSingle = combos.length === 1;

  return (
    <section aria-labelledby="qros-v2-combo-heading" className="relative z-[2] mt-[24px]">
      <div className="mb-[14px] px-[18px]">
        <h2
          id="qros-v2-combo-heading"
          className="qros-v2-condensed qros-v2-section-title text-[36px] uppercase leading-[1.02] text-[#17482A]"
        >
          COMBO TIẾT KIỆM
        </h2>
        <p className="qros-v2-lobster -mt-[2px] text-[26px] leading-[1.1] text-[#C4471A]">
          Ăn cùng nhau
        </p>
      </div>

      <div
        className={
          isSingle
            ? 'px-[18px]'
            : 'qros-v2-no-scrollbar flex items-stretch gap-[12px] overflow-x-auto px-[18px] pb-1'
        }
      >
        {combos.map((combo) => (
          <ComboCardV2
            key={combo.id}
            combo={combo}
            isSingle={isSingle}
            quantity={cart.combos[combo.id]?.qty || 0}
            onAddToCart={(item, quantity) => onAddToCart(item, quantity, true)}
            onFly={onFly}
          />
        ))}
      </div>
    </section>
  );
};

export default ComboSectionV2;
