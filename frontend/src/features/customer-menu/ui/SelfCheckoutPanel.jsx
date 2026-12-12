import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  QrCode,
  RefreshCw,
  Tag,
  X,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { formatCurrency, formatPaymentMethod, formatPercent } from '@shared/lib';
import { PAYMENT_METHODS, PayosCountdown } from '@entities/payment';
import OrderPriceBreakdown from './OrderPriceBreakdown.jsx';

const SelfCheckoutPanel = ({
  order,
  checkout,
  onBack,
  onRequestStaffPayment,
  isAwaitingStaffPayment,
  requestingStaff,
}) => {
  const {
    voucherCode,
    appliedVoucher,
    voucherLoading,
    voucherError,
    voucherRequiresApply,
    summary,
    unfinishedItems,
    canCreateQr,
    payosData,
    payosStatus,
    payosLoading,
    payosError,
    handleVoucherInputChange,
    handleApplyVoucher,
    handleClearVoucher,
    handleCreateQr,
    handleCancelQr,
    handlePayosExpired,
  } = checkout;

  const isLockedWithActiveQr = payosStatus === 'waiting' || payosStatus === 'success';

  return (
    <div className="space-y-[14px]">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          disabled={payosStatus === 'waiting' || payosLoading}
          className="relative inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[13px] font-bold text-[var(--qros-forest)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 before:absolute before:-inset-y-[4px] before:-inset-x-[6px] before:content-[''] dark:text-[var(--qros-lime)]"
        >
          <ArrowLeft size={15} />
          Xem lại danh sách món
        </button>

        <span className="rounded-full bg-[var(--qros-forest)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--qros-lime)]">
          {formatPaymentMethod(PAYMENT_METHODS.PAYOS)}
        </span>
      </div>

      {/* Voucher box */}
      {payosStatus !== 'success' && (
        <div className="space-y-2 rounded-[18px] border border-[var(--qros-line)] bg-white p-[14px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--qros-muted)]">
            Mã giảm giá (Voucher)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
              />
              <input
                type="text"
                disabled={isLockedWithActiveQr || voucherLoading}
                placeholder="NHẬP MÃ GIẢM GIÁ"
                value={voucherCode}
                onChange={(e) => handleVoucherInputChange(e.target.value.toUpperCase())}
                className="h-[44px] w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/50 pl-9 pr-8 text-[12px] font-bold uppercase text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/60 focus:border-[var(--qros-forest)] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-ink)] dark:focus:border-[var(--qros-lime)]"
              />
              {voucherCode && !isLockedWithActiveQr && (
                <button
                  type="button"
                  onClick={handleClearVoucher}
                  aria-label="Xóa mã giảm giá"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--qros-muted)] hover:text-[var(--qros-ink)] before:absolute before:-inset-[10px] before:content-[''] dark:text-[var(--qros-muted)]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleApplyVoucher}
              disabled={isLockedWithActiveQr || voucherLoading || !voucherCode.trim()}
              className="h-[44px] shrink-0 cursor-pointer rounded-[12px] bg-[var(--qros-orange)] px-4 text-[12px] font-bold text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {voucherLoading ? <Loader2 size={15} className="animate-spin" /> : 'Áp dụng'}
            </button>
          </div>
          {voucherError && <p className="text-[12px] font-semibold text-[var(--qros-orange)]">{voucherError}</p>}
          {voucherRequiresApply && !voucherError && (
            <p className="text-[12px] font-semibold text-[var(--qros-orange)]">
              Vui lòng bấm &quot;Áp dụng&quot; để kiểm tra mã giảm giá.
            </p>
          )}
          {appliedVoucher?.applicable && !voucherRequiresApply && (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--qros-forest-ink)]">
              <CheckCircle2 size={13} /> Đã áp dụng {appliedVoucher.code}: -
              {formatCurrency(
                summary.voucherDiscountAmount || appliedVoucher.appliedDiscountAmount,
              )}
            </p>
          )}
        </div>
      )}

      <OrderPriceBreakdown
        variant="card"
        showBreakdown
        subtotalLabel="Tạm tính"
        subtotalAmount={summary.subtotalAmount}
        promotionDiscountAmount={summary.promotionDiscountAmount}
        promotionLabel={`Khuyến mãi ${
          summary.promotionName
            ? `(${summary.promotionName}${summary.promotionPercent ? ` -${formatPercent(summary.promotionPercent)}` : ''})`
            : 'tự động'
        }`}
        voucherDiscountAmount={summary.voucherDiscountAmount}
        voucherLabel={`Voucher${
          appliedVoucher?.code
            ? ` (${appliedVoucher.code})`
            : order?.voucherCode
              ? ` (${order.voucherCode})`
              : ''
        }`}
        serviceChargePercent={summary.serviceChargePercent}
        serviceChargeAmount={summary.serviceChargeAmount}
        taxPercent={summary.taxPercent}
        taxAmount={summary.taxAmount}
        totalLabel="Cần thanh toán"
        finalAmount={summary.finalAmount}
      />

      {/* Kitchen unfinished warning if applicable */}
      {(unfinishedItems || !canCreateQr) && (
        <div className="flex items-start gap-2 rounded-[16px] border border-[var(--qros-orange)]/30 bg-[var(--qros-soldout-bg)] p-3.5 text-[12px] font-semibold text-[var(--qros-danger-ink)]">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>
            Bếp vẫn còn món đang chế biến. Bạn có thể thanh toán hoặc yêu cầu tính tiền ngay khi các
            món hoàn tất.
          </span>
        </div>
      )}

      {/* PayOS QR Area */}
      {(payosStatus === 'idle' || payosStatus === 'error') && (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleCreateQr}
            disabled={payosLoading || !canCreateQr || voucherRequiresApply}
            className="qros-menu-condensed flex h-[52px] min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qros-forest)] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--qros-line)] disabled:text-[var(--qros-muted)]"
          >
            {payosLoading ? <Loader2 size={18} className="animate-spin" /> : <QrCode size={18} />}
            {summary.finalAmount === 0 ? 'Xác nhận thanh toán 0 VND' : 'Tạo mã VietQR thanh toán'}
          </button>
          {payosError && (
            <p className="text-center text-[12px] font-semibold text-[var(--qros-orange)]">{payosError}</p>
          )}
        </div>
      )}

      {(payosStatus === 'waiting' || payosStatus === 'expired') && payosData && (
        <div className="relative space-y-3 overflow-hidden rounded-[22px] border-[2px] border-dashed border-[var(--qros-orange)] bg-white p-5 text-center dark:bg-[var(--qros-white)]">
          {payosStatus === 'expired' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[var(--qros-cream)]/95 p-4 backdrop-blur-[2px] dark:bg-[var(--qros-cream)]/95">
              <XCircle size={32} className="mb-2 text-[var(--qros-orange)]" />
              <p className="text-[14px] font-bold text-[var(--qros-orange)]">Mã VietQR đã hết hạn</p>
              <p className="mb-4 mt-1 text-[12px] text-[var(--qros-muted)]">
                Vui lòng tạo mã mới để tiếp tục thanh toán
              </p>
              <button
                type="button"
                onClick={handleCreateQr}
                disabled={payosLoading}
                className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[var(--qros-orange)] px-5 text-[13px] font-bold text-white transition-transform active:scale-95"
              >
                {payosLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}
                Tạo mã mới
              </button>
            </div>
          )}

          <div className="flex justify-center">
            <div className="rounded-[18px] border border-[var(--qros-line)] bg-white p-3 shadow-xs">
              <QRCodeSVG value={payosData.qrCode} size={196} level="H" includeMargin />
            </div>
          </div>

          <div className="mx-auto max-w-xs space-y-1.5 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-2.5 dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[var(--qros-muted)]">
                Số tiền thanh toán:
              </span>
              <span className="text-[16px] font-bold text-[var(--qros-forest-ink)]">
                {formatCurrency(summary.finalAmount)}
              </span>
            </div>
            {summary.discountAmount > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-dashed border-[var(--qros-line)] pt-1.5 text-[11px] font-bold text-[var(--qros-forest)] dark:border-[var(--qros-line)] dark:text-[var(--qros-lime)]">
                <span>Đã giảm -{formatCurrency(summary.discountAmount)}</span>
                {summary.promotionDiscountAmount > 0 && (
                  <span className="rounded-full bg-[var(--qros-soldout-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--qros-danger-ink)]">
                    Khuyến mãi -{formatCurrency(summary.promotionDiscountAmount)}
                  </span>
                )}
                {summary.voucherDiscountAmount > 0 && (
                  <span className="rounded-full bg-[var(--qros-lime)] px-2 py-0.5 text-[10px] font-bold text-[var(--qros-forest)]">
                    Voucher -{formatCurrency(summary.voucherDiscountAmount)}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center">
            <PayosCountdown
              expiresAt={payosData.expiresAt}
              active={payosStatus === 'waiting'}
              onExpire={handlePayosExpired}
            />
          </div>

          <p className="text-[12px] font-semibold text-[var(--qros-muted)]">
            Mở ứng dụng ngân hàng và quét mã VietQR để hoàn tất thanh toán.
          </p>

          <button
            type="button"
            onClick={handleCancelQr}
            disabled={payosLoading}
            className="relative mx-auto inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-[12px] font-bold text-[var(--qros-orange)] transition hover:opacity-80 disabled:opacity-50 before:absolute before:-inset-[6px] before:content-['']"
          >
            <XCircle size={14} /> Hủy mã / Đổi voucher
          </button>
        </div>
      )}

      {payosStatus === 'success' && (
        <div className="space-y-2 rounded-[20px] border border-[var(--qros-forest)]/30 bg-white py-6 text-center dark:border-[var(--qros-lime)]/40 dark:bg-[var(--qros-white)]">
          <CheckCircle2 size={40} className="mx-auto text-[var(--qros-forest-ink)]" />
          <h4 className="text-[16px] font-bold text-[var(--qros-forest-ink)]">
            Thanh toán thành công!
          </h4>
          <p className="text-[12px] text-[var(--qros-muted)]">
            Cảm ơn quý khách đã sử dụng dịch vụ.
          </p>
        </div>
      )}

      {/* Optional fallback to call staff / cash */}
      {payosStatus !== 'waiting' && payosStatus !== 'success' && !isAwaitingStaffPayment && (
        <button
          type="button"
          onClick={onRequestStaffPayment}
          disabled={requestingStaff || (unfinishedItems && !canCreateQr)}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-white text-[13px] font-bold text-[var(--qros-forest)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)]"
        >
          {requestingStaff ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <CreditCard size={15} />
          )}
          Gọi nhân viên hỗ trợ / Thanh toán tiền mặt
        </button>
      )}
    </div>
  );
};

export default SelfCheckoutPanel;
