import React from 'react';
import { Receipt } from 'lucide-react';
import { getOrderFinalAmount, getOrderStatusMeta } from '@entities/order';
import { formatCurrency, formatOrderCode, formatOrderSource, formatTime } from '@shared/lib';

const RecentOrdersCard = ({ recentOrders, isEn, language }) => (
  <div className="qros-admin-tray">
    <div className="mb-4">
      <h3 className="qros-admin-sh-title">{isEn ? 'Recent orders' : 'Đơn hàng mới nhất'}</h3>
      <p className="qros-admin-sh-sc">{isEn ? 'Today transactions' : 'Trong ca hôm nay'}</p>
    </div>

    <div className="space-y-3">
      {recentOrders.map((order, idx) => {
        const orderAmount = order.finalAmount ?? getOrderFinalAmount(order);
        const statusMeta = getOrderStatusMeta(order.status, language);
        const hasTable = Boolean(
          order.orderType !== 'TAKEAWAY' &&
            (order.tableDisplayName ||
              order.tableNumber ||
              order.table?.displayName ||
              order.table?.tableNumber),
        );
        const sourceLabel = formatOrderSource(hasTable ? order : { orderType: 'TAKEAWAY' }, {
          language,
        });

        return (
          <div
            key={order.id || idx}
            className="qros-admin-item flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]">
                <Receipt size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-[var(--qros-ink)]">
                    {formatOrderCode(order)}
                  </span>
                  <span className="rounded-full bg-[var(--qros-cream)] px-2 py-0.5 text-[10px] font-bold text-[var(--qros-forest-ink)]">
                    {sourceLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--qros-muted)]">
                  {formatTime(order.paymentTime || order.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1 text-right">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusMeta.classes}`}>
                {statusMeta.label}
              </span>
              <span className="font-mono text-xs font-extrabold text-[var(--qros-orange)]">
                {formatCurrency(orderAmount)}
              </span>
            </div>
          </div>
        );
      })}

      {recentOrders.length === 0 && (
        <div className="py-8 text-center text-xs text-[var(--qros-muted)]">
          {isEn ? 'No orders today yet.' : 'Chưa phát sinh đơn hàng nào hôm nay.'}
        </div>
      )}
    </div>
  </div>
);

export default RecentOrdersCard;
