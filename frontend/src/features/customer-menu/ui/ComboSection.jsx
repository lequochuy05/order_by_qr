import { useTranslation } from '@shared/lib/i18n';
import ComboCard from './ComboCard.jsx';

const ComboSection = ({ combos, cart, onAddToCart, onFly, orderingDisabled = false }) => {
  const { t } = useTranslation('customerMenu');
  if (!combos || combos.length === 0) return null;

  const isSingle = combos.length === 1;

  return (
    <section aria-labelledby="qros-menu-combo-heading" className="relative z-[2] mt-[24px]">
      <div className="mb-[14px] px-[18px]">
        <h2
          id="qros-menu-combo-heading"
          className="qros-menu-condensed qros-menu-section-title text-[36px] uppercase leading-[1.02] text-[var(--qros-forest)]"
        >
          {t('comboHeading')}
        </h2>
        <p className="qros-menu-lobster -mt-[2px] text-[26px] leading-[1.1] text-[var(--qros-orange)]">
          {t('comboSubtitle')}
        </p>
      </div>

      <div
        className={
          isSingle
            ? 'px-[18px]'
            : 'qros-menu-no-scrollbar flex items-stretch gap-[12px] overflow-x-auto px-[18px] pb-1'
        }
      >
        {combos.map((combo) => (
          <ComboCard
            key={combo.id}
            combo={combo}
            isSingle={isSingle}
            quantity={cart.combos[combo.id]?.qty || 0}
            onAddToCart={(item, quantity) => onAddToCart(item, quantity, true)}
            onFly={onFly}
            orderingDisabled={orderingDisabled}
          />
        ))}
      </div>
    </section>
  );
};

export default ComboSection;
