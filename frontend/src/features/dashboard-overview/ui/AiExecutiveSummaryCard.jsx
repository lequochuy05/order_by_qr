import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { AiSuggestionAccordion } from '@entities/ai';
import { analyticsService } from '@entities/analytics';
import { useAuth } from '@entities/session';
import { PLAN_FEATURES, ProBadge, UpgradeProModal, useSubscription } from '@entities/subscription';
import { formatDate, formatTime } from '@shared/lib';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { useTranslation } from '@shared/lib/i18n';
import {
  computeInsightsDateRange,
  formatDeltaPercent,
  normalizeExecutiveSummary,
} from '../lib/executiveInsights.js';
import AiSummaryInsightSections from './AiSummaryInsightSections.jsx';
import AiSummaryMetricsGrid from './AiSummaryMetricsGrid.jsx';

const PRESET_OPTIONS = [
  { id: 'today', vi: 'Hôm nay', en: 'Today' },
  { id: '7d', vi: '7 ngày', en: '7 days' },
  { id: '30d', vi: '30 ngày', en: '30 days' },
];

const AiExecutiveSummaryCard = forwardRef(({ businessToday }, ref) => {
  const sectionRef = useRef(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canViewBilling = isAdmin || user?.role === 'MANAGER';
  const { hasFeature } = useSubscription();
  const canUseAiOps = hasFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { isEn, language } = useTranslation('dashboard');
  const [preset, setPreset] = useState('7d');
  const [expanded, setExpanded] = useState(false);
  const [summary, setSummary] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const mutation = useMutation({
    mutationFn: ({ targetPreset, targetLanguage }) => {
      const range = computeInsightsDateRange(businessToday, targetPreset);
      return analyticsService.getAiExecutiveSummary({
        from: range.from,
        to: range.to,
        language: targetLanguage,
      });
    },
    onSuccess: (rawData) => {
      setErrorMessage('');
      setSummary(normalizeExecutiveSummary(rawData));
    },
    onError: (err) => {
      setErrorMessage(
        buildErrorMessage(err, { includeDetails: false }) ||
          (isEn
            ? 'Unable to generate executive summary right now.'
            : 'Không thể tạo tóm tắt điều hành lúc này.'),
      );
    },
  });

  const handleAnalyze = useCallback(
    (nextPreset = preset) => {
      if (!canUseAiOps) {
        setUpgradeOpen(true);
        return;
      }
      setExpanded(true);
      setErrorMessage('');
      mutation.mutate({ targetPreset: nextPreset, targetLanguage: language });
    },
    [canUseAiOps, language, mutation, preset],
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerAnalyze: () => {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        handleAnalyze(preset);
      },
    }),
    [handleAnalyze, preset],
  );

  const handleSelectPreset = (nextPreset) => {
    setPreset(nextPreset);
    if (summary && !mutation.isPending) {
      handleAnalyze(nextPreset);
    }
  };

  const deltaText = summary ? formatDeltaPercent(summary.metrics.revenueChangePercent) : null;
  const activeRange = computeInsightsDateRange(businessToday, preset);

  return (
    <div ref={sectionRef}>
      <AiSuggestionAccordion
        ariaLabel={isEn ? 'AI Executive Summary' : 'AI Tóm tắt điều hành'}
        title={isEn ? 'AI shift & executive briefing' : 'AI tóm tắt ca & phân tích'}
        subtitle={
          isEn
            ? 'Smart operations: bottlenecks, service delays, and low-stock alerts.'
            : 'Điều hành thông minh: điểm nghẽn bếp, phục vụ trễ và cảnh báo tồn kho.'
        }
        badge={!canUseAiOps ? <ProBadge size="xs" /> : null}
        sourceBadge={
          summary
            ? summary.aiGenerated
              ? isEn
                ? 'AI Gemini'
                : 'Phân tích AI'
              : isEn
                ? 'Auto Rule Summary'
                : 'Tổng hợp tự động'
            : null
        }
        expanded={expanded}
        onToggleExpanded={() => setExpanded((prev) => !prev)}
        loading={mutation.isPending}
        hasResult={Boolean(summary)}
        error={errorMessage}
        isEmpty={false}
        loadingMessage={
          isEn ? 'Analyzing operations and shift metrics...' : 'Đang phân tích dữ liệu vận hành...'
        }
        actionLabel={
          mutation.isPending
            ? isEn
              ? 'Analyzing...'
              : 'Đang phân tích...'
            : summary
              ? isEn
                ? 'Refresh briefing'
                : 'Phân tích lại'
              : isEn
                ? 'Quick AI analysis'
                : 'Phân tích nhanh'
        }
        retryLabel={isEn ? 'Retry' : 'Thử lại'}
        onAnalyze={() => handleAnalyze(preset)}
        footer={
          <UpgradeProModal
            isOpen={upgradeOpen}
            feature={PLAN_FEATURES.AI_OPERATIONS_SUITE}
            isAdmin={isAdmin}
            canViewBilling={canViewBilling}
            onClose={() => setUpgradeOpen(false)}
          />
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label={isEn ? 'Summary period' : 'Khung thời gian phân tích'}
            className="qros-admin-seg w-full sm:w-auto"
          >
            {PRESET_OPTIONS.map((option) => {
              const active = preset === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={mutation.isPending}
                  onClick={() => handleSelectPreset(option.id)}
                  className={`flex-1 sm:flex-initial ${active ? 'on' : ''}`}
                >
                  {isEn ? option.en : option.vi}
                </button>
              );
            })}
          </div>

          {summary && (
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={() => handleAnalyze(preset)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/40"
            >
              <RefreshCw size={13} />
              <span>{isEn ? 'Refresh' : 'Cập nhật'}</span>
            </button>
          )}
        </div>

        {!summary ? (
          <div className="qros-admin-hint">
            <b>
              {isEn
                ? `On-demand report (${formatDate(activeRange.from)} → ${formatDate(activeRange.to)}):`
                : `Báo cáo theo yêu cầu (${formatDate(activeRange.from)} → ${formatDate(activeRange.to)}):`}
            </b>{' '}
            {isEn
              ? 'select a timeframe and click "Quick AI analysis" to review key operational highlights, kitchen bottlenecks (>20 mins), overdue table requests (>5 mins) and low-stock alerts.'
              : 'chọn khung thời gian rồi bấm "Phân tích nhanh" để nhận đánh giá điểm nhấn, cảnh báo nghẽn bếp (>20 phút), phục vụ bàn trễ (>5 phút) và kho sắp hết.'}
          </div>
        ) : (
          <div className="space-y-4">
            <AiSummaryMetricsGrid
              metrics={summary.metrics}
              deltaText={deltaText}
              isEn={isEn}
              language={language}
            />

            <div className="qros-admin-tip">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[var(--qros-ink)]">{summary.headline}</p>
                {summary.generatedAt && (
                  <span className="font-mono text-[11px] font-semibold text-[var(--qros-muted)]">
                    {formatTime(summary.generatedAt)}
                  </span>
                )}
              </div>
            </div>

            <AiSummaryInsightSections
              highlights={summary.highlights}
              recommendations={summary.recommendations}
              anomalies={summary.anomalies}
              isEn={isEn}
              language={language}
            />
          </div>
        )}
      </AiSuggestionAccordion>
    </div>
  );
});

AiExecutiveSummaryCard.displayName = 'AiExecutiveSummaryCard';

export default AiExecutiveSummaryCard;
