import { formatCurrency, formatPercent } from '@shared/lib';

/**
 * Unified price breakdown summary for customer CartModal, CurrentOrderSheet,
 * and SelfCheckoutPanel.
 */
const OrderPriceBreakdown = ({
  subtotalAmount = 0,
  promotionLabel = '',
  promotionDiscountAmount = 0,
  voucherLabel = '',
  voucherDiscountAmount = 0,
  serviceChargePercent = 0,
  serviceChargeAmount = 0,
  taxPercent = 0,
  taxAmount = 0,
  finalAmount = 0,
  showBreakdown = true,
  subtotalLabel = 'Tạm tính',
  totalLabel = 'Tổng thanh toán',
  variant = 'sheet',
}) => {
  const isCard = variant === 'card';
  const isCart = variant === 'cart';
  const suffix = isCard ? ':' : '';

  const rows = (
    <div className={isCard ? 'space-y-2 text-[13px]' : isCart ? 'space-y-[8px]' : 'space-y-1.5 text-[14px]'}>
      <div
        className={`flex items-center justify-between ${
          isCart
            ? 'text-[16px] font-medium text-[var(--qros-ink)]'
            : 'text-[var(--qros-muted)]'
        }`}
      >
        <span>
          {subtotalLabel}
          {suffix}
        </span>
        <span
          className={
            isCart
              ? 'font-bold'
              : isCard
                ? 'font-bold text-[var(--qros-ink)]'
                : 'font-semibold text-[var(--qros-ink)]'
          }
        >
          {formatCurrency(subtotalAmount)}
        </span>
      </div>

      {promotionDiscountAmount > 0 && (
        <div
          className={`flex items-center justify-between gap-2 text-[var(--qros-orange)] ${
            isCart ? 'text-[15px] font-medium' : ''
          }`}
        >
          <span className={isCart ? 'truncate' : 'truncate font-semibold'}>
            {promotionLabel}
            {suffix}
          </span>
          <span className="shrink-0 font-bold">-{formatCurrency(promotionDiscountAmount)}</span>
        </div>
      )}

      {voucherDiscountAmount > 0 && (
        <div className="flex items-center justify-between gap-2 text-[var(--qros-forest-ink)]">
          <span className="truncate font-semibold">
            {voucherLabel}
            {suffix}
          </span>
          <span className="shrink-0 font-bold">-{formatCurrency(voucherDiscountAmount)}</span>
        </div>
      )}

      {serviceChargeAmount > 0 && (
        <div
          className={`flex items-center justify-between gap-2 text-[var(--qros-muted)] ${
            isCart ? 'text-[14px] font-medium' : ''
          }`}
        >
          <span>
            Phí dịch vụ
            {serviceChargePercent > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}
            {suffix}
          </span>
          <span
            className={`shrink-0 text-[var(--qros-ink)] ${
              isCard ? 'font-bold' : 'font-semibold'
            }`}
          >
            +{formatCurrency(serviceChargeAmount)}
          </span>
        </div>
      )}

      {taxAmount > 0 && (
        <div
          className={`flex items-center justify-between gap-2 text-[var(--qros-muted)] ${
            isCart ? 'text-[14px] font-medium' : ''
          }`}
        >
          <span>
            Thuế VAT{taxPercent > 0 ? ` (${formatPercent(taxPercent)})` : ''}
            {suffix}
          </span>
          <span
            className={`shrink-0 text-[var(--qros-ink)] ${
              isCard ? 'font-bold' : 'font-semibold'
            }`}
          >
            +{formatCurrency(taxAmount)}
          </span>
        </div>
      )}
    </div>
  );

  const totalRow = (
    <div
      className={`flex items-baseline justify-between ${
        showBreakdown || isCart ? 'border-t border-[var(--qros-line)] pt-2.5' : ''
      } ${isCart && showBreakdown ? '!pt-[10px]' : ''}`}
    >
      <span
        className={`font-bold uppercase text-[var(--qros-ink)] ${
          isCart ? 'text-[18px]' : isCard ? '' : 'text-[16px]'
        }`}
      >
        {totalLabel}
        {suffix}
      </span>
      <span
        className={`font-extrabold tabular-nums leading-none text-[var(--qros-forest-ink)] ${
          isCart ? 'text-[26px]' : isCard ? 'text-[22px]' : 'text-[24px]'
        }`}
      >
        {formatCurrency(showBreakdown ? finalAmount : subtotalAmount)}
      </span>
    </div>
  );

  if (isCard) {
    return (
      <div className="space-y-2 rounded-[18px] border border-[var(--qros-line)] bg-white p-[14px] text-[13px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]">
        {rows}
        {totalRow}
      </div>
    );
  }

  return (
    <div className={isCart ? 'space-y-[8px]' : 'space-y-3'}>
      {showBreakdown && rows}
      {totalRow}
    </div>
  );
};

export default OrderPriceBreakdown;
