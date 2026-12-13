import './customerMenu.css';
import FoodPatternBackground from './FoodPatternBackground.jsx';

const SkeletonBlock = ({ className = '', style }) => (
  <div className={`skeleton-shimmer rounded-xl bg-[var(--qros-skeleton-bg)]/60 ${className}`} style={style} />
);

const CustomerMenuSkeleton = () => (
  <div className="qros-menu relative flex h-dvh min-h-dvh justify-center overflow-hidden bg-[var(--qros-backdrop-page)]">
    <div className="safe-left safe-right relative flex h-dvh w-full max-w-[430px] md:max-w-[390px] flex-col overflow-y-auto bg-[var(--qros-cream)] shadow-2xl">
      <FoodPatternBackground strokeColor="rgba(23, 72, 42, 0.12)" />

      <div
        className="relative z-10 rounded-b-[32px] bg-[var(--qros-forest)] pb-[17px]"
        style={{ paddingTop: 'calc(21px + var(--safe-area-inset-top))' }}
      >
        <div className="flex items-center justify-between gap-[9px] pl-[16px] pr-[24px]">
          <div className="flex flex-1 items-center gap-[9px]">
            <SkeletonBlock className="h-[66px] w-[66px] shrink-0 rounded-[20px] bg-white/20" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-32 bg-white/20" />
              <SkeletonBlock className="h-7 w-40 bg-white/20" />
            </div>
          </div>
          <SkeletonBlock className="h-[60px] w-[60px] shrink-0 rounded-[18px] bg-white/20" />
        </div>
        <div className="ml-[18px] mr-[24px] mt-[13px] h-[56px] rounded-[18px] bg-[var(--qros-cream)] p-2">
          <SkeletonBlock className="h-full w-24 rounded-[12px]" />
        </div>
      </div>

      <div className="relative z-10 space-y-5 px-[18px] pt-[24px]">
        <SkeletonBlock className="h-[188px] w-full rounded-[24px]" />
        <div className="flex gap-2 overflow-hidden">
          {[84, 148, 120].map((width) => (
            <SkeletonBlock key={width} className="h-[44px] shrink-0 rounded-full" style={{ width }} />
          ))}
        </div>
        <SkeletonBlock className="h-[240px] w-full rounded-[22px]" />
        <div className="grid grid-cols-2 gap-[12px]">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-[18px] bg-white p-[8px]">
              <SkeletonBlock className="h-[132px] w-full rounded-[12px]" />
              <div className="mt-2 space-y-2 px-1">
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-4 w-1/2" />
                <SkeletonBlock className="h-8 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default CustomerMenuSkeleton;
