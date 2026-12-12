import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatPercent,
  QROS_CHART_THEME,
} from '@shared/lib';
import { getForecastSummary, getRevenueInsight, getTrendLabel } from '../lib/forecastUtils.js';

const CustomForecastTooltip = ({ active, payload, label, language = 'vi' }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-3.5 shadow-xl">
        <p className="mb-2 text-xs font-semibold text-[var(--qros-muted)]">
          {data.date ? formatDate(data.date) : label}
        </p>
        <div className="space-y-1.5">
          {payload.map((entry, index) => {
            if (entry.value == null) return null;
            const isActual = entry.dataKey === 'actual';
            return (
              <div
                key={`tooltip-${index}`}
                className="flex items-center justify-between gap-4 text-xs"
              >
                <span className="flex items-center gap-1.5 font-medium text-[var(--qros-muted)]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: isActual
                        ? QROS_CHART_THEME.primary
                        : QROS_CHART_THEME.accent,
                    }}
                  />
                  {isActual
                    ? language === 'en'
                      ? 'Actual revenue'
                      : 'Doanh thu thực tế'
                    : language === 'en'
                      ? 'AI forecast'
                      : 'Dự báo AI'}
                  :
                </span>
                <span className="font-mono font-bold text-[var(--qros-ink)]">
                  {formatCurrency(entry.value)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

const RevenueForecastCard = ({ revenueForecastData, isEn, language }) => {
  const forecastSummary = getForecastSummary(revenueForecastData);
  const revenueInsight = getRevenueInsight(forecastSummary, language);

  return (
    <div className="qros-admin-tray">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="qros-admin-sh-title">
            {isEn ? 'Revenue forecast' : 'Dự báo doanh thu'}
          </h3>
          <p className="qros-admin-sh-sc">{isEn ? 'Next 7 days' : '7 ngày tới'}</p>
        </div>
      </div>

      {/* Forecast Metric Mini-cards */}
      {revenueForecastData.length > 0 && (
        <div className="qros-admin-stats mb-4">
          <div className="qros-admin-stat">
            <div className="qros-admin-lbl">
              {isEn ? 'Tomorrow forecast' : 'Dự báo ngày mai'}
            </div>
            <div className="qros-admin-stat-val mt-1">
              {formatCurrency(forecastSummary.forecastTomorrow)}
            </div>
          </div>

          <div className="qros-admin-stat">
            <div className="qros-admin-lbl">
              {isEn ? 'vs 7-day average' : 'So với trung bình 7 ngày'}
            </div>
            <div className="qros-admin-stat-val mt-1">
              {formatPercent(forecastSummary.diffPercent, { showSign: true })}
            </div>
          </div>

          <div className="qros-admin-stat qros-admin-stat--ok">
            <div className="qros-admin-lbl">{isEn ? 'Trend' : 'Xu hướng'}</div>
            <div className="qros-admin-stat-val mt-1">
              {getTrendLabel(forecastSummary.trend, language)}
            </div>
          </div>
        </div>
      )}

      {/* AI Guidance Box */}
      {revenueForecastData.length > 0 && revenueInsight && (
        <div className="qros-admin-tip mb-4">
          <b>{isEn ? 'Management tip:' : 'Gợi ý điều hành:'}</b> {revenueInsight}
        </div>
      )}

      {/* Legend */}
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--qros-ink)]">
        <span className="inline-flex items-center gap-1.5">
          <i className="inline-block h-1 w-3.5 rounded-sm bg-[var(--qros-chart-primary)]" />
          {isEn ? 'Actual revenue' : 'Doanh thu thực tế'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="inline-block h-1 w-3.5 rounded-sm bg-[var(--qros-chart-accent)]" />
          {isEn ? 'AI forecast' : 'Dự báo bởi AI'}
        </span>
      </div>

      {/* Chart Container */}
      <div className="h-60 w-full">
        {revenueForecastData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={revenueForecastData}
              margin={{ top: 10, right: 10, bottom: 5, left: 0 }}
            >
              <defs>
                <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={QROS_CHART_THEME.lime} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={QROS_CHART_THEME.lime} stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={QROS_CHART_THEME.gridStroke} opacity={0.9} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ ...QROS_CHART_THEME.axisTick, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                dy={5}
              />
              <YAxis
                tickFormatter={formatCompactCurrency}
                tick={{ ...QROS_CHART_THEME.axisTick, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={50}
              />
              <Tooltip content={<CustomForecastTooltip language={language} />} />
              <Area
                type="monotone"
                dataKey="actual"
                stroke={QROS_CHART_THEME.primary}
                strokeWidth={3}
                fill="url(#actualGrad)"
                activeDot={{
                  r: 6,
                  fill: QROS_CHART_THEME.primary,
                  stroke: QROS_CHART_THEME.dotStroke,
                  strokeWidth: 2,
                }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke={QROS_CHART_THEME.accent}
                strokeWidth={3}
                strokeDasharray="6 6"
                dot={{
                  r: 4,
                  fill: QROS_CHART_THEME.accent,
                  stroke: QROS_CHART_THEME.dotStroke,
                  strokeWidth: 1.5,
                }}
                activeDot={{ r: 6, fill: QROS_CHART_THEME.accent }}
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[var(--qros-muted)]">
            {isEn ? 'No forecast data yet' : 'Chưa có dữ liệu dự báo doanh thu'}
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenueForecastCard;
