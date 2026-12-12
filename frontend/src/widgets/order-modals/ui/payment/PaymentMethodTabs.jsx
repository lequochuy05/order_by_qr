import { Banknote, QrCode } from 'lucide-react';

import { PAYMENT_METHODS } from '@entities/payment';
import { formatPaymentMethod } from '@shared/lib';

const PaymentMethodTabs = ({
  paymentMethod,
  payosStatus,
  cashEnabled,
  onlineEnabled,
  onSelectCash,
  onSelectPayos,
}) => (
  <div className="qros-admin-seg flex gap-2 !rounded-[20px] !p-1.5">
    {cashEnabled && (
      <button
        type="button"
        onClick={onSelectCash}
        disabled={payosStatus === 'waiting'}
        className={`flex flex-1 items-center justify-center gap-2 rounded-[14px] py-2.5 text-sm font-extrabold transition-all active:scale-[0.98] ${
          paymentMethod === PAYMENT_METHODS.CASH
            ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm'
            : 'text-[var(--qros-muted)] hover:bg-[var(--qros-white)]/70 hover:text-[var(--qros-ink)]'
        } ${payosStatus === 'waiting' ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <Banknote size={18} /> {formatPaymentMethod(PAYMENT_METHODS.CASH)}
      </button>
    )}
    {onlineEnabled && (
      <button
        type="button"
        onClick={onSelectPayos}
        disabled={payosStatus === 'waiting' && paymentMethod !== PAYMENT_METHODS.PAYOS}
        className={`flex flex-1 items-center justify-center gap-2 rounded-[14px] py-2.5 text-sm font-extrabold transition-all active:scale-[0.98] ${
          paymentMethod === PAYMENT_METHODS.PAYOS
            ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm'
            : 'text-[var(--qros-muted)] hover:bg-[var(--qros-white)]/70 hover:text-[var(--qros-ink)]'
        }`}
      >
        <QrCode size={18} /> {formatPaymentMethod(PAYMENT_METHODS.PAYOS)}
      </button>
    )}
  </div>
);

export default PaymentMethodTabs;
