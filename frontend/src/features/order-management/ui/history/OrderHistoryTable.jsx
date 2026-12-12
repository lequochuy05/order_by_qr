import { Fragment } from 'react';
import { Loader2, Search } from 'lucide-react';

import { formatCurrency, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import OrderHistoryRow, { OrderHistoryMobileCard } from './OrderHistoryRow.jsx';

function OrderHistoryTable({
  dateGroups = [],
  visibleCount = 0,
  totalCount = 0,
  loading,
  reconcilingId,
  onSelect,
  onPrint,
  onReconcile,
}) {
  const { isEn } = useTranslation('orders');
  const columns = isEn
    ? ['Order ID', 'Time', 'Table', 'Items', 'Total', 'Status', '']
    : ['Mã ĐH', 'Thời gian', 'Bàn', 'Món', 'Tổng tiền', 'Trạng thái', ''];

  if (loading && visibleCount === 0) {
    return (
      <div className="qros-admin-tray flex h-64 flex-col items-center justify-center gap-3 text-[var(--qros-muted)]">
        <Loader2 size={34} className="animate-spin text-[var(--qros-orange)]" />
        <p className="text-xs font-bold">{isEn ? 'Loading data...' : 'Đang tải dữ liệu...'}</p>
      </div>
    );
  }

  if (dateGroups.length === 0) {
    return (
      <div className="qros-admin-tray flex flex-col items-center justify-center gap-2 py-16 text-center text-[var(--qros-muted)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)]">
          <Search size={24} />
        </span>
        <p className="text-sm font-bold text-[var(--qros-ink)]">
          {isEn ? 'No matching orders found.' : 'Không tìm thấy đơn hàng nào phù hợp.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-white)] text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
              {columns.map((label, index) => (
                <th
                  key={label || `col-${index}`}
                  className={`py-3.5 font-extrabold ${
                    index === 0
                      ? 'px-5'
                      : index === 4
                        ? 'px-4 text-right'
                        : index === 6
                          ? 'px-5 text-right'
                          : 'px-4'
                  }`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--qros-line)]/75 text-sm">
            {dateGroups.map((group) => (
              <Fragment key={group.dateKey}>
                <tr className="bg-[var(--qros-cream)]/85">
                  <td colSpan={4} className="px-5 py-2.5 text-xs font-extrabold text-[var(--qros-forest)]">
                    {group.label}
                  </td>
                  <td
                    colSpan={3}
                    className="px-5 py-2.5 text-right text-xs font-bold text-[var(--qros-muted)]"
                  >
                    {formatNumber(group.orders.length)} {isEn ? 'orders' : 'đơn'} ·{' '}
                    {formatCurrency(group.totalAmount)}
                  </td>
                </tr>
                {group.orders.map((order) => (
                  <OrderHistoryRow
                    key={order.id}
                    order={order}
                    isReconciling={reconcilingId === order.id}
                    onSelect={onSelect}
                    onPrint={onPrint}
                    onReconcile={onReconcile}
                  />
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Grouped List */}
      <div className="md:hidden">
        {dateGroups.map((group) => (
          <div key={group.dateKey}>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--qros-line)]/75 bg-[var(--qros-cream)]/85 px-4 py-2.5">
              <span className="text-xs font-extrabold text-[var(--qros-forest)]">{group.label}</span>
              <span className="text-xs font-bold text-[var(--qros-muted)]">
                {formatNumber(group.orders.length)} {isEn ? 'orders' : 'đơn'} ·{' '}
                {formatCurrency(group.totalAmount)}
              </span>
            </div>
            <div>
              {group.orders.map((order) => (
                <OrderHistoryMobileCard key={order.id} order={order} onSelect={onSelect} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-3 text-xs font-semibold text-[var(--qros-muted)]">
        {isEn
          ? `Showing ${formatNumber(visibleCount)} / ${formatNumber(totalCount)} orders`
          : `Hiển thị ${formatNumber(visibleCount)} / ${formatNumber(totalCount)} đơn`}
      </div>
    </div>
  );
}

export default OrderHistoryTable;
