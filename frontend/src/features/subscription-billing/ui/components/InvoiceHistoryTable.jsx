import { QrCode, Receipt, RefreshCw } from 'lucide-react';
import { formatBillingCycleLabel } from '@entities/subscription';
import { EMPTY_VALUE, formatCurrency, formatDateTime, formatNumber } from '@shared/lib';
import { PaginationControls } from '@shared/ui';

const INVOICE_STATUS_META = {
  PAID: {
    vi: 'Đã thanh toán',
    en: 'Paid',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  PENDING: {
    vi: 'Chờ thanh toán',
    en: 'Pending',
    cls: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  },
  CANCELLED: {
    vi: 'Đã hủy',
    en: 'Cancelled',
    cls: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  EXPIRED: {
    vi: 'Hết hạn',
    en: 'Expired',
    cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  },
};

const InvoiceHistoryTable = ({
  invoices,
  isInvoicesLoading,
  invoicePage,
  totalInvoicePages,
  totalInvoices,
  isAdmin,
  isSyncingRow,
  isEn,
  language,
  onPageChange,
  onOpenQr,
  onSyncRow,
}) => (
  <section className="qros-admin-tray">
    <div className="mb-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Receipt size={18} className="text-[var(--qros-orange)]" />
        <h2 className="text-base font-black text-[var(--qros-ink)]">
          {isEn ? 'Upgrade Invoices' : 'Lịch sử hóa đơn gói dịch vụ'}
        </h2>
      </div>
      <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3 py-1 text-xs font-bold text-[var(--qros-muted)]">
        {formatNumber(totalInvoices)} {isEn ? 'record(s)' : 'giao dịch'}
      </span>
    </div>

    {isInvoicesLoading ? (
      <div className="space-y-2.5">
        {[1, 2].map((idx) => (
          <div key={idx} className="h-12 animate-pulse rounded-2xl bg-[var(--qros-cream)]" />
        ))}
      </div>
    ) : invoices.length === 0 ? (
      <div className="rounded-2xl border-2 border-dashed border-[var(--qros-line)] py-10 text-center text-xs font-medium text-[var(--qros-muted)]">
        {isEn
          ? 'No subscription upgrade invoices yet.'
          : 'Chưa có hóa đơn thanh toán nâng cấp gói nào.'}
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--qros-line)] text-[11px] font-bold uppercase tracking-wider text-[var(--qros-muted)]">
              <th className="py-2.5 pr-3">{isEn ? 'Invoice' : 'Mã HĐ'}</th>
              <th className="py-2.5 pr-3">{isEn ? 'Plan' : 'Gói'}</th>
              <th className="py-2.5 pr-3">{isEn ? 'Amount' : 'Số tiền'}</th>
              <th className="py-2.5 pr-3">{isEn ? 'Status' : 'Trạng thái'}</th>
              <th className="py-2.5 pr-3">{isEn ? 'Created / Paid' : 'Thời gian'}</th>
              <th className="py-2.5 text-right">{isEn ? 'Actions' : 'Thao tác'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--qros-line)]">
            {invoices.map((inv) => {
              const meta = INVOICE_STATUS_META[inv.status] || INVOICE_STATUS_META.PENDING;
              return (
                <tr key={inv.id} className="text-[var(--qros-ink)]">
                  <td className="py-3 pr-3 font-mono font-bold text-[var(--qros-ink)]">
                    {inv.invoiceCode}
                  </td>
                  <td className="py-3 pr-3 font-semibold">
                    {formatBillingCycleLabel(inv.billingCycle, language)}
                  </td>
                  <td className="py-3 pr-3 font-mono font-bold tabular-nums">
                    {formatCurrency(inv.amount)}
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${meta.cls}`}
                    >
                      {isEn ? meta.en : meta.vi}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-[var(--qros-muted)]">
                    {formatDateTime(inv.paidAt || inv.createdAt, { fallback: EMPTY_VALUE })}
                  </td>
                  <td className="py-3 text-right">
                    {isAdmin && inv.status === 'PENDING' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenQr(inv)}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-cream)] px-3 text-[11px] font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white"
                        >
                          <QrCode size={12} />
                          <span>{isEn ? 'QR' : 'Mở QR'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSyncRow(inv.id)}
                          disabled={isSyncingRow}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-[11px] font-bold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)] disabled:opacity-50"
                        >
                          <RefreshCw size={12} />
                          <span>{isEn ? 'Sync' : 'Kiểm tra'}</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[var(--qros-muted)]">{EMPTY_VALUE}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-4">
          <PaginationControls
            currentPage={invoicePage}
            totalPages={totalInvoicePages}
            totalElements={totalInvoices}
            itemLabel={isEn ? 'invoices' : 'hóa đơn'}
            loading={isInvoicesLoading}
            onPageChange={onPageChange}
          />
        </div>
      </div>
    )}
  </section>
);

export default InvoiceHistoryTable;
