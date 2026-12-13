import { useState } from 'react';
import { Loader2, Minus, Plus, UtensilsCrossed, X } from 'lucide-react';
import { calculateTaxAndServiceCharge } from '@entities/order';
import { formatCurrency, formatOrderSource, formatPercent, formatStatus } from '@shared/lib';
import { SharedModal } from '@shared/ui';
import OrderPriceBreakdown from './OrderPriceBreakdown.jsx';

const CartItemThumbnail = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[var(--qros-cream)]">
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <UtensilsCrossed size={22} className="text-[var(--qros-muted)]/60" />
      )}
    </div>
  );
};

const CartModal = ({
  isOpen,
  onClose,
  cart,
  tableNumber = null,
  activePromotion = null,
  restaurantSettings = null,
  handleUpdateCartItemQty,
  handleUpdateCartComboQty,
  handleUpdateNote,
  crossSellItems,
  setCrossSellItems,
  handleAddToCart,
  getCartItemQty,
  calculateTotal,
  isSubmitting,
  orderingBlocked = false,
  orderingBlockMessage = '',
  handleSubmitOrder,
}) => {
  if (!isOpen) return null;

  const itemEntries = Object.entries(cart.items || {});
  const comboEntries = Object.entries(cart.combos || {});
  const isEmpty = itemEntries.length === 0 && comboEntries.length === 0;

  const hasUnavailableCartEntry =
    itemEntries.some(([, item]) => item?.available === false) ||
    comboEntries.some(([, combo]) => combo?.available === false);
  const subtotal = calculateTotal();
  const promotionPercent = Number(activePromotion?.discountPercent || 0);
  const promotionDiscount =
    promotionPercent > 0 ? Math.min(subtotal, Math.round((subtotal * promotionPercent) / 100)) : 0;
  const charges = calculateTaxAndServiceCharge(subtotal, promotionDiscount, restaurantSettings);
  const finalTotal = charges.finalAmount;
  const showBreakdown =
    promotionDiscount > 0 || charges.serviceChargeAmount > 0 || charges.taxAmount > 0;
  const tableLabel = formatOrderSource(tableNumber);

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="bottom"
      closeOnBackdrop
      ariaLabel="Giỏ hàng của bạn"
      backdropClassName="bg-[var(--qros-forest)]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu !max-h-[calc(100dvh-84px)] sm:!max-h-[calc(100dvh-142px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[28px] !rounded-b-none !border-0 !bg-[var(--qros-cream)] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[var(--qros-cream)]"
    >
      {/* Header sheet: GIỎ HÀNG CỦA BẠN + Bàn 01 + Nút × tròn 44 */}
      <div className="shrink-0 px-[16px] pt-[22px] pb-[14px]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="qros-menu-condensed text-[36px] min-[380px]:text-[42px] uppercase leading-[1.02] text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
              GIỎ HÀNG CỦA BẠN
            </h3>
            <p className="qros-menu-lobster mt-[2px] text-[28px] leading-[1.12] text-[var(--qros-orange)]">
              {tableLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-white text-[var(--qros-forest)] shadow-xs transition-transform active:scale-95 dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)]"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Scrollable body: Cart items + Cross-sell */}
      <div className="qros-menu-no-scrollbar flex-1 overflow-y-auto px-[16px] pt-[4px] pb-[12px]">
        {isEmpty ? (
          <div className="rounded-[22px] border border-[var(--qros-line)] bg-white p-8 text-center dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]">
            <p className="text-[14px] font-semibold text-[var(--qros-muted)]">
              Giỏ hàng của bạn đang trống.
            </p>
          </div>
        ) : (
          <div className="space-y-[12px]">
            {itemEntries.map(([id, item]) => (
              <div
                key={id}
                className="rounded-[22px] border border-[var(--qros-line)]/70 bg-white p-[16px] shadow-[0_2px_10px_rgba(23,72,42,0.04)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
              >
                <div className="flex items-start gap-[12px]">
                  <CartItemThumbnail src={item.img} alt={item.name} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[16px] font-semibold leading-[1.25] text-[var(--qros-ink)]">
                        {item.name}
                      </p>
                      {item.available === false && (
                        <span className="rounded-full bg-[var(--qros-soldout-bg)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--qros-danger-ink)]">
                          {formatStatus('available', false).label}
                        </span>
                      )}
                    </div>

                    {item.selectedOptionObjs?.length > 0 && (
                      <p className="mt-[2px] text-[12px] font-medium leading-[1.3] text-[var(--qros-muted)]">
                        ({item.selectedOptionObjs.map((o) => o.valueName).join(', ')})
                      </p>
                    )}

                    <p className="mt-[5px] text-[22px] font-extrabold tabular-nums leading-none text-[var(--qros-forest-ink)]">
                      {formatCurrency(item.qty * item.price)}
                    </p>
                  </div>
                </div>

                {/* Quantity stepper right-aligned: compact 36px circles with 44x44 tap hitbox */}
                <div className="mt-[8px] flex items-center justify-end gap-[10px]">
                  <button
                    type="button"
                    onClick={() => handleUpdateCartItemQty(id, item.qty - 1)}
                    aria-label={`Giảm số lượng ${item.name}`}
                    className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-white text-[var(--qros-forest)] transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-ink)]"
                  >
                    <Minus size={15} strokeWidth={2.4} />
                  </button>
                  <span className="min-w-[18px] text-center text-[17px] font-bold leading-none text-[var(--qros-ink)]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateCartItemQty(id, item.qty + 1)}
                    aria-label={`Tăng số lượng ${item.name}`}
                    className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-forest)] text-white transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:bg-[var(--qros-lime)] dark:text-[var(--qros-forest)]"
                  >
                    <Plus size={15} strokeWidth={2.4} />
                  </button>
                </div>

                {/* Note input: height 46, radius 14, 1px border */}
                <input
                  type="text"
                  maxLength={255}
                  placeholder="Ghi chú thêm (cay, ít đá...)"
                  value={item.note || ''}
                  onChange={(e) => handleUpdateNote(id, e.target.value, false)}
                  className="mt-[12px] h-[46px] w-full rounded-[12px] border border-[var(--qros-line)] bg-white px-[14px] text-[13px] font-medium text-[var(--qros-ink)] placeholder:text-[var(--qros-muted)]/65 outline-none transition-colors focus:border-[var(--qros-forest)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-ink)] dark:placeholder:text-[var(--qros-muted)]/60 dark:focus:border-[var(--qros-lime)]"
                />
              </div>
            ))}

            {comboEntries.map(([id, combo]) => (
              <div
                key={id}
                className="rounded-[22px] border border-[var(--qros-line)]/70 bg-white p-[16px] shadow-[0_2px_10px_rgba(23,72,42,0.04)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
              >
                <div className="flex items-start gap-[12px]">
                  <CartItemThumbnail src={combo.img} alt={combo.name} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[var(--qros-lime)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--qros-forest)]">
                        Combo
                      </span>
                      <p className="text-[16px] font-semibold leading-[1.25] text-[var(--qros-ink)]">
                        {combo.name}
                      </p>
                      {combo.available === false && (
                        <span className="rounded-full bg-[var(--qros-soldout-bg)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--qros-danger-ink)]">
                          {formatStatus('available', false).label}
                        </span>
                      )}
                    </div>

                    <p className="mt-[6px] text-[22px] font-extrabold tabular-nums leading-none text-[var(--qros-forest-ink)]">
                      {formatCurrency(combo.qty * combo.price)}
                    </p>
                  </div>
                </div>

                {handleUpdateCartComboQty && (
                  <div className="mt-[8px] flex items-center justify-end gap-[10px]">
                    <button
                      type="button"
                      onClick={() => handleUpdateCartComboQty(id, combo.qty - 1)}
                      aria-label={`Giảm số lượng Combo ${combo.name}`}
                      className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[var(--qros-line)] bg-white text-[var(--qros-forest)] transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-ink)]"
                    >
                      <Minus size={15} strokeWidth={2.4} />
                    </button>
                    <span className="min-w-[18px] text-center text-[17px] font-bold leading-none text-[var(--qros-ink)]">
                      {combo.qty}
                    </span>
                    <button
                      type="button"
                      disabled={combo.available === false}
                      onClick={() => handleUpdateCartComboQty(id, combo.qty + 1)}
                      aria-label={`Tăng số lượng Combo ${combo.name}`}
                      className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full bg-[var(--qros-forest)] text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 before:absolute before:-inset-[4px] before:content-[''] dark:bg-[var(--qros-lime)] dark:text-[var(--qros-forest)]"
                    >
                      <Plus size={15} strokeWidth={2.4} />
                    </button>
                  </div>
                )}

                <input
                  type="text"
                  maxLength={255}
                  placeholder="Ghi chú cho combo..."
                  value={combo.note || ''}
                  onChange={(e) => handleUpdateNote(id, e.target.value, true)}
                  className="mt-[12px] h-[46px] w-full rounded-[12px] border border-[var(--qros-line)] bg-white px-[14px] text-[13px] font-medium text-[var(--qros-ink)] placeholder:text-[var(--qros-muted)]/65 outline-none transition-colors focus:border-[var(--qros-forest)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)] dark:text-[var(--qros-ink)] dark:placeholder:text-[var(--qros-muted)]/60 dark:focus:border-[var(--qros-lime)]"
                />
              </div>
            ))}
          </div>
        )}

        {/* Cross-sell: THÊM VÀO CHO ĐỦ VỊ? */}
        {crossSellItems?.length > 0 && (
          <div className="mt-[22px]">
            <div className="mb-[12px] flex items-center justify-between gap-2">
              <h4 className="text-[20px] font-semibold uppercase leading-tight text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
                THÊM VÀO CHO ĐỦ VỊ?
              </h4>
              <button
                type="button"
                onClick={() => setCrossSellItems([])}
                aria-label="Ẩn gợi ý thêm món"
                className="relative flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full text-[var(--qros-muted)] transition-colors hover:bg-white/70 before:absolute before:-inset-[8px] before:content-[''] dark:text-[var(--qros-muted)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="qros-menu-no-scrollbar flex items-stretch gap-[12px] overflow-x-auto pb-1">
              {crossSellItems.map((item) => {
                const hasOptions = item.itemOptions?.length > 0;
                const available = item.available !== false;

                return (
                  <div
                    key={item.id}
                    className="flex min-h-[118px] w-[calc((100%-12px)/2)] min-w-[152px] max-w-[168px] shrink-0 flex-col justify-between rounded-[20px] border border-[var(--qros-line)]/60 bg-white p-[12px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
                  >
                    <div>
                      <p className="line-clamp-2 min-h-[34px] text-[14px] font-semibold leading-[17px] text-[var(--qros-ink)]">
                        {item.name}
                      </p>
                      <p className="mt-[6px] text-[15px] font-bold leading-none text-[var(--qros-forest-ink)]">
                        {formatCurrency(item.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!available}
                      onClick={() =>
                        handleAddToCart(item, getCartItemQty(item) + 1, false, hasOptions)
                      }
                      className="relative mt-[10px] flex h-[32px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--qros-lime)] text-[13px] font-bold text-[var(--qros-forest)] transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-[var(--qros-soldout-bg)] disabled:text-[var(--qros-danger-ink)] before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
                    >
                      {!available
                        ? formatStatus('available', false).label
                        : hasOptions
                          ? 'Tùy chọn'
                          : '+ Thêm'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary & Confirm Button */}
      <div
        className="shrink-0 bg-[var(--qros-cream)] px-[16px] pt-[10px] dark:bg-[var(--qros-cream)]"
        style={{ paddingBottom: 'calc(18px + var(--safe-area-inset-bottom))' }}
      >
        <OrderPriceBreakdown
          variant="cart"
          showBreakdown={showBreakdown}
          subtotalAmount={subtotal}
          promotionDiscountAmount={promotionDiscount}
          promotionLabel={
            activePromotion
              ? `${activePromotion.name} -${formatPercent(activePromotion.discountPercent)}`
              : ''
          }
          serviceChargePercent={charges.serviceChargePercent}
          serviceChargeAmount={charges.serviceChargeAmount}
          taxPercent={charges.taxPercent}
          taxAmount={charges.taxAmount}
          finalAmount={finalTotal}
          subtotalLabel="Tạm tính"
          totalLabel={showBreakdown ? 'TỔNG DỰ KIẾN' : 'TỔNG CỘNG'}
        />

        <button
          type="button"
          disabled={isSubmitting || orderingBlocked || hasUnavailableCartEntry || isEmpty}
          onClick={handleSubmitOrder}
          className="qros-menu-condensed mt-[14px] flex h-[52px] min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qros-orange)] text-[20px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[var(--qros-line)] disabled:text-[var(--qros-muted)]"
        >
          {isSubmitting && <Loader2 className="animate-spin" size={18} />}
          {orderingBlocked
            ? 'BÀN ĐANG THANH TOÁN'
            : hasUnavailableCartEntry
              ? 'CÓ MÓN ĐÃ HẾT'
              : isSubmitting
                ? 'ĐANG XỬ LÝ...'
                : 'XÁC NHẬN ĐẶT MÓN'}
        </button>

        {hasUnavailableCartEntry && !orderingBlocked && (
          <p className="mt-2 text-center text-[12px] font-semibold text-[var(--qros-orange)]">
            Vui lòng bỏ món hoặc combo đã hết khỏi giỏ trước khi đặt.
          </p>
        )}
        {orderingBlocked && orderingBlockMessage && (
          <p className="mt-2 text-center text-[12px] font-semibold text-[var(--qros-orange)]">
            {orderingBlockMessage}
          </p>
        )}
      </div>
    </SharedModal>
  );
};

export default CartModal;
