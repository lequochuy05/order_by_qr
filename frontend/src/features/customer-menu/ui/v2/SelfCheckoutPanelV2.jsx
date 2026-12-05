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

const SelfCheckoutPanelV2 = ({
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
          className="relative inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[13px] font-bold text-[#17482A] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 before:absolute before:-inset-y-[4px] before:-inset-x-[6px] before:content-[''] dark:text-[#C3D62F]"
        >
          <ArrowLeft size={15} />
          Xem lại danh sách món
        </button>

        <span className="rounded-full bg-[#17482A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C3D62F]">
          {formatPaymentMethod(PAYMENT_METHODS.PAYOS)}
        </span>
      </div>

      {/* Voucher box */}
      {payosStatus !== 'success' && (
        <div className="space-y-2 rounded-[18px] border border-[#E8DFC8] bg-white p-[14px] dark:border-[#28563A] dark:bg-[#143521]">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#55624F] dark:text-[#B9C7B0]">
            Mã giảm giá (Voucher)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#55624F] dark:text-[#B9C7B0]"
              />
              <input
                type="text"
                disabled={isLockedWithActiveQr || voucherLoading}
                placeholder="NHẬP MÃ GIẢM GIÁ"
                value={voucherCode}
                onChange={(e) => handleVoucherInputChange(e.target.value.toUpperCase())}
                className="h-[44px] w-full rounded-[14px] border border-[#E8DFC8] bg-[#FBF5E6]/50 pl-9 pr-8 text-[12px] font-bold uppercase text-[#1C2A1B] outline-none transition placeholder:text-[#55624F]/60 focus:border-[#17482A] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#FBF5E6] dark:focus:border-[#C3D62F]"
              />
              {voucherCode && !isLockedWithActiveQr && (
                <button
                  type="button"
                  onClick={handleClearVoucher}
                  aria-label="Xóa mã giảm giá"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#55624F] hover:text-[#1C2A1B] before:absolute before:-inset-[10px] before:content-[''] dark:text-[#B9C7B0]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleApplyVoucher}
              disabled={isLockedWithActiveQr || voucherLoading || !voucherCode.trim()}
              className="h-[44px] shrink-0 cursor-pointer rounded-[14px] bg-[#C4471A] px-4 text-[12px] font-bold text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {voucherLoading ? <Loader2 size={15} className="animate-spin" /> : 'Áp dụng'}
            </button>
          </div>
          {voucherError && <p className="text-[12px] font-semibold text-[#C4471A]">{voucherError}</p>}
          {voucherRequiresApply && !voucherError && (
            <p className="text-[12px] font-semibold text-[#C4471A]">
              Vui lòng bấm &quot;Áp dụng&quot; để kiểm tra mã giảm giá.
            </p>
          )}
          {appliedVoucher?.applicable && !voucherRequiresApply && (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#17482A] dark:text-[#C3D62F]">
              <CheckCircle2 size={13} /> Đã áp dụng {appliedVoucher.code}: -
              {formatCurrency(
                summary.voucherDiscountAmount || appliedVoucher.appliedDiscountAmount,
              )}
            </p>
          )}
        </div>
      )}

      {/* Bill breakdown */}
      <div className="space-y-2 rounded-[18px] border border-[#E8DFC8] bg-white p-[14px] text-[13px] dark:border-[#28563A] dark:bg-[#143521]">
        <div className="flex justify-between text-[#55624F] dark:text-[#B9C7B0]">
          <span>Tạm tính:</span>
          <span className="font-bold text-[#1C2A1B] dark:text-[#FBF5E6]">
            {formatCurrency(summary.subtotalAmount)}
          </span>
        </div>
        {summary.promotionDiscountAmount > 0 && (
          <div className="flex justify-between gap-2 text-[#C4471A]">
            <span className="truncate font-semibold">
              Khuyến mãi{' '}
              {summary.promotionName
                ? `(${summary.promotionName}${summary.promotionPercent ? ` -${formatPercent(summary.promotionPercent)}` : ''})`
                : 'tự động'}
              :
            </span>
            <span className="shrink-0 font-bold">
              -{formatCurrency(summary.promotionDiscountAmount)}
            </span>
          </div>
        )}
        {summary.voucherDiscountAmount > 0 && (
          <div className="flex justify-between gap-2 text-[#17482A] dark:text-[#C3D62F]">
            <span className="truncate font-semibold">
              Voucher
              {appliedVoucher?.code
                ? ` (${appliedVoucher.code})`
                : order?.voucherCode
                  ? ` (${order.voucherCode})`
                  : ''}
              :
            </span>
            <span className="shrink-0 font-bold">
              -{formatCurrency(summary.voucherDiscountAmount)}
            </span>
          </div>
        )}
        {summary.serviceChargeAmount > 0 && (
          <div className="flex justify-between gap-2 text-[#55624F] dark:text-[#B9C7B0]">
            <span>
              Phí dịch vụ
              {summary.serviceChargePercent > 0
                ? ` (${formatPercent(summary.serviceChargePercent)})`
                : ''}
              :
            </span>
            <span className="shrink-0 font-bold text-[#1C2A1B] dark:text-[#FBF5E6]">
              +{formatCurrency(summary.serviceChargeAmount)}
            </span>
          </div>
        )}
        {summary.taxAmount > 0 && (
          <div className="flex justify-between gap-2 text-[#55624F] dark:text-[#B9C7B0]">
            <span>
              Thuế VAT{summary.taxPercent > 0 ? ` (${formatPercent(summary.taxPercent)})` : ''}:
            </span>
            <span className="shrink-0 font-bold text-[#1C2A1B] dark:text-[#FBF5E6]">
              +{formatCurrency(summary.taxAmount)}
            </span>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-[#8EAB41] pt-2.5">
          <span className="font-bold uppercase text-[#1C2A1B] dark:text-[#FBF5E6]">
            Cần thanh toán:
          </span>
          <span className="text-[22px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
            {formatCurrency(summary.finalAmount)}
          </span>
        </div>
      </div>

      {/* Kitchen unfinished warning if applicable */}
      {(unfinishedItems || !canCreateQr) && (
        <div className="flex items-start gap-2 rounded-[16px] border border-[#C4471A]/30 bg-[#FDECEA] p-3.5 text-[12px] font-semibold text-[#C4471A]">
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
            className="qros-v2-condensed flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] bg-[#17482A] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E8DFC8] disabled:text-[#55624F]"
          >
            {payosLoading ? <Loader2 size={18} className="animate-spin" /> : <QrCode size={18} />}
            {summary.finalAmount === 0 ? 'Xác nhận thanh toán 0 VND' : 'Tạo mã VietQR thanh toán'}
          </button>
          {payosError && (
            <p className="text-center text-[12px] font-semibold text-[#C4471A]">{payosError}</p>
          )}
        </div>
      )}

      {(payosStatus === 'waiting' || payosStatus === 'expired') && payosData && (
        <div className="relative space-y-3 overflow-hidden rounded-[22px] border-[2px] border-dashed border-[#C4471A] bg-white p-5 text-center dark:bg-[#143521]">
          {payosStatus === 'expired' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FBF5E6]/95 p-4 backdrop-blur-[2px] dark:bg-[#0D2416]/95">
              <XCircle size={32} className="mb-2 text-[#C4471A]" />
              <p className="text-[14px] font-bold text-[#C4471A]">Mã VietQR đã hết hạn</p>
              <p className="mb-4 mt-1 text-[12px] text-[#55624F] dark:text-[#B9C7B0]">
                Vui lòng tạo mã mới để tiếp tục thanh toán
              </p>
              <button
                type="button"
                onClick={handleCreateQr}
                disabled={payosLoading}
                className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#C4471A] px-5 text-[13px] font-bold text-white transition-transform active:scale-95"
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
            <div className="rounded-[18px] border border-[#E8DFC8] bg-white p-3 shadow-xs">
              <QRCodeSVG value={payosData.qrCode} size={196} level="H" includeMargin />
            </div>
          </div>

          <div className="mx-auto max-w-xs space-y-1.5 rounded-[16px] border border-[#E8DFC8] bg-[#FBF5E6] px-4 py-2.5 dark:border-[#28563A] dark:bg-[#0D2416]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#55624F] dark:text-[#B9C7B0]">
                Số tiền thanh toán:
              </span>
              <span className="text-[16px] font-bold text-[#17482A] dark:text-[#C3D62F]">
                {formatCurrency(summary.finalAmount)}
              </span>
            </div>
            {summary.discountAmount > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-dashed border-[#E8DFC8] pt-1.5 text-[11px] font-bold text-[#17482A] dark:border-[#28563A] dark:text-[#C3D62F]">
                <span>Đã giảm -{formatCurrency(summary.discountAmount)}</span>
                {summary.promotionDiscountAmount > 0 && (
                  <span className="rounded-full bg-[#FDECEA] px-2 py-0.5 text-[10px] font-bold text-[#C4471A]">
                    KM -{formatCurrency(summary.promotionDiscountAmount)}
                  </span>
                )}
                {summary.voucherDiscountAmount > 0 && (
                  <span className="rounded-full bg-[#C3D62F] px-2 py-0.5 text-[10px] font-bold text-[#17482A]">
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

          <p className="text-[12px] font-semibold text-[#55624F] dark:text-[#B9C7B0]">
            Mở ứng dụng ngân hàng và quét mã VietQR để hoàn tất thanh toán.
          </p>

          <button
            type="button"
            onClick={handleCancelQr}
            disabled={payosLoading}
            className="relative mx-auto inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-[12px] font-bold text-[#C4471A] transition hover:opacity-80 disabled:opacity-50 before:absolute before:-inset-[6px] before:content-['']"
          >
            <XCircle size={14} /> Hủy mã / Đổi voucher
          </button>
        </div>
      )}

      {payosStatus === 'success' && (
        <div className="space-y-2 rounded-[20px] border border-[#8EAB41] bg-white py-6 text-center dark:bg-[#143521]">
          <CheckCircle2 size={40} className="mx-auto text-[#17482A] dark:text-[#C3D62F]" />
          <h4 className="text-[16px] font-bold text-[#17482A] dark:text-[#C3D62F]">
            Thanh toán thành công!
          </h4>
          <p className="text-[12px] text-[#55624F] dark:text-[#B9C7B0]">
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
          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] border border-[#E8DFC8] bg-white text-[13px] font-bold text-[#17482A] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#28563A] dark:bg-[#143521] dark:text-[#FBF5E6]"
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

export default SelfCheckoutPanelV2;
