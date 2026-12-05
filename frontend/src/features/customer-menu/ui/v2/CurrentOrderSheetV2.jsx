import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  QrCode,
  ReceiptText,
  X,
} from 'lucide-react';

import { formatCurrency, formatDateTime, formatOrderCode, formatPercent } from '@shared/lib';
import { getOrderStatusMeta, getItemStatusMeta } from '@entities/order';
import SharedModal from '@shared/ui/SharedModal.jsx';
import {
  canCustomerRequestPayment,
  isCustomerSelfCheckoutAvailable,
} from '@features/customer-menu/lib/selfCheckoutHelpers.js';
import SelfCheckoutPanelV2 from './SelfCheckoutPanelV2.jsx';

const getItemName = (item) =>
  item.itemNameSnapshot || item.menuItem?.name || item.combo?.name || 'Món đã gọi';

const getLineTotal = (item) => {
  if (item.lineTotal != null) return Number(item.lineTotal);
  if (item.combo?.price) return Number(item.combo.price) * Number(item.quantity || 0);
  return Number(item.unitPrice || 0) * Number(item.quantity || 0);
};

const CurrentOrderSheetV2Content = ({
  isOpen,
  order,
  checkout,
  onClose,
  onRequestPayment,
  tableStatus,
  restaurantSettings,
}) => {
  const [requesting, setRequesting] = useState(false);
  const [justRequested, setJustRequested] = useState(false);

  const selfCheckoutAvailable = isCustomerSelfCheckoutAvailable(restaurantSettings);
  const isOrderPaid = order.paymentStatus === 'PAID';

  const status = getOrderStatusMeta(order.status);
  const items = order.items || order.orderItems || [];
  const canRequestPayment = canCustomerRequestPayment(order);
  const paymentBlockedByKitchen = !canRequestPayment;
  const isAwaitingPayment =
    order.status === 'AWAITING_PAYMENT' ||
    (canRequestPayment && (tableStatus === 'WAITING_FOR_PAYMENT' || justRequested));

  const hasBreakdown =
    checkout.summary.discountAmount > 0 ||
    checkout.summary.serviceChargeAmount > 0 ||
    checkout.summary.taxAmount > 0;

  const handleRequestClick = async () => {
    if (requesting || isAwaitingPayment || paymentBlockedByKitchen || !onRequestPayment) return;
    setRequesting(true);
    try {
      await onRequestPayment();
      setJustRequested(true);
    } catch {
      // Handled by parent error handler
    } finally {
      setRequesting(false);
    }
  };

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="bottom"
      closeOnBackdrop={checkout.payosStatus !== 'waiting'}
      ariaLabel={`Chi tiết ${formatOrderCode(order, { withNoun: true })}`}
      backdropClassName="bg-[#17482A]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu-v2 !max-h-[calc(100dvh-72px)] sm:!max-h-[calc(100dvh-100px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[26px] !rounded-b-none !border-0 !bg-[#FBF5E6] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[#0D2416]"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-[#E8DFC8] px-[18px] pt-[20px] pb-[14px] dark:border-[#28563A]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[10px]">
              <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[#17482A] text-[#C3D62F]">
                <ReceiptText size={19} strokeWidth={2.2} />
              </div>
              <h3 className="qros-v2-condensed truncate text-[30px] uppercase leading-none text-[#17482A] dark:text-[#FBF5E6]">
                {formatOrderCode(order, { withNoun: true })}
              </h3>
            </div>

            <div className="mt-[10px] flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${status.classes}`}
              >
                {status.label}
              </span>
              {order.createdAt && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#55624F] dark:text-[#B9C7B0]">
                  <Clock3 size={12} />
                  {formatDateTime(order.createdAt)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8DFC8] bg-white text-[#17482A] shadow-xs transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#17482A]/40 dark:border-[#28563A] dark:bg-[#143521] dark:text-[#FBF5E6] dark:focus-visible:ring-[#C3D62F]/50"
            aria-label="Đóng chi tiết đơn"
            title="Đóng chi tiết đơn"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="qros-v2-no-scrollbar flex-1 overflow-y-auto px-[18px] py-[14px]">
        {selfCheckoutAvailable && checkout.isCheckoutOpen ? (
          <SelfCheckoutPanelV2
            order={order}
            checkout={checkout}
            onBack={() => checkout.setIsCheckoutOpen(false)}
            onRequestStaffPayment={handleRequestClick}
            isAwaitingStaffPayment={isAwaitingPayment}
            requestingStaff={requesting}
          />
        ) : (
          <div className="space-y-[10px]">
            {items.map((item) => {
              const itemStatus = getItemStatusMeta(item.status);
              return (
                <div
                  key={item.id}
                  className="rounded-[18px] border border-[#E8DFC8]/80 bg-white p-[14px] dark:border-[#28563A] dark:bg-[#143521]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[14px] font-semibold leading-[1.3] text-[#1C2A1B] dark:text-[#FBF5E6]">
                        {getItemName(item)}{' '}
                        <span className="font-bold text-[#C4471A]">x{item.quantity}</span>
                      </p>
                      {item.options?.length > 0 && (
                        <p className="mt-1 text-[12px] font-medium leading-snug text-[#55624F] dark:text-[#B9C7B0]">
                          {item.options
                            .map((opt) => `${opt.optionName}: ${opt.optionValueName}`)
                            .join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="mt-2 rounded-[10px] border border-[#E8DFC8] bg-[#FBF5E6]/70 px-2.5 py-1.5 text-[12px] font-medium text-[#55624F] dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#B9C7B0]">
                          {item.notes}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${itemStatus.classes}`}
                      >
                        {itemStatus.label}
                      </span>
                      <p className="mt-2 text-[15px] font-bold text-[#17482A] dark:text-[#C3D62F]">
                        {formatCurrency(getLineTotal(item))}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {items.length === 0 && (
              <div className="rounded-[18px] border border-dashed border-[#E8DFC8] bg-white/70 py-8 text-center text-[13px] font-semibold text-[#55624F] dark:border-[#28563A] dark:bg-[#143521] dark:text-[#B9C7B0]">
                Đơn hiện tại chưa có món.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom summary & payment actions */}
      {(!selfCheckoutAvailable || !checkout.isCheckoutOpen) && (
        <div
          className="shrink-0 space-y-3 border-t border-[#E8DFC8] bg-[#FBF5E6] px-[18px] pt-[12px] dark:border-[#28563A] dark:bg-[#0D2416]"
          style={{ paddingBottom: 'calc(16px + var(--safe-area-inset-bottom))' }}
        >
          {hasBreakdown && (
            <div className="space-y-1.5 text-[14px]">
              <div className="flex items-center justify-between text-[#55624F] dark:text-[#B9C7B0]">
                <span>Tạm tính món</span>
                <span className="font-semibold text-[#1C2A1B] dark:text-[#FBF5E6]">
                  {formatCurrency(checkout.summary.subtotalAmount)}
                </span>
              </div>
              {checkout.summary.promotionDiscountAmount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#C4471A]">
                  <span className="truncate font-semibold">
                    Khuyến mãi{' '}
                    {checkout.summary.promotionName
                      ? `(${checkout.summary.promotionName}${checkout.summary.promotionPercent ? ` -${formatPercent(checkout.summary.promotionPercent)}` : ''})`
                      : 'tự động'}
                  </span>
                  <span className="shrink-0 font-bold">
                    -{formatCurrency(checkout.summary.promotionDiscountAmount)}
                  </span>
                </div>
              )}
              {checkout.summary.voucherDiscountAmount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#17482A] dark:text-[#C3D62F]">
                  <span className="truncate font-semibold">
                    Voucher {order.voucherCode ? `(${order.voucherCode})` : ''}
                  </span>
                  <span className="shrink-0 font-bold">
                    -{formatCurrency(checkout.summary.voucherDiscountAmount)}
                  </span>
                </div>
              )}
              {checkout.summary.serviceChargeAmount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#55624F] dark:text-[#B9C7B0]">
                  <span>
                    Phí dịch vụ
                    {checkout.summary.serviceChargePercent > 0
                      ? ` (${formatPercent(checkout.summary.serviceChargePercent)})`
                      : ''}
                  </span>
                  <span className="shrink-0 font-semibold text-[#1C2A1B] dark:text-[#FBF5E6]">
                    +{formatCurrency(checkout.summary.serviceChargeAmount)}
                  </span>
                </div>
              )}
              {checkout.summary.taxAmount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#55624F] dark:text-[#B9C7B0]">
                  <span>
                    Thuế VAT
                    {checkout.summary.taxPercent > 0
                      ? ` (${formatPercent(checkout.summary.taxPercent)})`
                      : ''}
                  </span>
                  <span className="shrink-0 font-semibold text-[#1C2A1B] dark:text-[#FBF5E6]">
                    +{formatCurrency(checkout.summary.taxAmount)}
                  </span>
                </div>
              )}
            </div>
          )}

          <div
            className={`flex items-baseline justify-between ${
              hasBreakdown ? 'border-t border-[#8EAB41] pt-2.5' : ''
            }`}
          >
            <span className="text-[16px] font-bold uppercase text-[#1C2A1B] dark:text-[#FBF5E6]">
              {hasBreakdown ? 'Tổng thanh toán' : 'Tạm tính'}
            </span>
            <span className="text-[24px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
              {formatCurrency(checkout.summary.finalAmount)}
            </span>
          </div>

          {items.length > 0 && isOrderPaid && (
            <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[#8EAB41] bg-white px-4 py-3 text-center text-[13px] font-bold text-[#17482A] dark:bg-[#143521] dark:text-[#C3D62F]">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Đơn hàng đã được thanh toán. Bếp đang hoàn tất các món của bạn!</span>
            </div>
          )}

          {items.length > 0 &&
            !isOrderPaid &&
            order.status !== 'COMPLETED' &&
            order.status !== 'CANCELLED' && (
              <div className="space-y-2.5">
                {paymentBlockedByKitchen && !isAwaitingPayment && (
                  <div className="flex items-start gap-2 rounded-[16px] border border-[#C4471A]/30 bg-[#FDECEA] p-3 text-[12px] font-semibold text-[#C4471A]">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>
                      Bếp vẫn đang chế biến món. Bạn có thể yêu cầu thanh toán ngay khi các món hoàn
                      tất.
                    </span>
                  </div>
                )}

                {selfCheckoutAvailable ? (
                  <>
                    <button
                      type="button"
                      onClick={() => checkout.setIsCheckoutOpen(true)}
                      disabled={paymentBlockedByKitchen}
                      className="qros-v2-condensed flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] bg-[#17482A] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E8DFC8] disabled:text-[#55624F]"
                    >
                      <QrCode size={18} />
                      Tự thanh toán VietQR
                    </button>
                    {isAwaitingPayment ? (
                      <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[#C3D62F] bg-white px-4 py-2.5 text-center text-[12px] font-bold text-[#17482A] dark:bg-[#143521] dark:text-[#C3D62F]">
                        <CheckCircle2 size={15} className="shrink-0 text-[#C4471A]" />
                        <span>Đã gọi nhân viên. Bạn vẫn có thể tự quét VietQR ở trên!</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRequestClick}
                        disabled={requesting || paymentBlockedByKitchen}
                        className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[16px] border border-[#E8DFC8] bg-white text-[13px] font-bold text-[#17482A] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#28563A] dark:bg-[#143521] dark:text-[#FBF5E6]"
                      >
                        {requesting ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CreditCard size={16} />
                        )}
                        Gọi nhân viên hỗ trợ thanh toán
                      </button>
                    )}
                  </>
                ) : isAwaitingPayment ? (
                  <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[#C3D62F] bg-white px-4 py-3 text-center text-[13px] font-bold text-[#17482A] dark:bg-[#143521] dark:text-[#C3D62F]">
                    <CheckCircle2 size={16} className="shrink-0 text-[#C4471A]" />
                    <span>Đã gọi thanh toán. Nhân viên sẽ tới bàn của bạn ngay!</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestClick}
                    disabled={requesting || paymentBlockedByKitchen}
                    className="qros-v2-condensed flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] bg-[#C4471A] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E8DFC8] disabled:text-[#55624F]"
                  >
                    {requesting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CreditCard size={18} />
                    )}
                    Yêu cầu thanh toán
                  </button>
                )}
              </div>
            )}
        </div>
      )}
    </SharedModal>
  );
};

const CurrentOrderSheetV2 = (props) => {
  if (!props.isOpen || !props.order) return null;
  return (
    <CurrentOrderSheetV2Content key={`${props.tableCode || 'none'}-${props.order.id}`} {...props} />
  );
};

export default CurrentOrderSheetV2;
