import { useState } from 'react';
import { Loader2, Minus, Plus, UtensilsCrossed, X } from 'lucide-react';
import { calculateTaxAndServiceCharge } from '@entities/order';
import { formatCurrency, formatOrderSource, formatPercent, formatStatus } from '@shared/lib';
import SharedModal from '@shared/ui/SharedModal.jsx';

const CartItemThumbnail = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#FBF5E6] dark:bg-[#0D2416]">
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <UtensilsCrossed size={22} className="text-[#55624F]/60 dark:text-[#B9C7B0]/60" />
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
      backdropClassName="bg-[#17482A]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu !max-h-[calc(100dvh-84px)] sm:!max-h-[calc(100dvh-142px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[28px] !rounded-b-none !border-0 !bg-[#FBF5E6] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[#0D2416]"
    >
      {/* Header sheet: GIỎ HÀNG CỦA BẠN + Bàn 01 + Nút × tròn 44 */}
      <div className="shrink-0 px-[16px] pt-[22px] pb-[14px]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="qros-menu-condensed text-[36px] min-[380px]:text-[42px] uppercase leading-[1.02] text-[#17482A] dark:text-[#FBF5E6]">
              GIỎ HÀNG CỦA BẠN
            </h3>
            <p className="qros-menu-lobster mt-[2px] text-[28px] leading-[1.12] text-[#C4471A]">
              {tableLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8DFC8] bg-white text-[#17482A] shadow-xs transition-transform active:scale-95 dark:border-[#28563A] dark:bg-[#143521] dark:text-[#FBF5E6]"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Scrollable body: Cart items + Cross-sell */}
      <div className="qros-menu-no-scrollbar flex-1 overflow-y-auto px-[16px] pt-[4px] pb-[12px]">
        {isEmpty ? (
          <div className="rounded-[22px] border border-[#E8DFC8] bg-white p-8 text-center dark:border-[#28563A] dark:bg-[#143521]">
            <p className="text-[14px] font-semibold text-[#55624F] dark:text-[#B9C7B0]">
              Giỏ hàng của bạn đang trống.
            </p>
          </div>
        ) : (
          <div className="space-y-[12px]">
            {itemEntries.map(([id, item]) => (
              <div
                key={id}
                className="rounded-[22px] border border-[#E8DFC8]/70 bg-white p-[16px] shadow-[0_2px_10px_rgba(23,72,42,0.04)] dark:border-[#28563A] dark:bg-[#143521]"
              >
                <div className="flex items-start gap-[12px]">
                  <CartItemThumbnail src={item.img} alt={item.name} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[16px] font-semibold leading-[1.25] text-[#1C2A1B] dark:text-[#FBF5E6]">
                        {item.name}
                      </p>
                      {item.available === false && (
                        <span className="rounded-full bg-[#FDECEA] px-2 py-0.5 text-[10px] font-bold uppercase text-[#C4471A]">
                          {formatStatus('available', false).label}
                        </span>
                      )}
                    </div>

                    {item.selectedOptionObjs?.length > 0 && (
                      <p className="mt-[2px] text-[12px] font-medium leading-[1.3] text-[#55624F] dark:text-[#B9C7B0]">
                        ({item.selectedOptionObjs.map((o) => o.valueName).join(', ')})
                      </p>
                    )}

                    <p className="mt-[5px] text-[22px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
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
                    className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#E8DFC8] bg-white text-[#17482A] transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#FBF5E6]"
                  >
                    <Minus size={15} strokeWidth={2.4} />
                  </button>
                  <span className="min-w-[18px] text-center text-[17px] font-bold leading-none text-[#1C2A1B] dark:text-[#FBF5E6]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateCartItemQty(id, item.qty + 1)}
                    aria-label={`Tăng số lượng ${item.name}`}
                    className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full bg-[#17482A] text-white transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:bg-[#C3D62F] dark:text-[#17482A]"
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
                  className="mt-[12px] h-[46px] w-full rounded-[14px] border border-[#E8DFC8] bg-white px-[14px] text-[13px] font-medium text-[#1C2A1B] placeholder:text-[#55624F]/65 outline-none transition-colors focus:border-[#17482A] dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#FBF5E6] dark:placeholder:text-[#B9C7B0]/60 dark:focus:border-[#C3D62F]"
                />
              </div>
            ))}

            {comboEntries.map(([id, combo]) => (
              <div
                key={id}
                className="rounded-[22px] border border-[#E8DFC8]/70 bg-white p-[16px] shadow-[0_2px_10px_rgba(23,72,42,0.04)] dark:border-[#28563A] dark:bg-[#143521]"
              >
                <div className="flex items-start gap-[12px]">
                  <CartItemThumbnail src={combo.img} alt={combo.name} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#C3D62F] px-2 py-0.5 text-[10px] font-bold uppercase text-[#17482A]">
                        Combo
                      </span>
                      <p className="text-[16px] font-semibold leading-[1.25] text-[#1C2A1B] dark:text-[#FBF5E6]">
                        {combo.name}
                      </p>
                      {combo.available === false && (
                        <span className="rounded-full bg-[#FDECEA] px-2 py-0.5 text-[10px] font-bold uppercase text-[#C4471A]">
                          {formatStatus('available', false).label}
                        </span>
                      )}
                    </div>

                    <p className="mt-[6px] text-[22px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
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
                      className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#E8DFC8] bg-white text-[#17482A] transition-transform active:scale-95 before:absolute before:-inset-[4px] before:content-[''] dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#FBF5E6]"
                    >
                      <Minus size={15} strokeWidth={2.4} />
                    </button>
                    <span className="min-w-[18px] text-center text-[17px] font-bold leading-none text-[#1C2A1B] dark:text-[#FBF5E6]">
                      {combo.qty}
                    </span>
                    <button
                      type="button"
                      disabled={combo.available === false}
                      onClick={() => handleUpdateCartComboQty(id, combo.qty + 1)}
                      aria-label={`Tăng số lượng Combo ${combo.name}`}
                      className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full bg-[#17482A] text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 before:absolute before:-inset-[4px] before:content-[''] dark:bg-[#C3D62F] dark:text-[#17482A]"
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
                  className="mt-[12px] h-[46px] w-full rounded-[14px] border border-[#E8DFC8] bg-white px-[14px] text-[13px] font-medium text-[#1C2A1B] placeholder:text-[#55624F]/65 outline-none transition-colors focus:border-[#17482A] dark:border-[#28563A] dark:bg-[#0D2416] dark:text-[#FBF5E6] dark:placeholder:text-[#B9C7B0]/60 dark:focus:border-[#C3D62F]"
                />
              </div>
            ))}
          </div>
        )}

        {/* Cross-sell: THÊM VÀO CHO ĐỦ VỊ? */}
        {crossSellItems?.length > 0 && (
          <div className="mt-[22px]">
            <div className="mb-[12px] flex items-center justify-between gap-2">
              <h4 className="text-[20px] font-semibold uppercase leading-tight text-[#17482A] dark:text-[#FBF5E6]">
                THÊM VÀO CHO ĐỦ VỊ?
              </h4>
              <button
                type="button"
                onClick={() => setCrossSellItems([])}
                aria-label="Ẩn gợi ý thêm món"
                className="relative flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full text-[#55624F] transition-colors hover:bg-white/70 before:absolute before:-inset-[8px] before:content-[''] dark:text-[#B9C7B0]"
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
                    className="flex min-h-[118px] w-[calc((100%-12px)/2)] min-w-[152px] max-w-[168px] shrink-0 flex-col justify-between rounded-[20px] border border-[#E8DFC8]/60 bg-white p-[12px] dark:border-[#28563A] dark:bg-[#143521]"
                  >
                    <div>
                      <p className="line-clamp-2 min-h-[34px] text-[14px] font-semibold leading-[17px] text-[#1C2A1B] dark:text-[#FBF5E6]">
                        {item.name}
                      </p>
                      <p className="mt-[6px] text-[15px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
                        {formatCurrency(item.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!available}
                      onClick={() =>
                        handleAddToCart(item, getCartItemQty(item) + 1, false, hasOptions)
                      }
                      className="relative mt-[10px] flex h-[32px] w-full cursor-pointer items-center justify-center rounded-full bg-[#C3D62F] text-[13px] font-bold text-[#17482A] transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-[#FDECEA] disabled:text-[#C4471A] before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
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
        className="shrink-0 bg-[#FBF5E6] px-[16px] pt-[10px] dark:bg-[#0D2416]"
        style={{ paddingBottom: 'calc(18px + var(--safe-area-inset-bottom))' }}
      >
        {showBreakdown ? (
          <div className="space-y-[8px]">
            <div className="flex items-center justify-between text-[16px] font-medium text-[#1C2A1B] dark:text-[#FBF5E6]">
              <span>Tạm tính</span>
              <span className="font-bold">{formatCurrency(subtotal)}</span>
            </div>

            {promotionDiscount > 0 && (
              <div className="flex items-center justify-between gap-2 text-[15px] font-medium text-[#C4471A]">
                <span className="truncate">
                  {activePromotion.name} -{formatPercent(activePromotion.discountPercent)}
                </span>
                <span className="shrink-0 font-bold">-{formatCurrency(promotionDiscount)}</span>
              </div>
            )}

            {charges.serviceChargeAmount > 0 && (
              <div className="flex items-center justify-between gap-2 text-[14px] font-medium text-[#55624F] dark:text-[#B9C7B0]">
                <span>Phí dịch vụ ({formatPercent(charges.serviceChargePercent)})</span>
                <span className="shrink-0 font-semibold text-[#1C2A1B] dark:text-[#FBF5E6]">
                  +{formatCurrency(charges.serviceChargeAmount)}
                </span>
              </div>
            )}

            {charges.taxAmount > 0 && (
              <div className="flex items-center justify-between gap-2 text-[14px] font-medium text-[#55624F] dark:text-[#B9C7B0]">
                <span>Thuế VAT ({formatPercent(charges.taxPercent)})</span>
                <span className="shrink-0 font-semibold text-[#1C2A1B] dark:text-[#FBF5E6]">
                  +{formatCurrency(charges.taxAmount)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between border-t border-[#8EAB41] pt-[10px]">
              <span className="text-[18px] font-bold uppercase text-[#1C2A1B] dark:text-[#FBF5E6]">
                TỔNG DỰ KIẾN
              </span>
              <span className="text-[26px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
                {formatCurrency(finalTotal)}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-baseline justify-between border-t border-[#8EAB41] pt-[10px]">
            <span className="text-[18px] font-bold uppercase text-[#1C2A1B] dark:text-[#FBF5E6]">
              TỔNG CỘNG
            </span>
            <span className="text-[26px] font-bold leading-none text-[#17482A] dark:text-[#C3D62F]">
              {formatCurrency(subtotal)}
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={isSubmitting || orderingBlocked || hasUnavailableCartEntry || isEmpty}
          onClick={handleSubmitOrder}
          className="qros-menu-condensed mt-[14px] flex h-[52px] min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[20px] bg-[#C4471A] text-[20px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E8DFC8] disabled:text-[#55624F]"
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
          <p className="mt-2 text-center text-[12px] font-semibold text-[#C4471A]">
            Vui lòng bỏ món hoặc combo đã hết khỏi giỏ trước khi đặt.
          </p>
        )}
        {orderingBlocked && orderingBlockMessage && (
          <p className="mt-2 text-center text-[12px] font-semibold text-[#C4471A]">
            {orderingBlockMessage}
          </p>
        )}
      </div>
    </SharedModal>
  );
};

export default CartModal;
