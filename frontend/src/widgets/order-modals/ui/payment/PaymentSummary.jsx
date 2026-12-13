import { formatCurrency, formatPercent } from '@shared/lib';

const PaymentSummary = ({
  subtotalAmount,
  discountAmount,
  discountPromotion = 0,
  voucherDiscountAmount,
  serviceChargePercent = 0,
  serviceChargeAmount = 0,
  taxPercent = 0,
  taxAmount = 0,
  finalAmount,
}) => {
  const promoDiscount = Math.max(0, Number(discountPromotion || 0));
  const resolvedVoucherDiscount =
    voucherDiscountAmount != null
      ? Math.max(0, Number(voucherDiscountAmount))
      : Math.max(0, Number(discountAmount || 0) - promoDiscount);
  const serviceCharge = Math.max(0, Number(serviceChargeAmount || 0));
  const tax = Math.max(0, Number(taxAmount || 0));

  return (
    <div className="space-y-2.5">
      <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
        Chi tiết hóa đơn
      </label>
      <div className="space-y-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-5 shadow-sm">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-[var(--qros-muted)]">Tạm tính:</span>
          <span className="font-mono font-bold text-[var(--qros-ink)]">
            {formatCurrency(subtotalAmount)}
          </span>
        </div>
        {promoDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-[var(--qros-forest-ink)]">
              Khuyến mãi khung giờ:
            </span>
            <span className="font-mono font-bold text-[var(--qros-forest-ink)]">
              -{formatCurrency(promoDiscount)}
            </span>
          </div>
        )}
        {resolvedVoucherDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-[var(--qros-forest-ink)]">
              Giảm giá voucher:
            </span>
            <span className="font-mono font-bold text-[var(--qros-forest-ink)]">
              -{formatCurrency(resolvedVoucherDiscount)}
            </span>
          </div>
        )}
        {serviceCharge > 0 && (
          <div className="flex justify-between text-sm">
            <span className="font-medium text-[var(--qros-muted)]">
              Phí dịch vụ
              {Number(serviceChargePercent) > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}:
            </span>
            <span className="font-mono font-bold text-[var(--qros-ink)]">
              +{formatCurrency(serviceCharge)}
            </span>
          </div>
        )}
        {tax > 0 && (
          <div className="flex justify-between text-sm">
            <span className="font-medium text-[var(--qros-muted)]">
              Thuế VAT{Number(taxPercent) > 0 ? ` (${formatPercent(taxPercent)})` : ''}:
            </span>
            <span className="font-mono font-bold text-[var(--qros-ink)]">
              +{formatCurrency(tax)}
            </span>
          </div>
        )}
        <div className="mt-1 flex items-center justify-between border-t border-dashed border-[var(--qros-line)] pt-3">
          <span className="font-extrabold text-[var(--qros-ink)]">Cần thanh toán:</span>
          <span className="font-mono text-2xl font-black tracking-tight text-[var(--qros-orange)]">
            {formatCurrency(finalAmount)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;
