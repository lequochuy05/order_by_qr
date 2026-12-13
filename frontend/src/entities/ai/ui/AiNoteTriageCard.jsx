import { useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  ChevronDown,
  ChevronUp,
  Clock3,
  Crown,
  Loader2,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

import { aiStaffService } from '../api/aiService.js';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { useTranslation } from '@shared/lib/i18n';
import { RISK_LEVELS } from '../lib/noteSafety.js';
import NoteSafetyBadges from './NoteSafetyBadges.jsx';

const AiNoteTriageCard = ({ namespace = 'kitchen', locked = false, onRequestUpgrade = null }) => {
  const { language, isEn } = useTranslation(namespace);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (locked) {
      onRequestUpgrade?.();
      return;
    }
    if (loading) return;
    setExpanded(true);
    setLoading(true);
    setError('');
    try {
      const response = await aiStaffService.analyzeNotes({ language });
      setResult(response);
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setLoading(false);
    }
  };

  const alerts = result?.alerts || [];

  return (
    <section
      aria-label={
        isEn ? 'AI Allergy & Priority Note Triage' : 'AI Cảnh báo dị ứng & Ưu tiên ghi chú khách'
      }
      className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs transition-colors sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] bg-[var(--qros-orange)] text-white shadow-xs">
            <ShieldAlert size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-['Anton'] text-base tracking-wide text-[var(--qros-ink)] sm:text-lg">
                {isEn ? 'AI Allergy & Note Triage' : 'AI Cảnh báo dị ứng & Ưu tiên ghi chú'}
              </h2>
              {locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qros-forest)] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[var(--qros-lime)]">
                  <Crown size={10} />
                  <span>PRO</span>
                </span>
              )}
              {result && (
                <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                  {result.aiGenerated ? 'Gemini AI' : isEn ? 'Safety Rules' : 'Bộ lọc an toàn'}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Scans open kitchen & table notes to surface allergy risks and urgent needs first.'
                : 'Quét toàn bộ ghi chú món bếp & yêu cầu bàn để xếp ưu tiên dị ứng và xử lý gấp.'}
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
          {loading
            ? isEn
              ? 'Scanning notes...'
              : 'Đang phân tích...'
            : result
              ? isEn
                ? 'Re-scan Notes'
                : 'Quét lại ghi chú'
              : isEn
                ? 'Scan Open Notes'
                : 'AI Phân loại ghi chú'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-[var(--qros-line)] pt-4">
          {loading && !result && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-6 text-xs font-bold text-[var(--qros-orange)]">
              <Loader2 size={16} className="animate-spin" />
              {isEn
                ? 'Auditing active kitchen & service notes for allergens...'
                : 'Đang kiểm tra dị ứng và mức ưu tiên trên các ghi chú đang mở...'}
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-bold text-[var(--qros-orange)]">
              <span className="inline-flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0" />
                {error}
              </span>
              <button
                type="button"
                onClick={handleAnalyze}
                className="rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-white)] px-3 py-1 font-extrabold text-[var(--qros-orange)] transition hover:bg-[var(--qros-cream)]"
              >
                {isEn ? 'Retry' : 'Thử lại'}
              </button>
            </div>
          )}

          {result && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-4 py-2.5">
                <p className="text-xs font-bold text-[var(--qros-ink)]">
                  {result.summary}
                </p>
                <div className="flex items-center gap-2 text-[11px] font-black">
                  <span className="rounded-full bg-[var(--qros-orange)] px-2.5 py-0.5 text-white">
                    {result.criticalCount} {isEn ? 'critical' : 'dị ứng / khẩn cấp'}
                  </span>
                  <span className="rounded-full bg-[var(--qros-forest)] px-2.5 py-0.5 text-[var(--qros-lime)]">
                    {result.highCount} {isEn ? 'priority' : 'ưu tiên cao'}
                  </span>
                </div>
              </div>

              {alerts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/40 py-5 text-center text-xs font-semibold text-[var(--qros-muted)]">
                  {isEn
                    ? 'No active kitchen or table notes require safety triage.'
                    : 'Hiện không có ghi chú đang mở nào cần phân loại.'}
                </div>
              ) : (
                <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  {alerts.map((alert) => {
                    const isCritical = alert.riskLevel === RISK_LEVELS.CRITICAL;
                    const isHigh = alert.riskLevel === RISK_LEVELS.HIGH;
                    const rowSurface = isCritical
                      ? 'border-[var(--qros-orange)]/45 bg-[var(--qros-orange)]/10'
                      : isHigh
                        ? 'border-amber-300 bg-amber-50/70'
                        : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/40';

                    return (
                      <article
                        key={`${alert.sourceType}-${alert.sourceId}`}
                        className={`rounded-2xl border p-3.5 transition ${rowSurface}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[var(--qros-forest)] px-2.5 py-0.5 text-xs font-black text-[var(--qros-lime)]">
                              {alert.tableLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--qros-muted)]">
                              {alert.sourceType === 'KITCHEN_ITEM' ? (
                                <UtensilsCrossed size={11} />
                              ) : (
                                <BellRing size={11} />
                              )}
                              {alert.sourceType === 'KITCHEN_ITEM'
                                ? isEn
                                  ? 'Kitchen'
                                  : 'Món bếp'
                                : isEn
                                  ? 'Table Request'
                                  : 'Yêu cầu bàn'}
                            </span>
                            <h3 className="text-xs font-black text-[var(--qros-ink)] sm:text-sm">
                              {alert.itemName}
                            </h3>
                          </div>

                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--qros-muted)]">
                            <Clock3 size={12} />
                            {alert.waitMinutes} {isEn ? 'mins' : 'phút'}
                          </span>
                        </div>

                        <div className="mt-2">
                          <NoteSafetyBadges
                            note={alert.rawNote}
                            extraAllergens={alert.allergens}
                            riskOverride={alert.riskLevel}
                            language={language}
                            compact
                          />
                        </div>

                        <p className="mt-2 text-xs italic text-[var(--qros-ink)]">
                          “{alert.rawNote}”
                        </p>

                        {alert.actionInstruction && (
                          <p className="mt-1.5 rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-1.5 text-xs font-semibold text-[var(--qros-ink)]">
                            → {alert.actionInstruction}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};

export default AiNoteTriageCard;
