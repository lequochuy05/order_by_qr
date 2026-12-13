import { formatPercent, formatTime } from '@shared/lib';

const splitPromotionHeadline = (name) => {
  const raw = String(name || '').trim();
  if (!raw) {
    return { kicker: 'Ưu đãi đặc biệt', headline: 'HÔM NAY' };
  }

  const separatorMatch = raw.match(/^(.*?)\s*[-–:]\s*(.+)$/);
  if (separatorMatch) {
    return {
      kicker: separatorMatch[1].trim(),
      headline: separatorMatch[2].trim(),
    };
  }

  const words = raw.split(/\s+/);
  if (words.length >= 5) {
    const splitAt = Math.ceil(words.length * 0.6);
    return {
      kicker: words.slice(0, splitAt).join(' '),
      headline: words.slice(splitAt).join(' '),
    };
  }

  return { kicker: 'Ưu đãi đang diễn ra', headline: raw };
};

const PromoBanner = ({ promotion }) => {
  if (!promotion) return null;

  const { kicker, headline } = splitPromotionHeadline(promotion.name);
  const hasTimeWindow = promotion.startTime && promotion.endTime;

  return (
    <section
      aria-label="Ưu đãi đang áp dụng"
      className="relative z-[2] ml-[10px] mr-[12px] mt-[31px] flex min-h-[188px] items-center justify-between gap-3 rounded-[24px] bg-[var(--qros-forest)] px-[20px] py-[20px] text-white"
    >
      <div className="min-w-0 flex-1">
        <p className="qros-menu-lobster text-[28px] leading-[1.15] text-[var(--qros-lime)]">{kicker}</p>
        <h2 className="qros-menu-condensed mt-[2px] break-words text-[44px] uppercase leading-[1.0] text-white">
          {headline}
        </h2>
        {hasTimeWindow && (
          <p className="mt-[10px] text-[14px] font-medium leading-[1.35] text-white/95">
            {formatTime(promotion.startTime)} – {formatTime(promotion.endTime)}
          </p>
        )}
        <p className="mt-[2px] text-[14px] font-normal leading-[1.35] text-white/90">
          Tự động giảm khi thanh toán
        </p>
      </div>

      <div className="flex h-[104px] w-[104px] shrink-0 items-center justify-center rounded-full border-[3px] border-dashed border-[var(--qros-orange)] bg-[var(--qros-cream-fixed)]">
        <span className="qros-menu-condensed text-[36px] leading-none text-[var(--qros-orange)]">
          -{formatPercent(promotion.discountPercent)}
        </span>
      </div>
    </section>
  );
};

export default PromoBanner;
