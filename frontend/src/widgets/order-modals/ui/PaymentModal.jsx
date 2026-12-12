import { X } from 'lucide-react';

import { PAYMENT_METHODS } from '@entities/payment';
import { formatOrderCode, formatOrderSource } from '@shared/lib';
import usePaymentModal from '../model/usePaymentModal.js';
import { ErrorBoundary, SharedModal } from '@shared/ui';
import PaymentActions from './payment/PaymentActions.jsx';
import PaymentMethodTabs from './payment/PaymentMethodTabs.jsx';
import PaymentSummary from './payment/PaymentSummary.jsx';
import PayosQrPanel from './payment/PayosQrPanel.jsx';
import VoucherBox from './payment/VoucherBox.jsx';
import CashTenderedPanel from './payment/CashTenderedPanel.jsx';

const PaymentModalContent = (props) => {
  const { isOpen, onClose, table, order } = props;
  const payment = usePaymentModal(props);

  if (!isOpen || !table || !order) return null;

  const orderTitle = formatOrderSource(table?.displayName || table?.tableNumber ? table : order);
  const orderCode = formatOrderCode(order, { fallback: '' });

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-lg !max-h-[92dvh] !w-[calc(100vw-1rem)] !overflow-hidden !rounded-[28px] !p-0 sm:!max-h-[90vh] sm:!w-full"
      ariaLabel={`Thanh toán ${orderTitle}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-3 transition-colors sm:px-6 sm:py-4">
        <div className="min-w-0">
          <h3 className="truncate font-['Anton'] text-lg tracking-wide text-[var(--qros-ink)] sm:text-xl">
            Thanh toán hóa đơn
          </h3>
          <p className="mt-0.5 truncate text-[11px] font-bold uppercase tracking-wider text-[var(--qros-muted)]">
            {orderTitle} {orderCode ? `• ${orderCode}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-95"
          aria-label="Đóng"
        >
          <X size={18} />
        </button>
      </div>

      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-[var(--qros-cream)]/60 p-4 sm:space-y-5 sm:p-6">
        <PaymentMethodTabs
          paymentMethod={payment.paymentMethod}
          payosStatus={payment.payosStatus}
          cashEnabled={payment.cashPaymentEnabled}
          onlineEnabled={payment.onlinePaymentEnabled}
          onSelectCash={payment.selectCash}
          onSelectPayos={() => payment.setPaymentMethod(PAYMENT_METHODS.PAYOS)}
        />

        <VoucherBox
          voucherCode={payment.voucherCode}
          onInputChange={payment.handleInputChange}
          onApply={payment.handleApplyVoucher}
          loading={payment.loading}
          error={payment.error}
          voucherValid={payment.previewData?.voucherValid}
          voucherRequiresApply={payment.voucherRequiresApply}
          discountAmount={payment.amounts.voucherDiscountAmount ?? payment.amounts.discountAmount}
          disabled={payment.payosStatus === 'waiting' || payment.payosStatus === 'success'}
        />

        {payment.paymentMethod === PAYMENT_METHODS.PAYOS ? (
          <PayosQrPanel
            status={payment.payosStatus}
            data={payment.payosData}
            loading={payment.payosLoading}
            error={payment.error}
            onCreate={payment.handleCreatePayosQR}
            onCancel={payment.handleCancelPayos}
            onExpire={payment.handlePayosExpired}
          />
        ) : (
          <CashTenderedPanel
            finalAmount={payment.amounts.finalAmount}
            cashReceived={payment.cashReceived}
            onChangeCashReceived={payment.setCashReceived}
          />
        )}

        <PaymentSummary {...payment.amounts} />
      </div>

      <PaymentActions
        paymentMethod={payment.paymentMethod}
        loading={payment.loading || payment.isSubmittingPayment}
        isSubmittingPayment={payment.isSubmittingPayment}
        cashDisabled={payment.voucherRequiresApply || payment.isInsufficient}
        cashDisabledReason={
          payment.isInsufficient
            ? 'Tiền khách đưa chưa đủ để thanh toán.'
            : payment.voucherRequiresApply
              ? 'Vui lòng áp dụng hoặc xóa mã voucher trước khi thanh toán.'
              : ''
        }
        onCashPay={payment.handleConfirmCashPay}
        onClose={onClose}
      />
    </SharedModal>
  );
};

const PaymentModal = (props) => (
  <ErrorBoundary>
    <PaymentModalContent {...props} />
  </ErrorBoundary>
);

export default PaymentModal;
