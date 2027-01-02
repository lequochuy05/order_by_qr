import { Fragment } from 'react';
import { Search } from 'lucide-react';

import { formatCurrency, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { DataTable } from '@shared/ui';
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
  const columns = [
    { key: 'id', label: isEn ? 'Order ID' : 'Mã ĐH', className: 'px-5 py-3.5 font-extrabold' },
    { key: 'time', label: isEn ? 'Time' : 'Thời gian', className: 'px-4 py-3.5 font-extrabold' },
    { key: 'table', label: isEn ? 'Table' : 'Bàn', className: 'px-4 py-3.5 font-extrabold' },
    { key: 'items', label: isEn ? 'Items' : 'Món', className: 'px-4 py-3.5 font-extrabold' },
    {
      key: 'total',
      label: isEn ? 'Total' : 'Tổng tiền',
      align: 'right',
      className: 'px-4 py-3.5 font-extrabold',
    },
    { key: 'status', label: isEn ? 'Status' : 'Trạng thái', className: 'px-4 py-3.5 font-extrabold' },
    { key: 'actions', label: '', align: 'right', className: 'px-5 py-3.5 font-extrabold' },
  ];

  const mobileContent = (
    <div>
      {dateGroups.map((group) => (
        <div key={group.dateKey}>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--qros-line)]/75 bg-[var(--qros-cream)]/85 px-4 py-2.5">
            <span className="text-xs font-extrabold text-[var(--qros-forest-ink)]">{group.label}</span>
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
  );

  const footer = (
    <div className="border-t border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-3 text-xs font-semibold text-[var(--qros-muted)]">
      {isEn
        ? `Showing ${formatNumber(visibleCount)} / ${formatNumber(totalCount)} orders`
        : `Hiển thị ${formatNumber(visibleCount)} / ${formatNumber(totalCount)} đơn`}
    </div>
  );

  return (
    <DataTable
      variant="elevated"
      columns={columns}
      loading={loading && visibleCount === 0}
      loadingVariant="spinner"
      loadingText={isEn ? 'Loading data...' : 'Đang tải dữ liệu...'}
      isEmpty={dateGroups.length === 0}
      emptyIcon={Search}
      emptyMessage={isEn ? 'No matching orders found.' : 'Không tìm thấy đơn hàng nào phù hợp.'}
      theadClassName="border-b border-[var(--qros-line)] bg-[var(--qros-white)] text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]"
      tbodyClassName="divide-y divide-[var(--qros-line)]/75 text-sm"
      mobileContent={mobileContent}
      footer={footer}
    >
      {dateGroups.map((group) => (
        <Fragment key={group.dateKey}>
          <tr className="bg-[var(--qros-cream)]/85">
            <td colSpan={4} className="px-5 py-2.5 text-xs font-extrabold text-[var(--qros-forest-ink)]">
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
    </DataTable>
  );
}

export default OrderHistoryTable;
