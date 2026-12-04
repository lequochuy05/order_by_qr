import { ORDER_ITEM_STATUSES, ORDER_STATUSES } from '@entities/order';
import {
  formatCurrency,
  formatDateTime,
  formatOrderCode,
  formatOrderSource,
  formatPaymentMethod,
  formatPercent,
} from '@shared/lib';
import {
  getOrderDiscountAmount,
  getOrderFinalAmount,
  getOrderServiceChargeAmount,
  getOrderServiceChargePercent,
  getOrderSubtotalAmount,
  getOrderTaxAmount,
  getOrderTaxPercent,
} from '@entities/order';
import {
  X,
  Receipt,
  Clock,
  Utensils,
  Printer,
  RotateCw,
  UserCheck,
  CreditCard,
} from 'lucide-react';
import SharedModal from '@shared/ui/SharedModal.jsx';
import { useTranslation } from '@shared/lib/i18n';

export default function OrderDetailsModal({
  isOpen,
  onClose,
  order,
  reconcilingId,
  onPrint,
  onReconcile,
}) {
  const { isEn, language } = useTranslation('orders');
  if (!isOpen || !order) return null;
  const subtotalAmount = getOrderSubtotalAmount(order);
  const discountAmount = getOrderDiscountAmount(order);
  const serviceChargePercent = getOrderServiceChargePercent(order);
  const serviceChargeAmount = getOrderServiceChargeAmount(order);
  const taxPercent = getOrderTaxPercent(order);
  const taxAmount = getOrderTaxAmount(order);
  const finalAmount = getOrderFinalAmount(order);

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="right"
      backdropClassName="bg-slate-900/60 backdrop-blur-sm"
      ariaLabel="Chi tiết đơn hàng"
      className="max-w-md !p-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 p-6 transition-colors dark:border-slate-800/80">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-lg shadow-indigo-500/25">
            <Receipt size={20} />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
              {isEn ? 'Order details' : 'Chi tiết đơn hàng'}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
              {isEn ? 'Order ID' : 'Mã đơn'}:{' '}
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {formatOrderCode(order)}
              </span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 active:scale-95 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-5 overflow-y-auto p-6 custom-scrollbar">
        {/* Order Info Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/60">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <Clock size={12} /> {isEn ? 'Time' : 'Thời gian'}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {formatDateTime(order.createdAt)}
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/60">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <Utensils size={12} /> {isEn ? 'Table' : 'Bàn'}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {formatOrderSource(
                order.tableDisplayName ||
                  order.tableNumber ||
                  order.table?.displayName ||
                  order.table?.tableNumber
                  ? order
                  : { orderType: 'TAKEAWAY' },
                { language },
              )}
            </span>
          </div>
          {order.paidByName && (
            <div className="col-span-2 rounded-2xl border border-indigo-200/60 bg-indigo-50/60 p-3.5 dark:border-indigo-800/40 dark:bg-indigo-950/40">
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <UserCheck size={12} /> {isEn ? 'Cashier' : 'Thu ngân'}
              </span>
              <span className="text-xs font-bold uppercase text-indigo-900 dark:text-indigo-200">
                {order.paidByName}
              </span>
            </div>
          )}
          {order.paymentMethod && (
            <div className="col-span-2 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-900/60">
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <CreditCard size={12} /> {isEn ? 'Payment method' : 'Hình thức thanh toán'}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {formatPaymentMethod(order.paymentMethod, language)}
              </span>
            </div>
          )}
        </div>

        {/* Line Items */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
          <div className="border-b border-slate-200/80 bg-slate-50/60 px-5 py-3 dark:border-slate-800/80 dark:bg-slate-900/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              {isEn ? 'Items' : 'Danh sách món'}
            </h3>
          </div>
          <div className="p-5 space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800/60">
            {order.orderItems?.map((item, idx) => {
              const isCancelled = item.status === ORDER_ITEM_STATUSES.CANCELLED;
              return (
                <div
                  key={item.id ?? idx}
                  className={`flex justify-between items-start ${idx > 0 ? 'pt-3' : ''} ${
                    isCancelled ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold ${
                          isCancelled
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {item.itemNameSnapshot ||
                          item.menuItem?.name ||
                          item.combo?.name ||
                          (isEn ? 'Unknown item' : 'Món không tên')}
                      </span>
                      <span className="rounded-lg bg-indigo-50 border border-indigo-200/60 px-2 py-0.5 text-[10px] font-bold font-mono text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-800/40 dark:text-indigo-300">
                        x{item.quantity}
                      </span>
                      {isCancelled && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                          {isEn ? 'Cancelled' : 'Đã hủy'}
                        </span>
                      )}
                    </div>
                    {item.notes && (
                      <p className="mt-1 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <span
                    className={`whitespace-nowrap pl-4 font-mono font-bold text-xs ${
                      isCancelled
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {formatCurrency(item.lineTotal ?? item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financials */}
        <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800/80 dark:bg-slate-900/60">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{isEn ? 'Subtotal' : 'Tổng tiền món'}</span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(subtotalAmount)}
            </span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 text-xs">
              <span>{isEn ? 'Discount' : 'Khuyến mãi'}</span>
              <span className="font-mono font-bold">-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          {serviceChargeAmount > 0 && (
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {isEn
                  ? `Service charge${serviceChargePercent > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}`
                  : `Phí dịch vụ${serviceChargePercent > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}`}
              </span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                +{formatCurrency(serviceChargeAmount)}
              </span>
            </div>
          )}
          {taxAmount > 0 && (
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {isEn
                  ? `VAT${taxPercent > 0 ? ` (${formatPercent(taxPercent)})` : ''}`
                  : `Thuế VAT${taxPercent > 0 ? ` (${formatPercent(taxPercent)})` : ''}`}
              </span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                +{formatCurrency(taxAmount)}
              </span>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between border-t border-slate-200/80 pt-3 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              {isEn ? 'TOTAL' : 'THANH TOÁN'}
            </span>
            <span className="text-2xl font-black font-mono tracking-tight text-indigo-600 dark:text-indigo-400">
              {formatCurrency(finalAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex gap-3 border-t border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800/80 dark:bg-slate-900/60">
        <button
          onClick={() => onReconcile(order.id)}
          disabled={reconcilingId === order.id}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white py-3 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCw
            size={16}
            className={reconcilingId === order.id ? 'animate-spin text-indigo-600' : ''}
          />
          <span>
            {reconcilingId === order.id
              ? isEn
                ? 'Reconciling...'
                : 'Đang tra soát...'
              : isEn
                ? 'Reconcile'
                : 'Tra soát'}
          </span>
        </button>
        {order.status === ORDER_STATUSES.COMPLETED && (
          <button
            onClick={() => onPrint(order)}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/25 hover:from-emerald-500 hover:to-teal-500 active:scale-95"
          >
            <Printer size={16} />
            <span>{isEn ? 'Print receipt' : 'In biên lai'}</span>
          </button>
        )}
      </div>
    </SharedModal>
  );
}
