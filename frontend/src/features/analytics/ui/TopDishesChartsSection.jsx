import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp, UtensilsCrossed } from 'lucide-react';
import { formatCurrency, formatItemCount, formatNumber, QROS_CHART_THEME } from '@shared/lib';

const CustomBarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-3.5 shadow-xl">
        <p className="text-xs font-bold text-[var(--qros-ink)] mb-2">{data.fullName}</p>
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--qros-muted)]">Số lượng bán:</span>
            <span className="font-extrabold text-[var(--qros-orange)] font-mono">
              {formatItemCount(data.quantity)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--qros-muted)]">Doanh thu:</span>
            <span className="font-extrabold text-[var(--qros-ink)] font-mono">
              {formatCurrency(data.revenue)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 shadow-xl">
        <p className="text-xs font-semibold text-[var(--qros-muted)] mb-1">
          {data.payload?.date || label}
        </p>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--qros-chart-primary)]" />
          <span className="text-[var(--qros-muted)] font-medium">Tổng bán ra:</span>
          <span className="font-bold text-[var(--qros-ink)] font-mono">
            {formatItemCount(data.value)}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const EmptyChartState = () => (
  <div className="h-full flex flex-col items-center justify-center text-[var(--qros-muted)] py-12">
    <UtensilsCrossed size={48} className="opacity-25 mb-3" />
    <p className="text-sm font-semibold">Chưa có dữ liệu thống kê món ăn</p>
  </div>
);

const TopDishesChartsSection = ({ barData, trendData }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Horizontal BarChart - Top 10 Best Sellers */}
    <div className="qros-admin-tray min-w-0">
      <div className="flex items-center gap-2.5 mb-1">
        <span className="qros-admin-ic qros-ic-1 !w-9 !h-9 !rounded-xl">
          <BarChart3 size={18} />
        </span>
        <h3 className="text-lg font-black text-[var(--qros-ink)] tracking-tight">
          Top 10 món bán chạy nhất
        </h3>
      </div>
      <p className="text-xs text-[var(--qros-muted)] mb-6">
        Xếp hạng 10 món ăn có sản lượng phục vụ cao nhất trong kỳ
      </p>

      <div className="h-[380px] w-full">
        {barData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ left: 5, right: 20 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke={QROS_CHART_THEME.gridStroke}
              />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={QROS_CHART_THEME.axisTick}
                tickFormatter={formatNumber}
              />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={QROS_CHART_THEME.axisTickBold}
                width={125}
              />
              <RechartsTooltip
                content={<CustomBarTooltip />}
                cursor={{ fill: QROS_CHART_THEME.cursorFill }}
              />
              <Bar
                dataKey="quantity"
                fill={QROS_CHART_THEME.accent}
                radius={[0, 8, 8, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChartState />
        )}
      </div>
    </div>

    {/* AreaChart - Daily Trend */}
    <div className="qros-admin-tray min-w-0">
      <div className="flex items-center gap-2.5 mb-1">
        <span className="qros-admin-ic qros-ic-2 !w-9 !h-9 !rounded-xl">
          <TrendingUp size={18} />
        </span>
        <h3 className="text-lg font-black text-[var(--qros-ink)] tracking-tight">
          Xu hướng gọi món theo ngày
        </h3>
      </div>
      <p className="text-xs text-[var(--qros-muted)] mb-6">
        Tổng số món phục vụ qua từng mốc thời gian
      </p>

      <div className="h-[380px] w-full">
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--qros-chart-primary)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--qros-chart-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={QROS_CHART_THEME.gridStroke}
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={QROS_CHART_THEME.axisTick}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={QROS_CHART_THEME.axisTick}
                allowDecimals={false}
                tickFormatter={formatNumber}
                width={40}
              />
              <RechartsTooltip content={<CustomTrendTooltip />} />
              <Area
                type="monotone"
                dataKey="quantity"
                stroke={QROS_CHART_THEME.primary}
                fill="url(#trendGrad)"
                strokeWidth={3}
                activeDot={{
                  r: 6,
                  fill: QROS_CHART_THEME.primary,
                  stroke: QROS_CHART_THEME.dotStroke,
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChartState />
        )}
      </div>
    </div>
  </div>
);

export default TopDishesChartsSection;
