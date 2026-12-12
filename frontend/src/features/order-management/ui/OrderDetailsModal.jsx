import { Printer, RotateCw } from 'lucide-react';
import {
  ORDER_ITEM_STATUSES,
  ORDER_STATUSES,
  getOrderDiscountAmount,
  getOrderFinalAmount,
  getOrderServiceChargeAmount,
  getOrderServiceChargePercent,
  getOrderStatusMeta,
  getOrderSubtotalAmount,
  getOrderTaxAmount,
  getOrderTaxPercent,
} from '@entities/order';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatOrderCode,
  formatOrderSource,
  formatPaymentMethod,
  formatPercent,
  formatTime,
} from '@shared/lib';
import { SharedModal } from '@shared/ui';
import { useTranslation } from '@shared/lib/i18n';

const BARCODE_WIDTHS = [
  2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2,
  1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1,
];

const ReceiptSawtooth = ({ position = 'top' }) => (
  <div
    aria-hidden="true"
    className="h-3 w-full"
    style={
      position === 'top'
        ? {
            backgroundImage:
              'linear-gradient(135deg, transparent 50%, var(--qros-white) 50%), linear-gradient(225deg, transparent 50%, var(--qros-white) 50%)',
            backgroundSize: '14px 12px',
            backgroundRepeat: 'repeat-x',
          }
        : {
            backgroundImage:
              'linear-gradient(315deg, transparent 50%, var(--qros-white) 50%), linear-gradient(45deg, transparent 50%, var(--qros-white) 50%)',
            backgroundSize: '14px 12px',
            backgroundRepeat: 'repeat-x',
          }
    }
  />
);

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
  const items = order.orderItems || order.items || [];
  const isCompleted = order.status === ORDER_STATUSES.COMPLETED;
  const isCancelled = order.status === ORDER_STATUSES.CANCELLED;
  const statusMeta = getOrderStatusMeta(order.status, language);

  const stampColorClass = isCompleted
    ? 'border-[var(--qros-forest)] text-[var(--qros-forest)]'
    : isCancelled
      ? 'border-[var(--qros-muted)] text-[var(--qros-muted)]'
      : 'border-[var(--qros-orange)] text-[var(--qros-orange)]';

  const sourceLabel = formatOrderSource(
    order.orderType !== 'TAKEAWAY' &&
      (order.tableDisplayName ||
        order.tableNumber ||
        order.table?.displayName ||
        order.table?.tableNumber ||
        order.table?.name)
      ? order
      : { orderType: 'TAKEAWAY' },
    { language },
  );

  const paymentLabel = order.paymentMethod
    ? formatPaymentMethod(order.paymentMethod, language)
    : isCompleted
      ? isEn
        ? 'Paid'
        : 'Đã thanh toán'
      : isEn
        ? 'Unpaid'
        : 'Chưa thanh toán';

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={isEn ? 'Order receipt' : 'Hóa đơn đơn hàng'}
      className="max-w-[420px] !border-0 !bg-transparent !p-0 !shadow-none"
    >
      <div className="flex max-h-[92vh] flex-col">
        {/* Scrollable Receipt Paper */}
        <div className="custom-scrollbar overflow-y-auto px-1">
          <ReceiptSawtooth position="top" />

          <div className="bg-[var(--qros-white)] px-6 py-4 text-[var(--qros-ink)]">
            {/* Brand Header */}
            <div className="text-center">
              <div className="font-['Anton'] text-3xl tracking-wider text-[var(--qros-forest)]">
                QROS
              </div>
              <p className="text-sm font-bold italic text-[var(--qros-orange)]">
                {isEn ? 'Scan, order, enjoy' : 'Quét mã, gọi món, ăn ngon'}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--qros-muted)]">
                {isEn ? 'Payment receipt' : 'Hóa đơn thanh toán'}
              </p>
            </div>

            <div className="my-4 border-t-2 border-dashed border-[var(--qros-line)]" />

            {/* Receipt Title + Tilted Stamp */}
            <div className="relative mb-3 text-center">
              <span
                className={`absolute -top-4 right-0 -rotate-6 rounded-[8px] border-2 bg-[var(--qros-white)]/90 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${stampColorClass}`}
              >
                {statusMeta.label}
              </span>
              <h2 className="font-['Anton'] text-2xl uppercase tracking-wide text-[var(--qros-forest)]">
                {isEn ? 'RECEIPT' : 'HÓA ĐƠN'} {formatOrderCode(order)}
              </h2>
            </div>

            {/* Metadata */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--qros-muted)]">
                  {isEn ? 'Time' : 'Thời gian'}
                </span>
                <span className="font-bold text-[var(--qros-ink)]">
                  {formatTime(order.createdAt)} · {formatDate(order.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--qros-muted)]">
                  {isEn ? 'Table / Channel' : 'Bàn / Kênh'}
                </span>
                <span className="font-bold text-[var(--qros-ink)]">{sourceLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--qros-muted)]">
                  {isEn ? 'Payment' : 'Thanh toán'}
                </span>
                <span className="font-bold text-[var(--qros-ink)]">{paymentLabel}</span>
              </div>
              {order.paidByName && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--qros-muted)]">
                    {isEn ? 'Cashier' : 'Thu ngân'}
                  </span>
                  <span className="font-bold uppercase text-[var(--qros-ink)]">
                    {order.paidByName}
                  </span>
                </div>
              )}
            </div>

            <div className="my-4 border-t-2 border-dashed border-[var(--qros-line)]" />

            {/* Itemized Lines */}
            <div className="space-y-3">
              {items.map((item, idx) => {
                const itemCancelled = item.status === ORDER_ITEM_STATUSES.CANCELLED;
                const unitPrice = Number(item.unitPrice || 0);
                const lineTotal = Number(item.lineTotal ?? unitPrice * item.quantity);
                const name =
                  item.itemNameSnapshot ||
                  item.menuItem?.name ||
                  item.combo?.name ||
                  (isEn ? 'Unknown item' : 'Món không tên');

                return (
                  <div
                    key={item.id ?? idx}
                    className={`flex items-start justify-between gap-3 ${
                      itemCancelled ? 'opacity-55' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          itemCancelled
                            ? 'line-through text-[var(--qros-muted)]'
                            : 'text-[var(--qros-ink)]'
                        }`}
                      >
                        {name}
                      </p>
                      <p className="font-mono text-xs text-[var(--qros-muted)]">
                        {item.quantity} × {formatNumber(unitPrice)}
                      </p>
                      {item.notes && (
                        <p className="mt-0.5 text-[11px] font-semibold italic text-[var(--qros-orange)]">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 font-mono text-sm font-extrabold ${
                        itemCancelled
                          ? 'line-through text-[var(--qros-muted)]'
                          : 'text-[var(--qros-ink)]'
                      }`}
                    >
                      {formatNumber(lineTotal)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="my-4 border-t-2 border-dashed border-[var(--qros-line)]" />

            {/* Totals */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--qros-ink)]">
                  {isEn ? 'Subtotal' : 'Tạm tính'}
                </span>
                <span className="font-mono font-extrabold text-[var(--qros-ink)]">
                  {formatCurrency(subtotalAmount)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-[var(--qros-forest)]">
                  <span className="font-semibold">{isEn ? 'Discount' : 'Giảm giá'}</span>
                  <span className="font-mono font-bold">-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              {serviceChargeAmount > 0 && (
                <div className="flex items-center justify-between text-[var(--qros-muted)]">
                  <span className="font-semibold">
                    {isEn
                      ? `Service charge${serviceChargePercent > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}`
                      : `Phí dịch vụ${serviceChargePercent > 0 ? ` (${formatPercent(serviceChargePercent)})` : ''}`}
                  </span>
                  <span className="font-mono font-bold text-[var(--qros-ink)]">
                    +{formatCurrency(serviceChargeAmount)}
                  </span>
                </div>
              )}

              {taxAmount > 0 && (
                <div className="flex items-center justify-between text-[var(--qros-muted)]">
                  <span className="font-semibold">
                    {isEn
                      ? `VAT${taxPercent > 0 ? ` (${formatPercent(taxPercent)})` : ''}`
                      : `VAT${taxPercent > 0 ? ` (${formatPercent(taxPercent)})` : ''}`}
                  </span>
                  <span className="font-mono font-bold text-[var(--qros-ink)]">
                    +{formatCurrency(taxAmount)}
                  </span>
                </div>
              )}

              <div className="flex items-baseline justify-between pt-2">
                <span className="font-['Anton'] text-xl uppercase tracking-wide text-[var(--qros-forest)]">
                  {isEn ? 'TOTAL' : 'TỔNG CỘNG'}
                </span>
                <span className="font-['Anton'] text-2xl tracking-wide text-[var(--qros-forest)]">
                  {formatCurrency(finalAmount)}
                </span>
              </div>
            </div>

            {/* Decorative Barcode + Thank You */}
            <div className="mt-4 flex flex-col items-center">
              <div className="flex h-9 items-stretch justify-center gap-[2px] overflow-hidden opacity-90">
                {BARCODE_WIDTHS.map((w, idx) => (
                  <span
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="inline-block h-full bg-[var(--qros-ink)]"
                  />
                ))}
              </div>
              <p className="mt-2.5 text-base font-bold italic text-[var(--qros-orange)]">
                {isEn ? 'Thank you!' : 'Cảm ơn quý khách'}
              </p>
            </div>
          </div>

          <ReceiptSawtooth position="bottom" />
        </div>

        {/* Bottom Floating Pill Actions */}
        <div className="mt-3 flex items-center gap-3 px-1">
          {isCompleted ? (
            <button
              type="button"
              onClick={() => onPrint(order)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--qros-orange)] px-5 font-['Anton'] text-base uppercase tracking-wider text-white shadow-md transition hover:brightness-110 active:scale-[0.98]"
            >
              <Printer size={16} />
              <span>{isEn ? 'PRINT RECEIPT' : 'IN HÓA ĐƠN'}</span>
            </button>
          ) : !isCancelled ? (
            <button
              type="button"
              disabled={reconcilingId === order.id}
              onClick={() => onReconcile(order.id)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--qros-orange)] px-5 font-['Anton'] text-base uppercase tracking-wider text-white shadow-md transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              <RotateCw
                size={16}
                className={reconcilingId === order.id ? 'animate-spin' : ''}
              />
              <span>{isEn ? 'CHECK AGAIN' : 'KIỂM TRA LẠI'}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 font-['Anton'] text-base uppercase tracking-wider text-[var(--qros-forest)] shadow-md transition hover:bg-[var(--qros-white)] active:scale-[0.98]"
          >
            {isEn ? 'CLOSE' : 'ĐÓNG'}
          </button>
        </div>
      </div>
    </SharedModal>
  );
}
