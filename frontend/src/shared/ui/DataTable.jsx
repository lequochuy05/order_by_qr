import { Loader2 } from 'lucide-react';
import EmptyState from './EmptyState.jsx';
import PaginationControls from './PaginationControls.jsx';

const WRAPPER_CLASSES = {
  tray: 'qros-admin-tray !p-0 overflow-hidden',
  card: 'overflow-hidden rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)]',
  elevated:
    'overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-[var(--qros-shadow-sm)]',
};

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/**
 * Shared responsive DataTable supporting unified header, loading, empty state, mobile view, and pagination.
 */
const DataTable = ({
  columns = [],
  header = null,
  loading = false,
  loadingText = 'Đang tải dữ liệu...',
  loadingVariant = 'spinner',
  skeletonRows = 2,
  isEmpty = false,
  emptyIcon,
  emptyMessage,
  emptyDescription,
  emptyCompact = false,
  variant = 'tray',
  minTableWidthClass = '',
  tableClassName = 'w-full border-collapse text-left',
  theadClassName = 'border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/75 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]',
  tbodyClassName = 'divide-y divide-[var(--qros-line)] text-sm',
  bodyClassName = '',
  mobileContent = null,
  footer = null,
  pagination = null,
  className = '',
  children,
}) => {
  const wrapperClass = WRAPPER_CLASSES[variant] || WRAPPER_CLASSES.tray;

  if (loading && loadingVariant === 'spinner') {
    return (
      <section className={`${wrapperClass} ${className}`}>
        {header}
        <div className="flex h-64 flex-col items-center justify-center gap-3 p-6 text-[var(--qros-muted)]">
          <Loader2 size={34} className="animate-spin text-[var(--qros-orange)]" />
          <p className="text-xs font-bold">{loadingText}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={`${wrapperClass} ${className}`}>
      {header}

      {loading && loadingVariant === 'skeleton' ? (
        <div className="space-y-2.5 p-5 sm:p-6">
          {Array.from({ length: skeletonRows }, (_, idx) => (
            <div key={idx} className="h-12 animate-pulse rounded-2xl bg-[var(--qros-cream)]" />
          ))}
        </div>
      ) : isEmpty ? (
        <div className={emptyCompact ? 'p-4' : 'p-5 sm:p-6'}>
          <EmptyState
            icon={emptyIcon}
            message={emptyMessage}
            description={emptyDescription}
            compact={emptyCompact}
          />
        </div>
      ) : (
        <>
          <div
            className={`${mobileContent ? 'hidden overflow-x-auto md:block' : 'overflow-x-auto'} ${bodyClassName}`}
          >
            <table className={`${tableClassName} ${minTableWidthClass}`}>
              {columns.length > 0 && (
                <thead>
                  <tr className={theadClassName}>
                    {columns.map((col, idx) => (
                      <th
                        key={col.key || col.label || `col-${idx}`}
                        title={col.title}
                        className={`${col.className || 'px-4 py-3'} ${ALIGN_CLASSES[col.align] || ''}`}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className={tbodyClassName}>{children}</tbody>
            </table>
          </div>

          {mobileContent && <div className="md:hidden">{mobileContent}</div>}
          {footer}

          {pagination && pagination.totalPages > 1 && (
            <div className="border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/35 px-5 py-3.5">
              <PaginationControls {...pagination} />
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default DataTable;
