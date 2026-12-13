import { useRef, useState } from 'react';
import { Minus, Plus, UtensilsCrossed } from 'lucide-react';
import { formatCurrency, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const MenuCard = ({
  item,
  onAddToCart,
  quantity = 0,
  onFly,
  variant = 'grid',
  orderingDisabled = false,
}) => {
  const { t } = useTranslation('customerMenu');
  const cardRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  const available = item.available !== false;
  const blocked = !available || orderingDisabled;
  const hasOptions = Boolean(item.itemOptions && item.itemOptions.length > 0);
  const isRecommendation = variant === 'recommendation';

  const triggerAdd = () => {
    if (blocked) return;
    if (hasOptions) {
      onAddToCart(item, quantity + 1, true);
      return;
    }
    const imgEl = cardRef.current?.querySelector('img');
    if (onFly && imgEl) {
      onFly(imgEl.getBoundingClientRect(), item.img);
    }
    onAddToCart(item, quantity + 1, false);
  };

  const triggerDecrement = () => {
    if (orderingDisabled || quantity <= 0) return;
    onAddToCart(item, quantity - 1, false);
  };

  const renderThumbnail = (heightClass, radiusClass) => (
    <div
      className={`relative w-full shrink-0 overflow-hidden bg-[var(--qros-skeleton-bg)]/35 ${heightClass} ${radiusClass}`}
    >
      {item.img && !imgFailed ? (
        <img
          src={item.img}
          alt={item.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[var(--qros-muted)]/50">
          <UtensilsCrossed size={24} />
        </div>
      )}
      {!available && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--qros-ink)]/50">
          <span className="rounded-full bg-[var(--qros-soldout-bg)] px-3 py-1 text-[11px] font-bold uppercase text-[var(--qros-danger-ink)]">
            {t('soldOut')}
          </span>
        </div>
      )}
    </div>
  );

  if (isRecommendation) {
    return (
      <article
        ref={cardRef}
        className={`flex h-full w-[166px] shrink-0 flex-col ${available ? '' : 'opacity-75'}`}
      >
        {renderThumbnail('h-[125px]', 'rounded-t-[16px]')}

        <div className="qros-menu-rec-body flex flex-1 flex-col justify-between rounded-b-[20px] bg-[var(--qros-cream)] px-[12px] pt-[10px] pb-[12px]">
          <h3 className="qros-menu-card-title line-clamp-2 text-[15px] font-semibold leading-[18px] text-[var(--qros-ink)]">
            {item.name}
          </h3>

          <div className="mt-[12px] flex items-center justify-between gap-2">
            <span className="qros-menu-card-price text-[15px] font-extrabold tabular-nums leading-none text-[var(--qros-forest)]">
              {formatNumber(item.price)}
            </span>

            {!available ? (
              <span className="rounded-full bg-[var(--qros-soldout-bg)] px-2 py-1 text-[11px] font-bold text-[var(--qros-danger-ink)]">
                {t('soldOutShort')}
              </span>
            ) : orderingDisabled ? (
              <button
                type="button"
                disabled
                aria-label={hasOptions ? `Chọn tùy chọn ${item.name}` : `Thêm ${item.name}`}
                className="relative flex h-[30px] w-[30px] shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-[var(--qros-line)] text-[var(--qros-muted)] opacity-60"
              >
                <Plus size={16} strokeWidth={2.5} />
              </button>
            ) : quantity > 0 && !hasOptions ? (
              <div className="flex h-[30px] items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-1">
                <button
                  type="button"
                  onClick={triggerDecrement}
                  aria-label={`Giảm ${item.name}`}
                  className="relative flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full text-[var(--qros-forest-ink)] before:absolute before:-inset-[10px] before:content-['']"
                >
                  <Minus size={12} strokeWidth={2.5} />
                </button>
                <span className="min-w-[14px] text-center text-[12px] font-bold text-[var(--qros-ink)]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={triggerAdd}
                  aria-label={`Tăng ${item.name}`}
                  className="relative flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-white before:absolute before:-inset-[10px] before:content-['']"
                >
                  <Plus size={12} strokeWidth={2.5} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={triggerAdd}
                aria-label={hasOptions ? `Chọn tùy chọn ${item.name}` : `Thêm ${item.name}`}
                className="relative flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-white transition-transform active:scale-95 before:absolute before:-inset-[7px] before:content-['']"
              >
                <Plus size={16} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      className={`qros-menu-card flex h-full min-h-[260px] flex-col justify-between rounded-[20px] bg-white p-[8px] shadow-[0_2px_10px_rgba(23,72,42,0.05)] ${
        available ? '' : 'opacity-80'
      }`}
    >
      {renderThumbnail('h-[132px]', 'rounded-[12px]')}

      <div className="flex flex-1 flex-col justify-between px-[4px] pt-[8px] pb-[2px]">
        <h3 className="qros-menu-card-title line-clamp-2 min-h-[34px] text-[14px] font-semibold leading-[17px] text-[var(--qros-ink)]">
          {item.name}
        </h3>

        <div className="mt-[6px]">
          <p className="qros-menu-card-price text-[15px] font-extrabold tabular-nums leading-tight text-[var(--qros-forest)]">
            {formatCurrency(item.price)}
          </p>

          <div className="mt-[8px]">
            {!available ? (
              <button
                type="button"
                disabled
                className="relative flex h-[32px] w-full cursor-not-allowed items-center justify-center rounded-full bg-[var(--qros-soldout-bg)] text-[13px] font-bold text-[var(--qros-danger-ink)] before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
              >
                {t('soldOut')}
              </button>
            ) : orderingDisabled ? (
              <button
                type="button"
                disabled
                aria-label={hasOptions ? `Chọn tùy chọn ${item.name}` : `Thêm ${item.name}`}
                className="relative flex h-[32px] w-full cursor-not-allowed items-center justify-center rounded-full bg-[var(--qros-line)] text-[13px] font-bold text-[var(--qros-muted)] opacity-75 before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
              >
                {t('orderingDisabled')}
              </button>
            ) : hasOptions ? (
              <button
                type="button"
                onClick={triggerAdd}
                aria-label={`Chọn tùy chọn ${item.name}`}
                className="relative flex h-[32px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--qros-forest)] text-[13px] font-bold text-white transition-transform active:scale-95 before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
              >
                {t('options')}
              </button>
            ) : quantity > 0 ? (
              <div className="qros-menu-stepper flex h-[32px] w-full items-center justify-between rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-1">
                <button
                  type="button"
                  onClick={triggerDecrement}
                  aria-label={`Giảm ${item.name}`}
                  className="relative flex h-[26px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-white)] text-[var(--qros-forest-ink)] shadow-xs before:absolute before:-inset-[9px] before:content-['']"
                >
                  <Minus size={13} strokeWidth={2.5} />
                </button>
                <span className="text-[13px] font-extrabold tabular-nums text-[var(--qros-forest-ink)]">{quantity}</span>
                <button
                  type="button"
                  onClick={triggerAdd}
                  aria-label={`Tăng ${item.name}`}
                  className="relative flex h-[26px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-white before:absolute before:-inset-[9px] before:content-['']"
                >
                  <Plus size={13} strokeWidth={2.5} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={triggerAdd}
                aria-label={`Thêm ${item.name}`}
                className="relative flex h-[32px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-[13px] font-bold text-white transition-transform active:scale-95 before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
              >
                {t('add')}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default MenuCard;
