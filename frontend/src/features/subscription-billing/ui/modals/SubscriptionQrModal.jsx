import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  QrCode,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { calculatePayosTimeLeft } from '@entities/payment';
import {
  formatBillingCycleLabel,
  useCancelSubscriptionInvoiceMutation,
  useSyncSubscriptionInvoiceMutation,
} from '@entities/subscription';
import { formatCountdown, formatCurrency } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { ModalHeader, SharedModal } from '@shared/ui';

const isAllowedPayosCheckoutUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'pay.payos.vn' || parsed.hostname.endsWith('.payos.vn'))
    );
  } catch {
    return false;
  }
};

const SubscriptionQrModal = ({ invoice, onClose, onInvoiceUpdated }) => {
  const { language, isEn } = useTranslation();
  const [, setTick] = useState(0);

  const { mutateAsync: syncInvoice, isPending: isSyncing } = useSyncSubscriptionInvoiceMutation();
  const { mutateAsync: cancelInvoice, isPending: isCancelling } =
    useCancelSubscriptionInvoiceMutation();

  const busy = isSyncing || isCancelling;

  useEffect(() => {
    if (!invoice?.expiresAt || invoice?.status !== 'PENDING') return undefined;
    const timer = window.setInterval(() => {
      setTick((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [invoice?.expiresAt, invoice?.status]);

  if (!invoice) return null;

  const remainingSeconds = calculatePayosTimeLeft(invoice.expiresAt);

  const isPaid = invoice.status === 'PAID';
  const isExpired =
    invoice.status === 'EXPIRED' || (invoice.status === 'PENDING' && remainingSeconds <= 0);

  const handleSync = async () => {
    if (busy) return;
    try {
      const updated = await syncInvoice(invoice.id);
      onInvoiceUpdated?.(updated);
      if (updated?.status === 'PAID') {
        showSuccessToast(
          isEn
            ? 'Payment confirmed! QROS Pro is now active.'
            : 'Đã xác nhận thanh toán! Gói QROS Pro đã được mở khóa.',
        );
        onClose?.();
      } else if (updated?.status === 'PENDING') {
        showSuccessToast(
          isEn
            ? 'Payment not received yet. Please scan the VietQR code and retry.'
            : 'Chưa nhận được chuyển khoản. Vui lòng quét mã VietQR rồi kiểm tra lại.',
        );
      }
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleCancel = async () => {
    if (busy) return;
    try {
      const updated = await cancelInvoice(invoice.id);
      onInvoiceUpdated?.(updated);
      showSuccessToast(
        isEn ? 'Pending upgrade invoice cancelled.' : 'Đã hủy giao dịch nâng cấp đang chờ.',
      );
      onClose?.();
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <SharedModal
      isOpen
      onClose={() => {
        if (!busy) onClose?.();
      }}
      className="max-w-lg !p-0"
      ariaLabel={isEn ? 'PayOS VietQR Upgrade Payment' : 'Thanh toán nâng cấp Pro qua VietQR'}
    >
      <ModalHeader
        title={isEn ? 'Scan VietQR to Upgrade Pro' : 'Quét mã VietQR nâng cấp gói Pro'}
        subtitle={`${invoice.invoiceCode} · ${formatBillingCycleLabel(invoice.billingCycle, language)}`}
        onClose={() => {
          if (!busy) onClose?.();
        }}
        disabled={busy}
      />

      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qros-orange)]">
              {isEn ? 'Amount due' : 'Số tiền thanh toán'}
            </p>
            <p className="font-mono text-2xl font-black tabular-nums text-[var(--qros-ink)]">
              {formatCurrency(invoice.amount)}
            </p>
          </div>
          {invoice.status === 'PENDING' && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                isExpired
                  ? 'border-rose-200 bg-rose-100 text-rose-700'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] shadow-xs'
              }`}
            >
              <Clock size={14} />
              <span>
                {isExpired ? (isEn ? 'Expired' : 'Hết hạn') : formatCountdown(remainingSeconds)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-5">
          {isPaid ? (
            <div className="flex flex-col items-center gap-2 py-6 text-[var(--qros-forest-ink)]">
              <CheckCircle2 size={48} />
              <p className="text-sm font-bold">
                {isEn ? 'Payment Confirmed!' : 'Thanh toán thành công!'}
              </p>
            </div>
          ) : invoice.qrCode ? (
            <>
              <div className="rounded-2xl border border-[var(--qros-line)] bg-white p-3 shadow-xs">
                <QRCodeSVG value={invoice.qrCode} size={220} level="H" includeMargin />
              </div>
              <p className="mt-3 text-center text-xs text-[var(--qros-muted)]">
                {isEn
                  ? 'Open your banking app to scan this VietQR code. Pro unlocks automatically upon transfer.'
                  : 'Mở ứng dụng ngân hàng để quét mã VietQR. Gói Pro tự động mở khóa ngay sau khi chuyển khoản.'}
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-8 text-[var(--qros-muted)]">
              <QrCode size={40} />
              <p className="text-xs font-medium">
                {isEn
                  ? 'Use the PayOS checkout link below to complete payment.'
                  : 'Mở liên kết thanh toán PayOS bên dưới để hoàn tất.'}
              </p>
            </div>
          )}

          {isAllowedPayosCheckoutUrl(invoice.checkoutUrl) && !isPaid && (
            <a
              href={invoice.checkoutUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--qros-orange)] hover:underline"
            >
              <span>{isEn ? 'Open PayOS Checkout Page' : 'Mở trang thanh toán PayOS'}</span>
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-6 py-4">
        {invoice.status === 'PENDING' ? (
          <button
            type="button"
            onClick={handleCancel}
            disabled={busy}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
          >
            {isCancelling ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
            <span>{isEn ? 'Cancel Invoice' : 'Hủy giao dịch'}</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 text-xs font-bold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)] disabled:opacity-50"
          >
            {isEn ? 'Close' : 'Đóng'}
          </button>

          {invoice.status === 'PENDING' && (
            <button
              type="button"
              onClick={handleSync}
              disabled={busy}
              className="qros-admin-btn-pri !h-10 !px-5 !text-xs disabled:opacity-50"
            >
              {isSyncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              <span>{isEn ? 'Check Payment Status' : 'Kiểm tra thanh toán'}</span>
            </button>
          )}
        </div>
      </div>
    </SharedModal>
  );
};

export default SubscriptionQrModal;
