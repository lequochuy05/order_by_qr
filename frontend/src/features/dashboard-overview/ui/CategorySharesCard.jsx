import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCompactCurrency, formatCurrency, formatPercent, QROS_CHART_COLORS } from '@shared/lib';

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 shadow-xl">
        <p className="mb-1 text-xs font-bold text-[var(--qros-ink)]">{data.name}</p>
        <p className="font-mono text-sm font-extrabold text-[var(--qros-orange)]">
          {formatCurrency(data.value)}
        </p>
      </div>
    );
  }
  return null;
};

const CategorySharesCard = ({ categoryShares, isEn }) => {
  const totalCategoryRevenue = categoryShares.reduce((acc, item) => acc + (item.value || 0), 0);

  return (
    <div className="qros-admin-tray flex flex-col justify-between">
      <div>
        <div className="mb-4">
          <h3 className="qros-admin-sh-title">
            {isEn ? 'Category breakdown' : 'Tỉ trọng danh mục'}
          </h3>
          <p className="qros-admin-sh-sc">{isEn ? 'Last 7 days' : '7 ngày qua'}</p>
        </div>

        <div className="relative flex h-56 items-center justify-center">
          {categoryShares.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryShares}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={82}
                  paddingAngle={4}
                  cornerRadius={6}
                  dataKey="value"
                >
                  {categoryShares.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.id ?? entry.name ?? index}`}
                      fill={QROS_CHART_COLORS[index % QROS_CHART_COLORS.length]}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-xs text-[var(--qros-muted)]">
              {isEn ? 'No sales data yet' : 'Chưa có thông tin bán hàng'}
            </div>
          )}

          {/* Center Donut Label */}
          {categoryShares.length > 0 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="qros-admin-lbl text-[10px]">
                {isEn ? 'Total' : 'Tổng cộng'}
              </span>
              <span className="qros-admin-head text-lg text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                {formatCompactCurrency(totalCategoryRevenue)}
              </span>
            </div>
          )}
        </div>

        {/* Category Legend Badges */}
        <div className="mt-4 flex flex-wrap gap-2">
          {categoryShares.map((entry, index) => {
            const percent =
              totalCategoryRevenue > 0 ? (entry.value / totalCategoryRevenue) * 100 : 0;
            const color = QROS_CHART_COLORS[index % QROS_CHART_COLORS.length];
            return (
              <div
                key={`legend-${entry.id ?? entry.name ?? index}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3 py-1 text-xs text-[var(--qros-ink)]"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="max-w-[90px] truncate font-semibold">{entry.name}</span>
                <span className="font-mono font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {formatPercent(percent)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategorySharesCard;
