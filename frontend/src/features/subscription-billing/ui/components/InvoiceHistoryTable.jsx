import { QrCode, Receipt, RefreshCw } from 'lucide-react';
import { formatBillingCycleLabel } from '@entities/subscription';
import { EMPTY_VALUE, formatCurrency, formatDateTime, formatNumber } from '@shared/lib';
import { DataTable, StatusBadge } from '@shared/ui';

const INVOICE_STATUS_META = {
  PAID: { vi: 'Đã thanh toán', en: 'Paid', tone: 'success' },
  PENDING: { vi: 'Chờ thanh toán', en: 'Pending', tone: 'warning' },
  CANCELLED: { vi: 'Đã hủy', en: 'Cancelled', tone: 'cancelled' },
  EXPIRED: { vi: 'Hết hạn', en: 'Expired', tone: 'expired' },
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
}) => {
  const header = (
    <div className="flex items-center justify-between gap-2 px-6 pt-6 pb-4">
      <div className="flex items-center gap-2">
        <Receipt size={18} className="text-[var(--qros-orange)]" />
        <h2 className="text-base font-black text-[var(--qros-ink)]">
          {isEn ? 'Upgrade Invoices' : 'Lịch sử hóa đơn gói dịch vụ'}
        </h2>
      </div>
      <StatusBadge tone="neutral" size="sm" className="!px-3 !py-1 !text-xs !font-bold">
        {formatNumber(totalInvoices)} {isEn ? 'record(s)' : 'giao dịch'}
      </StatusBadge>
    </div>
  );

  const columns = [
    { key: 'code', label: isEn ? 'Invoice' : 'Mã HĐ', className: 'py-2.5 pr-3' },
    { key: 'plan', label: isEn ? 'Plan' : 'Gói', className: 'py-2.5 pr-3' },
    { key: 'amount', label: isEn ? 'Amount' : 'Số tiền', className: 'py-2.5 pr-3' },
    { key: 'status', label: isEn ? 'Status' : 'Trạng thái', className: 'py-2.5 pr-3' },
    { key: 'time', label: isEn ? 'Created / Paid' : 'Thời gian', className: 'py-2.5 pr-3' },
    { key: 'actions', label: isEn ? 'Actions' : 'Thao tác', align: 'right', className: 'py-2.5' },
  ];

  return (
    <DataTable
      variant="tray"
      header={header}
      columns={columns}
      loading={isInvoicesLoading}
      loadingVariant="skeleton"
      skeletonRows={2}
      isEmpty={invoices.length === 0}
      emptyIcon={Receipt}
      emptyMessage={
        isEn
          ? 'No subscription upgrade invoices yet.'
          : 'Chưa có hóa đơn thanh toán nâng cấp gói nào.'
      }
      emptyCompact
      minTableWidthClass="min-w-[640px]"
      tableClassName="w-full text-left text-xs"
      theadClassName="border-b border-[var(--qros-line)] text-[11px] font-bold uppercase tracking-wider text-[var(--qros-muted)]"
      tbodyClassName="divide-y divide-[var(--qros-line)]"
      bodyClassName="px-6 pb-4"
      pagination={{
        currentPage: invoicePage,
        totalPages: totalInvoicePages,
        totalElements: totalInvoices,
        itemLabel: isEn ? 'invoices' : 'hóa đơn',
        loading: isInvoicesLoading,
        onPageChange,
      }}
    >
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
              <StatusBadge tone={meta.tone} size="xs">
                {isEn ? meta.en : meta.vi}
              </StatusBadge>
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
    </DataTable>
  );
};

export default InvoiceHistoryTable;
