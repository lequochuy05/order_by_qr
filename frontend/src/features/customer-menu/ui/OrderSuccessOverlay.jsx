import { useEffect, useRef, useState } from 'react';
import { Check, UtensilsCrossed } from 'lucide-react';
import FoodPatternBackground from './FoodPatternBackground.jsx';

const OrderSuccessOverlay = ({
  isOpen,
  onClose,
  message = 'Đơn hàng của bạn đã được gửi đến quán.',
  imageUrl = null,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đặt món thành công"
      className="fixed inset-0 z-[70] flex justify-center bg-[var(--qros-forest-deep)]/90"
    >
      <div className="qros-menu qros-menu-no-scrollbar relative flex h-dvh w-full max-w-[430px] md:max-w-[390px] flex-col justify-between overflow-y-auto !bg-[var(--qros-forest)] text-white shadow-2xl">
        <FoodPatternBackground strokeColor="rgba(228, 227, 196, 0.16)" className="z-0" />

        <div className="relative z-10 flex flex-1 flex-col items-center px-[24px] text-center">
          {/* Checkmark circle: 116px, center (195, 112) => top 54px */}
          <div className="qros-menu-success-check qros-menu-pop-check mt-[54px] flex h-[116px] w-[116px] shrink-0 items-center justify-center rounded-full bg-[var(--qros-lime)]">
            <Check size={58} strokeWidth={4.2} className="text-[var(--qros-forest)]" />
          </div>

          {/* "Tuyệt vời!": Lobster 42px lime, y185 */}
          <p className="qros-menu-lobster mt-[15px] text-[42px] leading-[1.12] text-[var(--qros-lime)]">
            Tuyệt vời!
          </p>

          {/* "ĐẶT MÓN / THÀNH CÔNG": condensed 52px white, 2 lines, y245-380 */}
          <h2 className="qros-menu-condensed qros-menu-success-title mt-[10px] text-[52px] uppercase leading-[1.14] text-white">
            ĐẶT MÓN
            <br />
            THÀNH CÔNG
          </h2>

          {/* Subtitle: 16px white, y395 */}
          <p className="mt-[14px] max-w-[310px] text-[16px] font-normal leading-[1.35] text-white/95">
            {message}
          </p>

          {/* Dish photo circle: 280px total diameter, outer lime 11px, inner cream 16px */}
          <div className="qros-menu-success-photo mt-[24px] flex h-[280px] w-[280px] max-[370px]:h-[248px] max-[370px]:w-[248px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[11px] border-[var(--qros-lime)] bg-[var(--qros-cream-fixed)] p-[16px]">
            {imageUrl && !imgFailed ? (
              <img
                src={imageUrl}
                alt="Món đã đặt"
                onError={() => setImgFailed(true)}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--qros-skeleton-bg)]/45 text-[var(--qros-forest)]">
                <UtensilsCrossed size={64} strokeWidth={1.8} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA "ĐÓNG": x24-366, y768-828, height 60, radius 18, no divider/strip behind */}
        <div
          className="relative z-10 shrink-0 px-[24px] pt-[16px]"
          style={{ paddingBottom: 'calc(16px + var(--safe-area-inset-bottom))' }}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="qros-menu-condensed flex h-[60px] min-h-[60px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-[20px] uppercase tracking-[0.04em] text-white transition-transform active:scale-[0.98]"
          >
            ĐÓNG
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessOverlay;
