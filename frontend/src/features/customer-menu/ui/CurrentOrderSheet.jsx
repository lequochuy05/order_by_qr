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
import { SharedModal } from '@shared/ui';
import {
  canCustomerRequestPayment,
  isCustomerSelfCheckoutAvailable,
} from '@features/customer-menu/lib/selfCheckoutHelpers.js';
import OrderPriceBreakdown from './OrderPriceBreakdown.jsx';
import SelfCheckoutPanel from './SelfCheckoutPanel.jsx';

const getItemName = (item) =>
  item.itemNameSnapshot || item.menuItem?.name || item.combo?.name || 'Món đã gọi';

const getLineTotal = (item) => {
  if (item.lineTotal != null) return Number(item.lineTotal);
  if (item.combo?.price) return Number(item.combo.price) * Number(item.quantity || 0);
  return Number(item.unitPrice || 0) * Number(item.quantity || 0);
};

const CurrentOrderSheetContent = ({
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
      backdropClassName="bg-[var(--qros-forest)]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu !max-h-[calc(100dvh-72px)] sm:!max-h-[calc(100dvh-100px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[26px] !rounded-b-none !border-0 !bg-[var(--qros-cream)] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[var(--qros-cream)]"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-[var(--qros-line)] px-[18px] pt-[20px] pb-[14px] dark:border-[var(--qros-line)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[10px]">
              <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[var(--qros-forest)] text-[var(--qros-lime)]">
                <ReceiptText size={19} strokeWidth={2.2} />
              </div>
              <h3 className="qros-menu-condensed truncate text-[30px] uppercase leading-none text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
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
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--qros-muted)]">
                  <Clock3 size={12} />
                  {formatDateTime(order.createdAt)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-white text-[var(--qros-forest)] shadow-xs transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qros-forest)]/40 dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)] dark:focus-visible:ring-[var(--qros-lime)]/50"
            aria-label="Đóng chi tiết đơn"
            title="Đóng chi tiết đơn"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="qros-menu-no-scrollbar flex-1 overflow-y-auto px-[18px] py-[14px]">
        {selfCheckoutAvailable && checkout.isCheckoutOpen ? (
          <SelfCheckoutPanel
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
                  className="rounded-[18px] border border-[var(--qros-line)]/80 bg-white p-[14px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[14px] font-semibold leading-[1.3] text-[var(--qros-ink)]">
                        {getItemName(item)}{' '}
                        <span className="font-bold text-[var(--qros-orange)]">x{item.quantity}</span>
                      </p>
                      {item.options?.length > 0 && (
                        <p className="mt-1 text-[12px] font-medium leading-snug text-[var(--qros-muted)]">
                          {item.options
                            .map((opt) => `${opt.optionName}: ${opt.optionValueName}`)
                            .join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="mt-2 rounded-[10px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-2.5 py-1.5 text-[12px] font-medium text-[var(--qros-muted)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-muted)]">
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
                      <p className="mt-2 text-[15px] font-bold text-[var(--qros-forest-ink)]">
                        {formatCurrency(getLineTotal(item))}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {items.length === 0 && (
              <div className="rounded-[18px] border border-dashed border-[var(--qros-line)] bg-white/70 py-8 text-center text-[13px] font-semibold text-[var(--qros-muted)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-muted)]">
                Đơn hiện tại chưa có món.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom summary & payment actions */}
      {(!selfCheckoutAvailable || !checkout.isCheckoutOpen) && (
        <div
          className="shrink-0 space-y-3 border-t border-[var(--qros-line)] bg-[var(--qros-cream)] px-[18px] pt-[12px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)]"
          style={{ paddingBottom: 'calc(16px + var(--safe-area-inset-bottom))' }}
        >
          <OrderPriceBreakdown
            variant="sheet"
            showBreakdown={hasBreakdown}
            subtotalLabel="Tạm tính món"
            subtotalAmount={checkout.summary.subtotalAmount}
            promotionDiscountAmount={checkout.summary.promotionDiscountAmount}
            promotionLabel={`Khuyến mãi ${
              checkout.summary.promotionName
                ? `(${checkout.summary.promotionName}${checkout.summary.promotionPercent ? ` -${formatPercent(checkout.summary.promotionPercent)}` : ''})`
                : 'tự động'
            }`}
            voucherDiscountAmount={checkout.summary.voucherDiscountAmount}
            voucherLabel={`Voucher${order.voucherCode ? ` (${order.voucherCode})` : ''}`}
            serviceChargePercent={checkout.summary.serviceChargePercent}
            serviceChargeAmount={checkout.summary.serviceChargeAmount}
            taxPercent={checkout.summary.taxPercent}
            taxAmount={checkout.summary.taxAmount}
            totalLabel={hasBreakdown ? 'Tổng thanh toán' : 'Tạm tính'}
            finalAmount={checkout.summary.finalAmount}
          />

          {items.length > 0 && isOrderPaid && (
            <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[var(--qros-forest)]/30 bg-white px-4 py-3 text-center text-[13px] font-bold text-[var(--qros-forest)] dark:border-[var(--qros-lime)]/40 dark:bg-[var(--qros-white)] dark:text-[var(--qros-lime)]">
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
                  <div className="flex items-start gap-2 rounded-[16px] border border-[var(--qros-orange)]/30 bg-[var(--qros-soldout-bg)] p-3 text-[12px] font-semibold text-[var(--qros-danger-ink)]">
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
                      className="qros-menu-condensed flex h-[52px] min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qros-forest)] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--qros-line)] disabled:text-[var(--qros-muted)]"
                    >
                      <QrCode size={18} />
                      Tự thanh toán VietQR
                    </button>
                    {isAwaitingPayment ? (
                      <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[var(--qros-lime)] bg-white px-4 py-2.5 text-center text-[12px] font-bold text-[var(--qros-forest)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-lime)]">
                        <CheckCircle2 size={15} className="shrink-0 text-[var(--qros-orange)]" />
                        <span>Đã gọi nhân viên. Bạn vẫn có thể tự quét VietQR ở trên!</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRequestClick}
                        disabled={requesting || paymentBlockedByKitchen}
                        className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-white text-[13px] font-bold text-[var(--qros-forest)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)]"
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
                  <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[var(--qros-lime)] bg-white px-4 py-3 text-center text-[13px] font-bold text-[var(--qros-forest)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-lime)]">
                    <CheckCircle2 size={16} className="shrink-0 text-[var(--qros-orange)]" />
                    <span>Đã gọi thanh toán. Nhân viên sẽ tới bàn của bạn ngay!</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestClick}
                    disabled={requesting || paymentBlockedByKitchen}
                    className="qros-menu-condensed flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] bg-[var(--qros-orange)] text-[19px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--qros-line)] disabled:text-[var(--qros-muted)]"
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

const CurrentOrderSheet = (props) => {
  if (!props.isOpen || !props.order) return null;
  return (
    <CurrentOrderSheetContent key={`${props.tableCode || 'none'}-${props.order.id}`} {...props} />
  );
};

export default CurrentOrderSheet;
