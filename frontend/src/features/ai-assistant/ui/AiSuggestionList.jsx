import { useEffect, useRef, useState } from 'react';
import { Check, Plus, ShoppingBag, SlidersHorizontal, Utensils } from 'lucide-react';

import { formatCurrency } from '@shared/lib';
import { getQuickAddableSuggestions } from '@features/ai-assistant/lib/chatSuggestions.js';

const AiSuggestionList = ({ suggestions, copy, orderBridge, onCloseChat }) => {
  const [recentAddedKey, setRecentAddedKey] = useState(null);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
    },
    [],
  );

  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    return null;
  }

  const canOrder = Boolean(orderBridge?.onAddSuggestion);
  const orderingBlocked = Boolean(orderBridge?.orderingBlocked);
  const quickAddable = getQuickAddableSuggestions(suggestions);
  const cartItemCount = orderBridge?.cartItemCount || 0;

  const markRecentlyAdded = (key) => {
    setRecentAddedKey(key);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setRecentAddedKey(null), 1400);
  };

  const handleAddSingle = (item) => {
    if (!canOrder || orderingBlocked || !item.available) return;
    const added = orderBridge.onAddSuggestion(item);
    if (added !== false && !item.hasOptions) {
      markRecentlyAdded(`${item.type}:${item.id}`);
    }
  };

  const handleQuickAddAll = () => {
    if (!canOrder || orderingBlocked || quickAddable.length === 0) return;
    let addedAny = false;
    for (const item of quickAddable) {
      const ok = orderBridge.onAddSuggestion(item);
      if (ok !== false) addedAny = true;
    }
    if (addedAny) {
      markRecentlyAdded('ALL');
    }
  };

  const handleOpenCart = () => {
    onCloseChat?.();
    orderBridge?.onOpenCart?.();
  };

  return (
    <div className="mt-2.5 space-y-2">
      {orderingBlocked && orderBridge?.orderingBlockReason && (
        <div className="rounded-[14px] border border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--qros-danger-ink)]">
          {orderBridge.orderingBlockReason}
        </div>
      )}

      <div className="space-y-2">
        {suggestions.map((item) => {
          const itemKey = `${item.type}:${item.id}`;
          const inCartQty = orderBridge?.getSuggestionCartQty?.(item) || 0;
          const isJustAdded =
            recentAddedKey === itemKey || (recentAddedKey === 'ALL' && !item.hasOptions);
          const isDisabled = !canOrder || orderingBlocked || !item.available;

          return (
            <div
              key={itemKey}
              className="flex items-center gap-2.5 rounded-[18px] border border-[var(--qros-line)] bg-white p-2 shadow-xs dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[12px] bg-[var(--qros-cream)]">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--qros-forest-ink)]">
                    <Utensils size={16} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[12px] font-bold text-[var(--qros-ink)]">
                    {item.name}
                  </span>
                  {item.type === 'COMBO' && (
                    <span className="shrink-0 rounded-full bg-[var(--qros-lime)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--qros-forest)]">
                      {copy.comboLabel}
                    </span>
                  )}
                </div>

                {item.reason && (
                  <p className="mt-0.5 line-clamp-1 text-[10px] font-medium text-[var(--qros-muted)]">
                    {item.reason}
                  </p>
                )}

                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[12px] font-bold tabular-nums text-[var(--qros-forest-ink)]">
                    {formatCurrency(item.price)}
                  </span>
                  {item.quantity > 1 && (
                    <span className="rounded bg-[var(--qros-cream)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--qros-muted)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-muted)]">
                      x{item.quantity}
                    </span>
                  )}
                  {inCartQty > 0 && (
                    <span className="text-[10px] font-bold text-[var(--qros-orange)]">
                      • {copy.inCart}: {inCartQty}
                    </span>
                  )}
                </div>
              </div>

              {canOrder && (
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleAddSingle(item)}
                  className={`relative inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-transform active:scale-95 before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-[''] ${
                    isDisabled
                      ? 'cursor-not-allowed bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)]'
                      : isJustAdded
                        ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                        : item.hasOptions
                          ? 'bg-[var(--qros-forest)] text-white'
                          : 'bg-[var(--qros-orange)] text-white'
                  }`}
                >
                  {!item.available ? (
                    copy.soldOut
                  ) : isJustAdded ? (
                    <>
                      <Check size={12} />
                      <span>{copy.added}</span>
                    </>
                  ) : item.hasOptions ? (
                    <>
                      <SlidersHorizontal size={12} />
                      <span>{copy.chooseOptions}</span>
                    </>
                  ) : (
                    <>
                      <Plus size={12} />
                      <span>{copy.addToCart}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {canOrder && (quickAddable.length >= 2 || cartItemCount > 0) && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {quickAddable.length >= 2 && (
            <button
              type="button"
              disabled={orderingBlocked}
              onClick={handleQuickAddAll}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-forest)] bg-white px-3 py-1.5 text-[11px] font-bold text-[var(--qros-forest)] transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--qros-lime)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-lime)]"
            >
              {recentAddedKey === 'ALL' ? <Check size={12} /> : <Plus size={12} />}
              <span>
                {copy.addAllPrefix} {quickAddable.length} {copy.addAllSuffix}
              </span>
            </button>
          )}

          {cartItemCount > 0 && orderBridge?.onOpenCart && (
            <button
              type="button"
              onClick={handleOpenCart}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-3 py-1.5 text-[11px] font-bold text-[var(--qros-lime)] transition-transform active:scale-95"
            >
              <ShoppingBag size={12} />
              <span>
                {copy.viewCart} ({cartItemCount})
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AiSuggestionList;
