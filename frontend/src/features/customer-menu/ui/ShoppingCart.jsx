import { forwardRef, useEffect, useRef, useState } from 'react';
import { ShoppingCart as ShoppingCartIcon } from 'lucide-react';
import { formatCurrency } from '@shared/lib';

const ShoppingCart = forwardRef(({ cart, onOpenCart }, ref) => {
  const [bumping, setBumping] = useState(false);
  const prevTotal = useRef(0);

  const totalItems =
    Object.values(cart.items || {}).reduce((sum, item) => sum + item.qty, 0) +
    Object.values(cart.combos || {}).reduce((sum, combo) => sum + combo.qty, 0);

  const cartAmount =
    Object.values(cart.items || {}).reduce((sum, item) => sum + item.qty * item.price, 0) +
    Object.values(cart.combos || {}).reduce((sum, combo) => sum + combo.qty * combo.price, 0);

  useEffect(() => {
    if (totalItems > prevTotal.current && prevTotal.current > 0) {
      const startTimer = setTimeout(() => setBumping(true), 0);
      const stopTimer = setTimeout(() => setBumping(false), 300);
      prevTotal.current = totalItems;
      return () => {
        clearTimeout(startTimer);
        clearTimeout(stopTimer);
      };
    }
    prevTotal.current = totalItems;
  }, [totalItems]);

  if (totalItems === 0) return null;

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-x-0 z-50 px-[18px]"
      style={{ bottom: 'calc(16px + var(--safe-area-inset-bottom))' }}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className={`pointer-events-auto mx-auto flex min-h-[52px] w-full max-w-[394px] cursor-pointer items-center justify-between rounded-full bg-[var(--qros-forest)] px-4 py-3 text-white shadow-[0_12px_28px_rgba(23,72,42,0.32)] transition-transform active:scale-95 ${
          bumping ? 'animate-cart-bump' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="relative flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[var(--qros-orange)]">
            <ShoppingCartIcon size={17} />
            <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--qros-lime)] px-1 text-[10px] font-bold text-[var(--qros-forest)]">
              {totalItems}
            </span>
          </div>
          <span className="text-[13px] font-bold uppercase tracking-wide">
            Xem giỏ · {totalItems} món
          </span>
        </div>

        <span className="text-[16px] font-extrabold tabular-nums text-[var(--qros-lime)]">{formatCurrency(cartAmount)}</span>
      </button>
    </div>
  );
});

export default ShoppingCart;
ShoppingCart.displayName = 'ShoppingCart';
