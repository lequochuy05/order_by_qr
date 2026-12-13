import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { EMPTY_VALUE, formatCurrency, formatNumber, formatPercent } from '@shared/lib';

const RecipeAiAnalysisBanner = ({
  activeAiError,
  activeAiData,
  activeAiApplied,
  isManager,
  isEn,
  onApplyAiBom,
}) => (
  <>
    {activeAiError && (
      <div className="rounded-[18px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-bold text-[var(--qros-orange)]">
        <AlertTriangle size={14} className="mr-1.5 inline" />
        {activeAiError}
      </div>
    )}

    {activeAiData && (
      <div className="space-y-3 rounded-[20px] border border-[var(--qros-forest)]/25 bg-[var(--qros-cream)]/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-[var(--qros-orange)]" />
            <span className="text-xs font-extrabold text-[var(--qros-ink)]">
              {isEn ? 'AI Culinary & Cost Guidance' : 'Tư vấn định mức & Giá vốn AI'}
            </span>
            <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {activeAiData.aiGenerated
                ? 'Gemini AI'
                : isEn
                  ? 'Local Rules'
                  : 'Phân tích nội bộ'}
            </span>
          </div>

          {isManager && activeAiData.suggestedItems?.length > 0 && (
            <button
              type="button"
              onClick={onApplyAiBom}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-4 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-95"
            >
              {activeAiApplied ? <CheckCircle2 size={14} /> : <Sparkles size={14} />}
              {activeAiApplied
                ? isEn
                  ? 'Applied to Form'
                  : 'Đã điền vào công thức'
                : isEn
                  ? 'Apply AI Recipe'
                  : 'Áp dụng công thức AI'}
            </button>
          )}
        </div>

        {activeAiData.costWarnings?.length > 0 && (
          <div className="space-y-1 rounded-[14px] border border-amber-400/50 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
            {activeAiData.costWarnings.map((warning, idx) => (
              <p key={idx} className="flex items-start gap-1.5 font-semibold">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                <span>{warning}</span>
              </p>
            ))}
          </div>
        )}

        {activeAiData.pricingAdvice?.length > 0 && (
          <ul className="space-y-1 text-xs font-medium text-[var(--qros-ink)]">
            {activeAiData.pricingAdvice.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--qros-forest)]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}

        {activeAiData.suggestedItems?.length > 0 && (
          <div className="space-y-1.5 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[var(--qros-muted)]">
              <span>{isEn ? 'Suggested Recipe Lines' : 'Định mức AI đề xuất'}</span>
              {activeAiData.suggestedAnalysis && (
                <span className="font-mono font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {formatCurrency(activeAiData.suggestedAnalysis.totalFoodCost)} (
                  {activeAiData.suggestedAnalysis.foodCostPercent != null
                    ? formatPercent(activeAiData.suggestedAnalysis.foodCostPercent)
                    : EMPTY_VALUE}
                  )
                </span>
              )}
            </div>
            <div className="divide-y divide-[var(--qros-line)]">
              {activeAiData.suggestedItems.map((line) => (
                <div
                  key={line.inventoryItemId}
                  className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-extrabold text-[var(--qros-ink)]">
                      {line.inventoryItemName}
                    </span>
                    {line.reason && (
                      <span className="ml-2 text-[11px] text-[var(--qros-muted)]">
                        — {line.reason}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono font-bold text-[var(--qros-ink)]">
                    {formatNumber(line.quantityRequired)} {line.unit} · {formatCurrency(line.lineCost)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </>
);

export default RecipeAiAnalysisBanner;
