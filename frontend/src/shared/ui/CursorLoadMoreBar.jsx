import { ChevronDown, Loader2 } from 'lucide-react';
import { formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const CursorLoadMoreBar = ({
  loadedCount = 0,
  totalCount = null,
  hasNext = false,
  loading = false,
  itemLabel,
  onLoadMore,
}) => {
  const { isEn } = useTranslation('common');
  const resolvedItemLabel = itemLabel || (isEn ? 'items' : 'mục');

  if (loadedCount <= 0 && !hasNext) {
    return null;
  }

  const handleLoadMore = () => {
    if (loading || !hasNext) return;
    onLoadMore?.();
  };

  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-2.5 pt-2">
      <p className="text-center text-xs font-bold text-[var(--qros-muted)]">
        {isEn ? 'Showing' : 'Đang hiển thị'}{' '}
        <span className="font-mono font-black text-[var(--qros-forest-ink)]">
          {formatNumber(loadedCount, { maximumFractionDigits: 0 })}
        </span>
        {totalCount != null && totalCount >= loadedCount && (
          <>
            {' / '}
            <span className="font-mono font-bold text-[var(--qros-ink)]">
              {formatNumber(totalCount, { maximumFractionDigits: 0 })}
            </span>
          </>
        )}{' '}
        {resolvedItemLabel}
      </p>

      {hasNext ? (
        <button
          type="button"
          disabled={loading}
          onClick={handleLoadMore}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 text-xs font-extrabold text-[var(--qros-forest-ink)] shadow-xs transition-all hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin text-[var(--qros-orange)]" />
              <span>{isEn ? 'Loading...' : 'Đang tải...'}</span>
            </>
          ) : (
            <>
              <ChevronDown size={15} />
              <span>{isEn ? 'Load more' : 'Tải thêm'}</span>
            </>
          )}
        </button>
      ) : (
        <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
          {isEn ? 'All items loaded' : 'Đã hiển thị toàn bộ'}
        </p>
      )}
    </div>
  );
};

export default CursorLoadMoreBar;
