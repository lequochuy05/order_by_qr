import { ChevronRight, Clock3, ReceiptText } from 'lucide-react';

import { formatCurrency, formatItemCount, formatOrderCode } from '@shared/lib';
import { getOrderStatusMeta } from '@entities/order';
import { calculateSelfCheckoutBreakdown } from '@features/customer-menu/lib/selfCheckoutHelpers.js';

const countItems = (order) =>
  (order?.items || order?.orderItems || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );

const CurrentOrderBanner = ({
  order,
  activePromotion = null,
  restaurantSettings = null,
  onClick,
}) => {
  if (!order) return null;

  const status = getOrderStatusMeta(order.status);
  const itemCount = countItems(order);
  const breakdown = calculateSelfCheckoutBreakdown(
    order,
    null,
    activePromotion,
    null,
    restaurantSettings,
  );

  return (
    <button
      type="button"
      onClick={onClick}
      className="qros-menu-card flex min-h-[56px] w-full cursor-pointer items-center gap-[10px] rounded-[18px] border border-[var(--qros-line)] bg-white px-[12px] py-[10px] text-left shadow-[0_2px_10px_rgba(23,72,42,0.06)] transition-transform active:scale-[0.99] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
    >
      <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[var(--qros-forest)] text-[var(--qros-lime)]">
        <ReceiptText size={18} strokeWidth={2.2} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-[6px] gap-y-[3px]">
          <p className="qros-menu-card-title shrink-0 text-[13.5px] font-bold leading-tight text-[var(--qros-ink)]">
            {formatOrderCode(order, { withNoun: true })}
          </p>
          <span
            className={`shrink-0 rounded-full border px-[7px] py-[2px] text-[10px] font-bold leading-none ${status.classes}`}
          >
            {status.label}
          </span>
        </div>

        <div className="qros-menu-info-cond mt-[4px] flex items-center gap-[4px] text-[11.5px] font-medium text-[var(--qros-muted)]">
          <Clock3 size={11} className="shrink-0" />
          {status.helper && (
            <>
              <span className="truncate">{status.helper}</span>
              <span className="shrink-0">•</span>
            </>
          )}
          <span className="shrink-0 whitespace-nowrap">{formatItemCount(itemCount)}</span>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="qros-menu-card-price whitespace-nowrap text-[14px] font-bold leading-tight text-[var(--qros-forest-ink)]">
          {formatCurrency(breakdown.finalAmount)}
        </p>
        {breakdown.discountAmount > 0 && (
          <p className="mt-[2px] whitespace-nowrap text-[10px] font-bold text-[var(--qros-orange)]">
            Khuyến mãi -{formatCurrency(breakdown.discountAmount)}
          </p>
        )}
        <ChevronRight
          className="ml-auto mt-[2px] text-[var(--qros-muted)]"
          size={14}
        />
      </div>
    </button>
  );
};

export default CurrentOrderBanner;
