import { Eye, Printer, RotateCw, ShoppingBag } from 'lucide-react';

import { getOrderFinalAmount, getOrderStatusMeta, ORDER_STATUSES } from '@entities/order';
import { formatCurrency, formatOrderCode, formatOrderSource, formatTime } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const getOrderItemsSummary = (order, isEn = false) => {
  const items = order?.orderItems || order?.items || [];
  if (items.length === 0) return isEn ? 'No items' : 'Không có món';
  const first = items[0];
  const firstName =
    first.itemNameSnapshot ||
    first.menuItem?.name ||
    first.combo?.name ||
    (isEn ? 'Item' : 'Món');
  const remaining = items.length - 1;
  return { firstName, remaining };
};

const getStatusPillClass = (status) => {
  if (status === ORDER_STATUSES.COMPLETED) {
    return 'bg-[var(--qros-lime)] text-[var(--qros-forest)] border-transparent';
  }
  if (status === ORDER_STATUSES.AWAITING_PAYMENT) {
    return 'bg-[var(--qros-orange)] text-white border-transparent';
  }
  if (status === ORDER_STATUSES.CANCELLED) {
    return 'bg-[var(--qros-cream)] text-[var(--qros-muted)] border-[var(--qros-line)]';
  }
  return 'bg-[var(--qros-white)] text-[var(--qros-forest)] border-[var(--qros-forest)]/45';
};

export function OrderHistoryMobileCard({ order, onSelect }) {
  const { isEn, language } = useTranslation('orders');
  const isCancelled = order.status === ORDER_STATUSES.CANCELLED;
  const hasTable = Boolean(
    order.orderType !== 'TAKEAWAY' &&
      (order.tableDisplayName ||
        order.tableNumber ||
        order.table?.displayName ||
        order.table?.tableNumber ||
        order.table?.name),
  );
  const sourceLabel = formatOrderSource(
    hasTable
      ? {
          orderType: order.orderType,
          tableDisplayName: order.tableDisplayName || order.table?.displayName,
          tableNumber: order.tableNumber || order.table?.tableNumber || order.table?.name,
        }
      : { orderType: 'TAKEAWAY' },
    { language },
  );
  const itemsSummary = getOrderItemsSummary(order, isEn);
  const statusMeta = getOrderStatusMeta(order.status, language);

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      className="flex w-full flex-col gap-2 border-b border-[var(--qros-line)]/80 bg-[var(--qros-white)] px-4 py-3.5 text-left transition active:bg-[var(--qros-cream)]/60 last:border-b-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-black text-[var(--qros-forest)]">
          {formatOrderCode(order)}
        </span>

        {hasTable ? (
          <span className="inline-flex rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/80 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-forest)]">
            {sourceLabel}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qros-orange)]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-orange)]">
            <ShoppingBag size={11} />
            {sourceLabel}
          </span>
        )}

        <span
          className={`font-mono text-sm font-black ${
            isCancelled
              ? 'line-through text-[var(--qros-muted)]'
              : 'text-[var(--qros-forest)]'
          }`}
        >
          {formatCurrency(getOrderFinalAmount(order))}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--qros-ink)]">
          {typeof itemsSummary === 'string' ? (
            itemsSummary
          ) : (
            <>
              {itemsSummary.firstName}
              {itemsSummary.remaining > 0 && (
                <span className="ml-1 font-bold text-[var(--qros-muted)]">
                  +{itemsSummary.remaining} {isEn ? 'items' : 'món'}
                </span>
              )}
            </>
          )}
        </p>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${getStatusPillClass(
            order.status,
          )}`}
        >
          {statusMeta.label}
        </span>
      </div>
    </button>
  );
}

function OrderHistoryRow({ order, isReconciling, onSelect, onPrint, onReconcile }) {
  const { isEn, language } = useTranslation('orders');
  const isCancelled = order.status === ORDER_STATUSES.CANCELLED;
  const isCompleted = order.status === ORDER_STATUSES.COMPLETED;
  const hasTable = Boolean(
    order.orderType !== 'TAKEAWAY' &&
      (order.tableDisplayName ||
        order.tableNumber ||
        order.table?.displayName ||
        order.table?.tableNumber ||
        order.table?.name),
  );
  const sourceLabel = formatOrderSource(
    hasTable
      ? {
          orderType: order.orderType,
          tableDisplayName: order.tableDisplayName || order.table?.displayName,
          tableNumber: order.tableNumber || order.table?.tableNumber || order.table?.name,
        }
      : { orderType: 'TAKEAWAY' },
    { language },
  );
  const itemsSummary = getOrderItemsSummary(order, isEn);
  const statusMeta = getOrderStatusMeta(order.status, language);

  return (
    <tr
      className="group cursor-pointer bg-[var(--qros-white)] transition-colors hover:bg-[var(--qros-cream)]/45"
      onClick={() => onSelect(order)}
    >
      <td className="px-5 py-3.5 font-mono text-xs font-black text-[var(--qros-forest)]">
        {formatOrderCode(order)}
      </td>
      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--qros-ink)]">
        {formatTime(order.createdAt)}
      </td>
      <td className="px-4 py-3.5">
        {hasTable ? (
          <span className="inline-flex rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/80 px-3 py-1 text-xs font-extrabold text-[var(--qros-forest)]">
            {sourceLabel}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-orange)]/10 px-3 py-1 text-xs font-extrabold text-[var(--qros-orange)]">
            <ShoppingBag size={12} /> {sourceLabel}
          </span>
        )}
      </td>
      <td className="max-w-[230px] px-4 py-3.5 text-xs font-medium text-[var(--qros-ink)]">
        <span className="block truncate">
          {typeof itemsSummary === 'string'
            ? itemsSummary
            : itemsSummary.remaining > 0
              ? `${itemsSummary.firstName} +${itemsSummary.remaining}`
              : itemsSummary.firstName}
        </span>
      </td>
      <td
        className={`px-4 py-3.5 text-right font-mono text-xs font-black ${
          isCancelled ? 'line-through text-[var(--qros-muted)]' : 'text-[var(--qros-forest)]'
        }`}
      >
        {formatCurrency(getOrderFinalAmount(order))}
      </td>
      <td className="px-4 py-3.5">
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-extrabold ${getStatusPillClass(
            order.status,
          )}`}
        >
          {statusMeta.label}
        </span>
      </td>
      <td className="px-5 py-3.5 text-right">
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {isCompleted ? (
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] active:scale-95"
              title={isEn ? 'Print receipt' : 'In hóa đơn'}
              onClick={() => onPrint(order)}
            >
              <Printer size={15} />
            </button>
          ) : !isCancelled ? (
            <button
              type="button"
              disabled={isReconciling}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-forest)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              title={isEn ? 'Reconcile payment' : 'Tra soát thanh toán'}
              onClick={() => onReconcile(order.id)}
            >
              <RotateCw
                size={15}
                className={isReconciling ? 'animate-spin text-[var(--qros-orange)]' : ''}
              />
            </button>
          ) : null}

          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-orange)]/15 hover:text-[var(--qros-orange)] active:scale-95"
            title={isEn ? 'View details' : 'Xem chi tiết'}
            onClick={() => onSelect(order)}
          >
            <Eye size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default OrderHistoryRow;
