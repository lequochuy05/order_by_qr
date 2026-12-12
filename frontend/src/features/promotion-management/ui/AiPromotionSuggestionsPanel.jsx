import { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock3,
  Loader2,
  PlusCircle,
  Sparkles,
} from 'lucide-react';

import { aiMerchandisingService } from '@entities/ai';
import { useAuth } from '@entities/session';
import { PLAN_FEATURES, ProBadge, UpgradeProModal, useSubscription } from '@entities/subscription';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { formatDaysOfWeekSummary, formatPercent, formatTimeRange } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const AiPromotionSuggestionsPanel = ({ onUseDraft }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canViewBilling = isAdmin || user?.role === 'MANAGER';
  const { hasFeature } = useSubscription();
  const canUseAiOps = hasFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { language, isEn } = useTranslation('promotions');
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!canUseAiOps) {
      setUpgradeOpen(true);
      return;
    }
    if (loading) return;
    setExpanded(true);
    setLoading(true);
    setError('');
    try {
      const response = await aiMerchandisingService.suggestPromotions({ language });
      setResult(response);
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setLoading(false);
    }
  };

  const suggestions = result?.suggestions || [];

  return (
    <section
      aria-label={isEn ? 'AI Off-Peak Promotion Suggestions' : 'AI Đề xuất khung giờ khuyến mãi'}
      className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs transition-colors sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] bg-[var(--qros-orange)] text-white shadow-xs">
            <Sparkles size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-['Anton'] text-base tracking-wide text-[var(--qros-ink)] sm:text-lg">
                {isEn ? 'AI Off-Peak Happy Hour Planner' : 'AI Đề xuất khung giờ Khuyến mãi'}
              </h2>
              {!canUseAiOps && <ProBadge size="xs" />}
              {result && (
                <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                  {result.aiGenerated
                    ? 'Gemini AI'
                    : isEn
                      ? 'Traffic Analysis'
                      : 'Phân tích lưu lượng'}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Detects quietest hourly and weekday traffic windows inside store hours.'
                : 'Phân tích khung giờ và ngày ít khách trong tuần để kích cầu đúng lúc.'}
            </p>
          </div>
          <span className="ml-1 text-[var(--qros-muted)]">
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </span>
        </button>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={loading}
          className="qros-admin-btn-pri inline-flex !min-h-[44px] items-center gap-2 !rounded-full !px-4 !text-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          <span>
            {loading
              ? isEn
                ? 'Analyzing...'
                : 'Đang phân tích...'
              : result
                ? isEn
                  ? 'Refresh Slots'
                  : 'Phân tích lại'
                : isEn
                  ? 'Suggest Promo Slots'
                  : 'AI Gợi ý giờ khuyến mãi'}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-[var(--qros-line)] pt-4">
          {loading && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--qros-muted)]">
              <Loader2 size={14} className="animate-spin text-[var(--qros-orange)]" />
              <span>
                {isEn
                  ? 'Inspecting 30-day hourly & weekday order patterns...'
                  : 'Đang phân tích biểu đồ đơn theo giờ & thứ trong 30 ngày...'}
              </span>
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-4 py-2.5 text-xs font-semibold text-[var(--qros-orange)]">
              <span>{error}</span>
              <button
                type="button"
                onClick={handleAnalyze}
                className="rounded-full bg-[var(--qros-orange)] px-3 py-1 text-[11px] font-bold text-white"
              >
                {isEn ? 'Retry' : 'Thử lại'}
              </button>
            </div>
          )}

          {!loading && !error && !result && (
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Click "Suggest Promo Slots" to inspect quiet hours and draft a happy-hour promotion.'
                : 'Bấm "AI Gợi ý giờ khuyến mãi" để AI phân tích khung giờ vắng khách và đề xuất ưu đãi phù hợp.'}
            </p>
          )}

          {!loading && result && (
            <>
              {result.summary && (
                <p className="rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3.5 py-2.5 text-xs font-semibold text-[var(--qros-ink)]">
                  {result.summary}
                </p>
              )}

              {suggestions.length === 0 ? (
                <p className="text-xs font-medium text-[var(--qros-muted)]">
                  {isEn
                    ? 'No additional off-peak promotion slots suggested right now.'
                    : 'Hiện chưa có thêm khung giờ thấp điểm phù hợp để đề xuất.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                  {suggestions.map((proposal, index) => (
                    <article
                      key={`${proposal.name}-${index}`}
                      className="flex flex-col justify-between gap-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/55 p-4 shadow-xs transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-white)]"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-black text-[var(--qros-ink)]">
                            {proposal.name}
                          </h3>
                          <span className="shrink-0 rounded-full bg-[var(--qros-orange)]/15 px-2.5 py-0.5 font-mono text-[11px] font-black text-[var(--qros-orange)]">
                            -{formatPercent(proposal.discountPercent)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--qros-muted)]">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[var(--qros-ink)]">
                            <Clock3 size={13} className="text-[var(--qros-orange)]" />
                            {formatTimeRange(proposal.startTime, proposal.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                            <CalendarDays
                              size={13}
                              className="text-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
                            />
                            {formatDaysOfWeekSummary(proposal.daysOfWeek, { language })}
                          </span>
                        </div>

                        {proposal.rationale && (
                          <p className="text-xs font-medium text-[var(--qros-muted)]">
                            {proposal.rationale}
                          </p>
                        )}
                        {proposal.expectedImpact && (
                          <p className="text-[11px] font-bold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                            {proposal.expectedImpact}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onUseDraft?.(proposal, index)}
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-4 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-[0.98]"
                      >
                        <PlusCircle size={14} />
                        <span>{isEn ? 'Create Draft Promotion' : 'Tạo khuyến mãi nháp'}</span>
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <UpgradeProModal
        isOpen={upgradeOpen}
        feature={PLAN_FEATURES.AI_OPERATIONS_SUITE}
        isAdmin={isAdmin}
        canViewBilling={canViewBilling}
        onClose={() => setUpgradeOpen(false)}
      />
    </section>
  );
};

export default AiPromotionSuggestionsPanel;
