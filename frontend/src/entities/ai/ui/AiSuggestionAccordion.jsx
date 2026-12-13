import { AlertTriangle, ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react';

/**
 * Reusable collapsible tray shell for AI merchandising suggestion panels.
 */
const AiSuggestionAccordion = ({
  ariaLabel,
  title,
  subtitle,
  badge = null,
  sourceBadge = null,
  expanded,
  onToggleExpanded,
  loading,
  hasResult,
  error,
  summary,
  isEmpty,
  emptyMessage,
  loadingMessage,
  actionLabel,
  retryLabel = 'Thử lại',
  onAnalyze,
  children,
  footer = null,
}) => (
  <section
    aria-label={ariaLabel}
    className="qros-admin-tray border-[var(--qros-forest)]/20 !p-4 sm:!px-5 sm:!py-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={onToggleExpanded}
        className="flex min-w-0 items-center gap-3 text-left"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
          <Sparkles size={19} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="[font-family:var(--qros-font-head)] text-lg uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:text-xl">
              {title}
            </h2>
            {badge}
            {sourceBadge && (
              <span className="rounded-full border border-[var(--qros-forest)]/20 bg-[var(--qros-cream)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                {sourceBadge}
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-[var(--qros-muted)]">{subtitle}</p>
        </div>
        <span className="ml-1 text-[var(--qros-muted)]">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={loading}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--qros-forest)] px-4 py-2 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
        <span>{actionLabel}</span>
      </button>
    </div>

    {expanded && (
      <div className="mt-4 space-y-4 border-t border-[var(--qros-line)] pt-4">
        {loading && !hasResult && (
          <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-8 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            <Loader2 size={16} className="animate-spin text-[var(--qros-orange)]" />
            {loadingMessage}
          </div>
        )}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-bold text-[var(--qros-orange)]">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle size={15} className="shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={onAnalyze}
              className="rounded-full bg-[var(--qros-orange)] px-3 py-1 text-xs font-extrabold text-white transition hover:brightness-110"
            >
              {retryLabel}
            </button>
          </div>
        )}

        {hasResult && (
          <>
            {summary && (
              <p className="rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-4 py-2.5 text-xs font-bold text-[var(--qros-ink)]">
                {summary}
              </p>
            )}

            {isEmpty ? (
              <div className="rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/40 py-6 text-center text-xs font-semibold text-[var(--qros-muted)]">
                {emptyMessage}
              </div>
            ) : (
              children
            )}
          </>
        )}
      </div>
    )}

    {footer}
  </section>
);

export default AiSuggestionAccordion;
