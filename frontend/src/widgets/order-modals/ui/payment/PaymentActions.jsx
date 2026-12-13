import { CreditCard, Loader2 } from 'lucide-react';

import { PAYMENT_METHODS } from '@entities/payment';

const PaymentActions = ({
  paymentMethod,
  loading,
  cashDisabled = false,
  cashDisabledReason = '',
  onCashPay,
  onClose,
}) => (
  <div className="shrink-0 border-t border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-3 transition-colors sm:px-6 sm:py-4">
    {paymentMethod === PAYMENT_METHODS.CASH ? (
      <div className="space-y-2">
        <button
          type="button"
          onClick={onCashPay}
          disabled={loading || cashDisabled}
          className="qros-admin-btn-pri flex w-full items-center justify-center gap-3 !rounded-full active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>ĐANG XỬ LÝ THANH TOÁN...</span>
            </>
          ) : (
            <>
              <CreditCard size={20} />
              <span>XÁC NHẬN THANH TOÁN</span>
            </>
          )}
        </button>
        {cashDisabled && cashDisabledReason && (
          <p className="text-center text-xs font-bold text-[var(--qros-orange)]">{cashDisabledReason}</p>
        )}
      </div>
    ) : (
      <button
        type="button"
        onClick={onClose}
        className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] py-3 text-sm font-extrabold text-[var(--qros-ink)] transition-colors hover:border-[var(--qros-forest)]/40"
      >
        Quay lại
      </button>
    )}
  </div>
);

export default PaymentActions;
