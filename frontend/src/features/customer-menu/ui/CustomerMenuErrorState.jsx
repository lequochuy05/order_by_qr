import { WifiOff } from 'lucide-react';

import FoodPatternBackground from './FoodPatternBackground.jsx';

export default function CustomerMenuErrorState({ isDarkMode, errorMessage, onRetry }) {
  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="qros-menu relative flex h-dvh min-h-dvh flex-col items-center justify-center bg-[var(--qros-cream)] p-8 text-center">
        <FoodPatternBackground
          strokeColor={isDarkMode ? 'rgba(195, 214, 47, 0.12)' : 'rgba(23, 72, 42, 0.12)'}
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)]">
            <WifiOff size={32} />
          </div>
          <h2 className="qros-menu-condensed qros-menu-section-title text-[24px] uppercase text-[var(--qros-forest)]">
            Không thể tải thực đơn
          </h2>
          <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[var(--qros-muted)]">
            {errorMessage || 'Đã có lỗi xảy ra khi kết nối đến máy chủ. Vui lòng thử lại.'}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 min-h-[44px] cursor-pointer rounded-full bg-[var(--qros-orange)] px-6 py-3 text-[13px] font-bold uppercase tracking-wider text-white transition-transform active:scale-95"
          >
            Tải lại menu
          </button>
        </div>
      </div>
    </div>
  );
}
