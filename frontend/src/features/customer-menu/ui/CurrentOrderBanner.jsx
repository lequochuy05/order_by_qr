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
      className="qros-menu-card flex min-h-[56px] w-full cursor-pointer items-center gap-[10px] rounded-[18px] border border-[#E8DFC8] bg-white px-[12px] py-[10px] text-left shadow-[0_2px_10px_rgba(23,72,42,0.06)] transition-transform active:scale-[0.99] dark:border-[#28563A] dark:bg-[#143521]"
    >
      <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[#17482A] text-[#C3D62F]">
        <ReceiptText size={18} strokeWidth={2.2} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-[6px] gap-y-[3px]">
          <p className="qros-menu-card-title shrink-0 text-[13.5px] font-bold leading-tight text-[#1C2A1B] dark:text-[#FBF5E6]">
            {formatOrderCode(order, { withNoun: true })}
          </p>
          <span
            className={`shrink-0 rounded-full border px-[7px] py-[2px] text-[10px] font-bold leading-none ${status.classes}`}
          >
            {status.label}
          </span>
        </div>

        <div className="qros-menu-info-cond mt-[4px] flex items-center gap-[4px] text-[11.5px] font-medium text-[#55624F] dark:text-[#B9C7B0]">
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
        <p className="qros-menu-card-price whitespace-nowrap text-[14px] font-bold leading-tight text-[#17482A] dark:text-[#C3D62F]">
          {formatCurrency(breakdown.finalAmount)}
        </p>
        {breakdown.discountAmount > 0 && (
          <p className="mt-[2px] whitespace-nowrap text-[10px] font-bold text-[#C4471A]">
            KM -{formatCurrency(breakdown.discountAmount)}
          </p>
        )}
        <ChevronRight
          className="ml-auto mt-[2px] text-[#55624F] dark:text-[#B9C7B0]"
          size={14}
        />
      </div>
    </button>
  );
};

export default CurrentOrderBanner;
