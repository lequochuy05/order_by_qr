import { WifiOff } from 'lucide-react';

import FoodPatternBackground from './FoodPatternBackground.jsx';

export default function CustomerMenuErrorState({ isDarkMode, errorMessage, onRetry }) {
  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="qros-menu relative flex h-dvh min-h-dvh flex-col items-center justify-center bg-[#FBF5E6] p-8 text-center">
        <FoodPatternBackground
          strokeColor={isDarkMode ? 'rgba(228, 227, 196, 0.14)' : '#E4E3C4'}
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FDECEA] text-[#C4471A]">
            <WifiOff size={32} />
          </div>
          <h2 className="qros-menu-condensed qros-menu-section-title text-[24px] uppercase text-[#17482A]">
            Không thể tải thực đơn
          </h2>
          <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#55624F]">
            {errorMessage || 'Đã có lỗi xảy ra khi kết nối đến máy chủ. Vui lòng thử lại.'}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 min-h-[44px] cursor-pointer rounded-full bg-[#C4471A] px-6 py-3 text-[13px] font-bold uppercase tracking-wider text-white transition-transform active:scale-95"
          >
            Tải lại menu
          </button>
        </div>
      </div>
    </div>
  );
}
