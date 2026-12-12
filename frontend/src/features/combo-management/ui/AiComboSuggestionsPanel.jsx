import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Plus, Sparkles } from 'lucide-react';

import { aiMerchandisingService } from '@entities/ai';
import { useAuth } from '@entities/session';
import { PLAN_FEATURES, ProBadge, UpgradeProModal, useSubscription } from '@entities/subscription';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { formatCurrency, formatNumber, formatPercent } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const AiComboSuggestionsPanel = ({ onCreateDraftCombo }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canViewBilling = isAdmin || user?.role === 'MANAGER';
  const { hasFeature } = useSubscription();
  const canUseAiOps = hasFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { language, isEn } = useTranslation('combos');
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creatingIndex, setCreatingIndex] = useState(null);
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
      const response = await aiMerchandisingService.suggestCombos({ language });
      setResult(response);
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (proposal, index) => {
    if (creatingIndex !== null) return;
    setCreatingIndex(index);
    try {
      await onCreateDraftCombo?.(proposal, index);
    } finally {
      setCreatingIndex(null);
    }
  };

  const suggestions = result?.suggestions || [];

  return (
    <section
      aria-label={isEn ? 'AI Combo Bundle Recommendations' : 'AI Đề xuất tạo Combo'}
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
                {isEn ? 'AI Combo Bundle Suggestions' : 'AI Gợi ý ghép Combo'}
              </h2>
              {!canUseAiOps && <ProBadge size="xs" />}
              {result && (
                <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                  {result.aiGenerated
                    ? 'Gemini AI'
                    : isEn
                      ? 'Order Co-occurrence'
                      : 'Dữ liệu gọi kèm'}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Finds frequently paired dishes and creates draft combos in paused state for review.'
                : 'Phân tích các món thường gọi cùng nhau để đề xuất giá Combo và tạo nhanh ở trạng thái tạm ngưng.'}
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
                  ? 'Refresh Ideas'
                  : 'Gợi ý lại'
                : isEn
                  ? 'Suggest Combos'
                  : 'AI Gợi ý ghép Combo'}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-[var(--qros-line)] pt-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-8 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              <Loader2 size={16} className="animate-spin text-[var(--qros-orange)]" />
              <span>
                {isEn
                  ? 'Mining co-occurrence orders & active menu margins...'
                  : 'Đang phân tích dữ liệu món thường được gọi cùng nhau...'}
              </span>
            </div>
          ) : error ? (
            <div className="rounded-[18px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-bold text-[var(--qros-orange)]">
              {error}
            </div>
          ) : !result ? (
            <p className="rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/50 px-4 py-4 text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Click "Suggest Combos" to discover dishes frequently ordered together and create ready-to-review combos.'
                : 'Bấm "AI Gợi ý ghép Combo" để AI tìm các nhóm món hay được gọi cùng nhau và tạo nhanh combo tạm ngưng để bạn kiểm tra.'}
            </p>
          ) : suggestions.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/50 px-4 py-4 text-center text-xs font-semibold text-[var(--qros-muted)]">
              {isEn
                ? 'No new distinct combo bundles found beyond existing active combos.'
                : 'Chưa tìm thấy cặp ghép Combo mới khác biệt với các Combo hiện có.'}
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
              {suggestions.map((proposal, index) => (
                <article
                  key={`${proposal.name}-${index}`}
                  className="flex min-w-[85%] snap-start flex-col justify-between gap-3 rounded-[18px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/55 p-4 text-[var(--qros-ink)] shadow-xs sm:min-w-[300px] lg:min-w-0"
                >
                  <div className="space-y-2.5">
                    <h3 className="[font-family:var(--qros-font-head)] text-lg font-normal uppercase tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                      {proposal.name}
                    </h3>

                    <div className="flex flex-wrap gap-1.5">
                      {(proposal.items || []).map((item) => (
                        <span
                          key={item.menuItemId}
                          className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--qros-ink)]"
                        >
                          {item.name}{' '}
                          <span className="text-[var(--qros-muted)]">
                            ×{formatNumber(item.quantity)}
                          </span>
                        </span>
                      ))}
                    </div>

                    {proposal.rationale && (
                      <p className="text-[11px] font-medium text-[var(--qros-muted)]">
                        {proposal.rationale}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {Number(proposal.originalTotalPrice) > Number(proposal.suggestedPrice) && (
                        <span className="font-mono text-xs text-[var(--qros-muted)] line-through">
                          {formatCurrency(proposal.originalTotalPrice)}
                        </span>
                      )}
                      <span className="font-mono text-base font-extrabold text-[var(--qros-ink)]">
                        {formatCurrency(proposal.suggestedPrice)}
                      </span>
                      {Number(proposal.discountPercent) > 0 && (
                        <span className="rounded-full bg-[var(--qros-lime)] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[var(--qros-forest)]">
                          -{formatPercent(proposal.discountPercent)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={creatingIndex !== null}
                    onClick={() => handleCreate(proposal, index)}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-4 text-xs font-extrabold uppercase tracking-wide text-white shadow-xs transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
                  >
                    {creatingIndex === index ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Plus size={14} strokeWidth={2.5} />
                    )}
                    <span>{isEn ? 'Create this combo' : 'Tạo combo này'}</span>
                  </button>
                </article>
              ))}
            </div>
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

export default AiComboSuggestionsPanel;
