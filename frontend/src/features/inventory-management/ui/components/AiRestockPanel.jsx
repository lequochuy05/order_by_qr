import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  PackagePlus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

import { aiInventoryService } from '@entities/ai';
import { ProBadge } from '@entities/subscription';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { formatCurrency, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import {
  FORECAST_DAY_OPTIONS,
  getUrgencyMeta,
} from '@features/inventory-management/lib/aiRestockHelpers.js';

const AiRestockPanel = ({
  onQuickRestock,
  locked = false,
  onRequestUpgrade = null,
  lowOrOutCount = 0,
  lowItemsPreview = '',
}) => {
  const { language, isEn } = useTranslation('inventory');
  const [expanded, setExpanded] = useState(false);
  const [forecastDays, setForecastDays] = useState(7);
  const [onlyUrgent, setOnlyUrgent] = useState(true);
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
      const response = await aiInventoryService.suggestRestock({ forecastDays, language });
      setResult(response);
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setLoading(false);
    }
  };

  const allItems = result?.items || [];
  const visibleItems = onlyUrgent
    ? allItems.filter((item) => item.urgency !== 'OK' || Number(item.suggestedRestockQty) > 0)
    : allItems;

  return (
    <section
      aria-label={isEn ? 'AI Smart Restock Forecast' : 'AI Gợi ý nhập kho thông minh'}
      className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs transition-colors sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] bg-[var(--qros-orange)] text-white shadow-xs">
            <TrendingUp size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-['Anton'] text-base tracking-wide text-[var(--qros-ink)] sm:text-lg">
                {isEn ? 'AI Smart Restock Forecast' : 'AI Gợi ý nhập kho thông minh'}
              </h2>
              {locked && <ProBadge size="xs" />}
              {result && (
                <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                  {result.aiGenerated ? 'Gemini AI' : isEn ? 'Local Forecast' : 'Dự báo định mức'}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {result?.summary
                ? result.summary
                : lowOrOutCount > 0
                  ? isEn
                    ? `${lowOrOutCount} ingredients need restock in the next ${forecastDays} days${lowItemsPreview ? `: ${lowItemsPreview}` : ''}`
                    : `${lowOrOutCount} nguyên liệu nên nhập trong ${forecastDays} ngày tới${lowItemsPreview ? `: ${lowItemsPreview}` : ''}`
                  : isEn
                    ? 'Combines 30-day menu velocity with dish recipes (+10% safety buffer).'
                    : 'Kết hợp tốc độ bán 30 ngày với định mức nguyên liệu từng món (+10% dự phòng).'}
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
                ? 'Forecasting...'
                : 'Đang phân tích...'
              : result
                ? isEn
                  ? 'Refresh Forecast'
                  : 'Cập nhật dự báo'
                : isEn
                  ? 'AI Restock Forecast'
                  : 'AI Gợi ý nhập kho'}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-[var(--qros-line)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--qros-muted)]">
              {isEn ? 'Forecast horizon:' : 'Khung dự báo:'}
            </span>
            <div className="qros-admin-seg !p-1">
              {FORECAST_DAY_OPTIONS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setForecastDays(days)}
                  className={`!min-h-[32px] !px-3 text-xs ${forecastDays === days ? 'on' : ''}`}
                >
                  {days} {isEn ? 'd' : 'ngày'}
                </button>
              ))}
            </div>
          </div>
          {loading && !result && (
            <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 py-8 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              <Loader2 size={16} className="animate-spin text-[var(--qros-orange)]" />
              {isEn
                ? 'Calculating ingredient consumption across menu orders...'
                : 'Đang tổng hợp tiêu hao nguyên liệu theo đơn bán...'}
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
                onClick={handleAnalyze}
                className="rounded-full bg-[var(--qros-orange)] px-3 py-1 text-xs font-extrabold text-white transition hover:brightness-110"
              >
                {isEn ? 'Retry' : 'Thử lại'}
              </button>
            </div>
          )}

          {result && (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <div className="rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-4 md:col-span-2">
                  <p className="text-xs font-bold text-[var(--qros-ink)]">{result.summary}</p>
                  {result.recommendations?.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs font-medium text-[var(--qros-muted)]">
                      {result.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--qros-orange)]" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-[20px] border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                    {isEn ? 'Urgent / Shortfall' : 'Khẩn cấp / Thiếu hụt'}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-black text-[var(--qros-orange)]">
                    {formatNumber(result.criticalCount + result.highCount)}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold text-[var(--qros-orange)]/85">
                    {formatNumber(result.criticalCount)} {isEn ? 'critical' : 'khẩn cấp'} ·{' '}
                    {formatNumber(result.highCount)} {isEn ? 'shortfall' : 'thiếu hụt'}
                  </p>
                </div>

                <div className="rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                    {isEn ? 'Est. Restock Budget' : 'Dự toán chi phí nhập'}
                  </p>
                  <p className="mt-1 font-mono text-xl font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                    {formatCurrency(result.totalEstimatedCost)}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[var(--qros-muted)]">
                    {isEn
                      ? `Next ${result.forecastDays} days`
                      : `Kỳ dự báo ${result.forecastDays} ngày`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[var(--qros-muted)]">
                  {isEn
                    ? `Showing ${visibleItems.length} of ${allItems.length} ingredients`
                    : `Hiển thị ${visibleItems.length}/${allItems.length} nguyên liệu`}
                </p>
                <button
                  type="button"
                  onClick={() => setOnlyUrgent((prev) => !prev)}
                  className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]"
                >
                  {onlyUrgent
                    ? isEn
                      ? 'Show all items'
                      : 'Hiện cả nguyên liệu đủ dùng'
                    : isEn
                      ? 'Need restock only'
                      : 'Chỉ hiện mục cần nhập'}
                </button>
              </div>

              {visibleItems.length === 0 ? (
                <div className="rounded-[18px] border border-dashed border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/15 py-6 text-center text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {isEn
                    ? 'All active inventory items meet projected demand for this window.'
                    : 'Tồn kho hiện tại đáp ứng đủ dự báo tiêu thụ cho giai đoạn này.'}
                </div>
              ) : (
                <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                  {visibleItems.map((item) => {
                    const meta = getUrgencyMeta(item.urgency, language);
                    return (
                      <div
                        key={item.inventoryItemId}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-[20px] border p-3.5 transition ${meta.rowClass}`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <h3 className="text-sm font-extrabold text-[var(--qros-ink)]">
                              {item.name}
                            </h3>
                            {item.daysUntilStockout !== null &&
                              item.daysUntilStockout !== undefined && (
                                <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--qros-ink)]">
                                  {isEn
                                    ? `~${formatNumber(item.daysUntilStockout)}d left`
                                    : `Còn ~${formatNumber(item.daysUntilStockout)} ngày`}
                                </span>
                              )}
                          </div>

                          <p className="text-xs font-medium text-[var(--qros-muted)]">
                            {item.reason}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--qros-muted)]">
                            <span>
                              {isEn ? 'Available' : 'Khả dụng'}:{' '}
                              <strong className="font-mono text-[var(--qros-ink)]">
                                {formatNumber(item.availableQuantity)} {item.unit}
                              </strong>
                            </span>
                            <span>
                              {isEn ? 'Projected' : 'Dự báo cần'}:{' '}
                              <strong className="font-mono text-[var(--qros-ink)]">
                                {formatNumber(item.projectedUsage)} {item.unit}
                              </strong>
                            </span>
                            {Number(item.unitCost) > 0 && (
                              <span>
                                {isEn ? 'Est. cost' : 'Ước chi'}:{' '}
                                <strong className="font-mono text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                                  {formatCurrency(item.estimatedCost)}
                                </strong>
                              </span>
                            )}
                            {item.drivenByDishes?.length > 0 && (
                              <span className="truncate">
                                {isEn ? 'Driven by' : 'Món tiêu thụ'}:{' '}
                                <strong className="text-[var(--qros-ink)]">
                                  {item.drivenByDishes.join(', ')}
                                </strong>
                              </span>
                            )}
                          </div>
                        </div>

                        {onQuickRestock && (
                          <button
                            type="button"
                            onClick={() => onQuickRestock(item, language)}
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-4 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-95"
                          >
                            <PackagePlus size={14} />
                            {Number(item.suggestedRestockQty) > 0
                              ? `+${formatNumber(item.suggestedRestockQty)} ${item.unit}`
                              : isEn
                                ? 'Restock'
                                : 'Nhập nhanh'}
                          </button>
                        )}
                      </div>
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

export default AiRestockPanel;
