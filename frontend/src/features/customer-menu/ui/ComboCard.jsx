import { useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { formatCurrency } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const ComboCard = ({
  combo,
  onAddToCart,
  quantity = 0,
  onFly,
  isSingle = false,
  orderingDisabled = false,
}) => {
  const { t } = useTranslation('customerMenu');
  const cardRef = useRef(null);
  const available = combo.available !== false;
  const blocked = !available || orderingDisabled;

  const handlePlus = () => {
    if (blocked) return;
    if (onFly) {
      const rect = cardRef.current?.getBoundingClientRect();
      if (rect) onFly(rect, combo.img);
    }
    onAddToCart(combo, quantity + 1);
  };

  return (
    <article
      ref={cardRef}
      className={`flex h-full min-h-[250px] flex-col justify-between rounded-[20px] bg-[var(--qros-forest)] p-[20px] text-white ${
        isSingle ? 'w-full' : 'w-[min(354px,calc(100vw-36px))] shrink-0'
      }`}
    >
      <div>
        <div className="mb-[12px] flex items-center gap-2">
          {!available ? (
            <span className="inline-flex items-center rounded-full bg-[var(--qros-soldout-bg)] px-[12px] py-[4px] text-[12px] font-bold uppercase tracking-[0.02em] text-[var(--qros-danger-ink)]">
              {t('soldOut')}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[var(--qros-lime)] px-[12px] py-[4px] text-[12px] font-bold uppercase tracking-[0.02em] text-[var(--qros-forest)]">
              COMBO
            </span>
          )}
        </div>

        <h3 className="qros-menu-condensed text-[22px] leading-[1.18] text-white">
          {combo.name}
        </h3>
        <p className="mt-[8px] line-clamp-3 text-[14px] font-normal leading-[17px] text-white/90">
          {combo.description?.trim() || t('comboDefaultDesc')}
        </p>
      </div>

      <div className="mt-[18px] flex items-end justify-between gap-3">
        <span className="whitespace-nowrap text-[26px] font-extrabold tabular-nums leading-none text-white">
          {formatCurrency(combo.price)}
        </span>

        {blocked ? (
          <button
            type="button"
            disabled
            aria-label={!available ? t('soldOut') : t('orderingDisabled')}
            className="inline-flex h-[48px] min-w-[84px] shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-[var(--color-brand-primary-light)] px-4 text-[14px] font-semibold text-[var(--color-text-muted,#55624F)] opacity-75"
          >
            {!available ? t('soldOut') : t('orderingDisabled')}
          </button>
        ) : quantity > 0 ? (
          <div className="inline-flex h-[48px] shrink-0 items-center gap-1 rounded-full bg-[var(--color-brand-primary-light)] px-1.5 text-[var(--qros-forest)]">
            <button
              type="button"
              onClick={() => onAddToCart(combo, quantity - 1)}
              aria-label={`Giảm ${combo.name}`}
              className="flex h-[44px] w-[36px] cursor-pointer items-center justify-center rounded-full text-[var(--qros-forest)] transition-colors active:scale-95"
            >
              <Minus size={16} strokeWidth={2.5} />
            </button>
            <span className="min-w-[20px] text-center text-[14px] font-bold">{quantity}</span>
            <button
              type="button"
              onClick={handlePlus}
              aria-label={`Tăng ${combo.name}`}
              className="flex h-[44px] w-[36px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-white transition-transform active:scale-95"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handlePlus}
            aria-label={`Thêm ${combo.name}`}
            className="inline-flex h-[48px] min-w-[84px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] px-5 text-[14px] font-bold text-white transition-transform active:scale-95"
          >
            {t('add')}
          </button>
        )}
      </div>
    </article>
  );
};

export default ComboCard;
