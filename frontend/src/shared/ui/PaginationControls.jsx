import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const PaginationControls = ({
  currentPage = 0,
  totalPages = 0,
  totalElements = 0,
  itemLabel,
  loading = false,
  onPageChange,
}) => {
  const { isEn } = useTranslation('common');
  const resolvedItemLabel = itemLabel || (isEn ? 'items' : 'mục');

  if (totalPages <= 1) return null;

  const goToPage = (page) => {
    if (loading || page < 0 || page >= totalPages || page === currentPage) return;
    onPageChange?.(page);
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-center gap-2 pt-2 sm:gap-3">
      <button
        type="button"
        disabled={loading || currentPage === 0}
        onClick={() => goToPage(currentPage - 1)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition-all hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] hover:text-[var(--qros-forest-ink)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={15} /> {isEn ? 'Previous' : 'Trước'}
      </button>
      <span className="order-first w-full px-2 text-center text-xs font-bold text-[var(--qros-muted)] sm:order-none sm:w-auto sm:px-4">
        {isEn ? 'Page' : 'Trang'}{' '}
        <span className="font-mono font-black text-[var(--qros-forest-ink)]">{currentPage + 1}</span> /{' '}
        {totalPages}
        <span className="ml-2 font-semibold text-[var(--qros-muted)]">
          ({formatNumber(totalElements, { maximumFractionDigits: 0 })} {resolvedItemLabel})
        </span>
      </span>
      <button
        type="button"
        disabled={loading || currentPage >= totalPages - 1}
        onClick={() => goToPage(currentPage + 1)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition-all hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] hover:text-[var(--qros-forest-ink)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isEn ? 'Next' : 'Sau'} <ChevronRight size={15} />
      </button>
    </div>
  );
};

export default PaginationControls;
