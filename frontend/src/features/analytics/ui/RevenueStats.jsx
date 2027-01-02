import React, { useMemo, useState } from 'react';
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, ChevronDown, ChevronUp, Info, Loader2 } from 'lucide-react';
import { analyticsService } from '@entities/analytics';
import { getOrderFinalAmount, getOrderStatusMeta, ORDER_STATUSES } from '@entities/order';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useTranslation } from '@shared/lib/i18n';
import { CursorLoadMoreBar } from '@shared/ui';
import {
  addDaysToBusinessDate,
  formatBusinessDate,
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatOrderCode,
  getBusinessToday,
  QROS_CHART_THEME,
} from '@shared/lib';

const EMPTY_LIST = [];
const REVENUE_ORDERS_PAGE_SIZE = 20;

const deduplicateOrders = (pages = []) => {
  const seen = new Set();
  const rows = [];
  for (const page of pages) {
    const content = Array.isArray(page?.content) ? page.content : [];
    for (const order of content) {
      const key = order?.id ?? order?.orderId;
      if (key != null && seen.has(key)) continue;
      if (key != null) seen.add(key);
      rows.push(order);
    }
  }
  return rows;
};

const DATE_PRESETS = [
  { id: 'today', label: 'Hôm nay', days: 1 },
  { id: '7days', label: '7 ngày', days: 7 },
  { id: '30days', label: '30 ngày', days: 30 },
];

const getPresetRange = (presetId) => {
  const to = getBusinessToday();
  if (presetId === 'today') return { from: to, to };
  if (presetId === '30days') return { from: addDaysToBusinessDate(to, -29), to };
  return { from: addDaysToBusinessDate(to, -6), to };
};

const enumerateDays = (fromStr, toStr) => {
  if (!fromStr || !toStr) return [];
  const days = [];
  let cursor = fromStr;
  for (let i = 0; i < 62; i += 1) {
    days.push(cursor);
    if (cursor >= toStr) break;
    cursor = addDaysToBusinessDate(cursor, 1);
  }
  return days;
};

const formatShortDay = (yyyyMmDd) => {
  if (!yyyyMmDd || yyyyMmDd.length < 10) return yyyyMmDd;
  return `${yyyyMmDd.slice(8, 10)}/${yyyyMmDd.slice(5, 7)}`;
};

const RevenueChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-[14px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-extrabold text-[var(--qros-forest)]">{row.shortDate}</p>
      <p className="mt-1 font-semibold text-[var(--qros-ink)]">
        Kỳ này: <span className="font-mono font-black">{formatCurrency(row.revenue)}</span>
      </p>
      <p className="font-semibold text-[var(--qros-muted)]">
        Kỳ trước: <span className="font-mono font-bold">{formatCurrency(row.prevRevenue)}</span>
      </p>
      <p className="mt-0.5 font-semibold text-[var(--qros-orange)]">
        Số đơn: {formatNumber(row.orderCount)}
      </p>
    </div>
  );
};

const RevenueStats = () => {
  const { copy: analyticsCopy } = useTranslation('analytics');
  const [preset, setPreset] = useState('7days');
  const [customRange, setCustomRange] = useState(() => getPresetRange('7days'));
  const [txExpanded, setTxExpanded] = useState(true);

  const appliedRange = useMemo(() => {
    if (preset === 'custom') {
      const from = formatBusinessDate(customRange.from) || getBusinessToday();
      const to = formatBusinessDate(customRange.to) || from;
      return from <= to ? { from, to } : { from: to, to: from };
    }
    return getPresetRange(preset);
  }, [customRange.from, customRange.to, preset]);

  const prevRange = useMemo(() => {
    const daySpan = Math.max(1, enumerateDays(appliedRange.from, appliedRange.to).length);
    const prevTo = addDaysToBusinessDate(appliedRange.from, -1);
    const prevFrom = addDaysToBusinessDate(prevTo, -(daySpan - 1));
    return { from: prevFrom, to: prevTo };
  }, [appliedRange.from, appliedRange.to]);

  const { data: revenueData = EMPTY_LIST, isPending: loadingRevenue } = useQuery({
    queryKey: queryKeys.analytics.revenue(appliedRange.from, appliedRange.to),
    queryFn: () => analyticsService.getRevenue(appliedRange.from, appliedRange.to),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const { data: prevRevenueData = EMPTY_LIST } = useQuery({
    queryKey: queryKeys.analytics.revenue(prevRange.from, prevRange.to),
    queryFn: () => analyticsService.getRevenue(prevRange.from, prevRange.to),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const ordersQuery = useInfiniteQuery({
    queryKey: queryKeys.analytics.ordersCursor(
      appliedRange.from,
      appliedRange.to,
      REVENUE_ORDERS_PAGE_SIZE,
    ),
    queryFn: ({ pageParam }) =>
      analyticsService.getOrdersCursor(appliedRange.from, appliedRange.to, {
        cursor: pageParam || undefined,
        size: REVENUE_ORDERS_PAGE_SIZE,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => (lastPage?.hasNext ? lastPage.nextCursor : undefined),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const orders = useMemo(
    () => deduplicateOrders(ordersQuery.data?.pages || EMPTY_LIST),
    [ordersQuery.data],
  );
  const loadingOrders = ordersQuery.isPending;

  const { chartData, kpi, peakDay } = useMemo(() => {
    const currentByDay = new Map();
    for (const item of revenueData) {
      const key = formatBusinessDate(String(item.bucket || ''));
      if (!key) continue;
      const existing = currentByDay.get(key) || { revenue: 0, orders: 0 };
      currentByDay.set(key, {
        revenue: existing.revenue + Number(item.revenue || 0),
        orders: existing.orders + Number(item.orders || 0),
      });
    }

    const prevByDay = new Map();
    for (const item of prevRevenueData) {
      const key = formatBusinessDate(String(item.bucket || ''));
      if (!key) continue;
      prevByDay.set(key, (prevByDay.get(key) || 0) + Number(item.revenue || 0));
    }

    const currentDays = enumerateDays(appliedRange.from, appliedRange.to);
    const previousDays = enumerateDays(prevRange.from, prevRange.to);

    const rows = currentDays.map((dayKey, index) => {
      const cur = currentByDay.get(dayKey) || { revenue: 0, orders: 0 };
      const prevKey = previousDays[index];
      const prevRev = prevKey ? prevByDay.get(prevKey) || 0 : 0;
      return {
        dayKey,
        shortDate: formatShortDay(dayKey),
        revenue: cur.revenue,
        prevRevenue: prevRev,
        orderCount: cur.orders,
      };
    });

    let maxRev = -1;
    let maxOrderCount = -1;
    let maxDayLabel = '—';
    for (const row of rows) {
      if (row.revenue > maxRev) {
        maxRev = row.revenue;
        maxDayLabel = row.shortDate;
      }
      if (row.orderCount > maxOrderCount) {
        maxOrderCount = row.orderCount;
      }
    }

    const enrichedRows = rows.map((row) => ({
      ...row,
      orderLabel: row.orderCount > 0 && row.orderCount === maxOrderCount ? `${row.orderCount} ĐƠN` : '',
    }));

    const totalRev = rows.reduce((sum, r) => sum + r.revenue, 0);
    const totalOrd = rows.reduce((sum, r) => sum + r.orderCount, 0);
    const prevTotalRev = prevRevenueData.reduce((sum, r) => sum + Number(r.revenue || 0), 0);
    const avg = totalOrd > 0 ? Math.round(totalRev / totalOrd) : 0;

    let deltaPct = null;
    if (prevTotalRev > 0) {
      deltaPct = Math.round(((totalRev - prevTotalRev) / prevTotalRev) * 100);
    } else if (totalRev > 0) {
      deltaPct = 100;
    }

    return {
      chartData: enrichedRows,
      kpi: { totalRev, totalOrd, avg, prevTotalRev, deltaPct },
      peakDay: maxRev > 0 ? { label: maxDayLabel, revenue: maxRev } : null,
    };
  }, [appliedRange.from, appliedRange.to, prevRange.from, prevRange.to, prevRevenueData, revenueData]);

  const initialLoading =
    (loadingRevenue || loadingOrders) && revenueData.length === 0 && orders.length === 0;

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Phân tích tài chính</p>
          <h1>Thống kê doanh thu</h1>
        </div>
      </section>

      {/* Date Preset Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {DATE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPreset(item.id);
              }}
              className={`qros-tk-chip !min-h-[38px] shrink-0 !px-4 !text-[14px] ${
                preset === item.id ? 'on' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPreset('custom')}
            className={`qros-tk-chip !min-h-[38px] shrink-0 !px-4 !text-[14px] ${
              preset === 'custom' ? 'on' : ''
            }`}
          >
            <Calendar size={14} />
            <span>Tùy chọn</span>
          </button>
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1.5">
            <input
              type="date"
              value={customRange.from}
              onChange={(e) => setCustomRange((prev) => ({ ...prev, from: e.target.value }))}
              className="bg-transparent text-xs font-bold text-[var(--qros-ink)] outline-none"
            />
            <span className="text-xs font-bold text-[var(--qros-muted)]">→</span>
            <input
              type="date"
              value={customRange.to}
              onChange={(e) => setCustomRange((prev) => ({ ...prev, to: e.target.value }))}
              className="bg-transparent text-xs font-bold text-[var(--qros-ink)] outline-none"
            />
          </div>
        )}
      </div>

      {initialLoading ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={36} />
        </div>
      ) : (
        <>
          {/* Mobile Hero + 3-Stat Strip */}
          <div className="space-y-3 lg:hidden">
            <section className="rounded-[24px] bg-[var(--qros-forest)] p-5 text-white shadow-sm">
              <p
                className="inline-flex items-center gap-1.5 text-sm font-bold italic text-[var(--qros-lime)]"
                title={analyticsCopy.netRevenueHelp}
              >
                <span>{analyticsCopy.netRevenueLabel}</span>
                <Info size={13} aria-hidden="true" />
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-['Anton'] text-5xl leading-none tracking-wide text-white">
                  {formatNumber(kpi.totalRev)}
                </span>
                <span className="text-xs font-extrabold uppercase text-white/90">VND</span>
              </div>
              {kpi.deltaPct !== null && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-black ${
                      kpi.deltaPct >= 0
                        ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                        : 'bg-[var(--qros-orange)] text-white'
                    }`}
                  >
                    {kpi.deltaPct >= 0 ? '▲' : '▼'} {Math.abs(kpi.deltaPct)}%
                  </span>
                  <span className="text-xs font-medium text-white/85">so với kỳ trước</span>
                </div>
              )}
            </section>

            <section className="grid grid-cols-3 divide-x divide-[var(--qros-line)] rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] py-3 shadow-xs">
              <div className="px-3 text-left">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                  Số đơn
                </p>
                <p className="mt-0.5 font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                  {formatNumber(kpi.totalOrd)}
                </p>
              </div>
              <div className="px-3 text-left">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                  TB / Đơn
                </p>
                <p className="mt-0.5 font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                  {formatNumber(kpi.avg)}
                </p>
              </div>
              <div className="px-3 text-left">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                  Cao nhất
                </p>
                <p className="mt-0.5 font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                  {peakDay?.label || '—'}
                </p>
              </div>
            </section>
          </div>

          {/* Desktop Split Summary + Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
            {/* Desktop Left Summary Panel */}
            <aside className="hidden flex-col justify-between rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-5 lg:flex">
              <div>
                <p
                  className="inline-flex items-center gap-1.5 text-sm font-bold italic text-[var(--qros-orange)]"
                  title={analyticsCopy.netRevenueHelp}
                >
                  <span>{analyticsCopy.netRevenueLabel}</span>
                  <Info size={13} aria-hidden="true" />
                </p>
                <div className="mt-1 font-['Anton'] text-5xl leading-none tracking-wide text-[var(--qros-forest)]">
                  {formatNumber(kpi.totalRev)}
                </div>
                <div className="mt-1 text-xs font-extrabold uppercase text-[var(--qros-ink)]">
                  VND
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[var(--qros-muted)]">
                  {analyticsCopy.netRevenueHelp}
                </p>

                {kpi.deltaPct !== null && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                        kpi.deltaPct >= 0
                          ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                          : 'bg-[var(--qros-orange)] text-white'
                      }`}
                    >
                      {kpi.deltaPct >= 0 ? '▲' : '▼'} {Math.abs(kpi.deltaPct)}%
                    </span>
                    <span className="text-xs font-medium text-[var(--qros-muted)]">
                      so với kỳ trước ({formatNumber(kpi.prevTotalRev)})
                    </span>
                  </div>
                )}

                <div className="my-5 border-t border-[var(--qros-line)]" />

                <div className="space-y-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                      Số đơn
                    </span>
                    <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                      {formatNumber(kpi.totalOrd)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                      Trung bình / đơn
                    </span>
                    <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                      {formatNumber(kpi.avg)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                      Ngày cao nhất
                    </span>
                    <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                      {peakDay?.label || '—'}
                    </span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Charts Card */}
            <section className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs sm:p-5">
              {/* Top Chart Header + Legend */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                    Doanh thu theo ngày
                  </h2>
                  {peakDay && (
                    <span className="hidden rounded-full bg-[var(--qros-orange)] px-3 py-0.5 text-[11px] font-extrabold text-white sm:inline-flex">
                      Cao nhất · {formatNumber(peakDay.revenue)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-bold text-[var(--qros-ink)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[var(--qros-forest)]" />
                    Kỳ này
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--qros-muted)]">
                    <span className="inline-block w-4 border-t-2 border-dashed border-[var(--qros-chart-neutral)]" />
                    Kỳ trước
                  </span>
                </div>
              </div>

              {/* Revenue Bar + Previous Period Dashed Line */}
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid
                      stroke={QROS_CHART_THEME.gridStroke}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="shortDate"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: QROS_CHART_THEME.axisColor, fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => formatCompactCurrency(v)}
                      tick={{ fill: QROS_CHART_THEME.axisColor, fontSize: 11, fontWeight: 600 }}
                    />
                    <Tooltip content={<RevenueChartTooltip />} />
                    <Bar
                      dataKey="revenue"
                      fill="var(--qros-forest)"
                      radius={[8, 8, 2, 2]}
                      maxBarSize={42}
                    />
                    <Line
                      type="monotone"
                      dataKey="prevRevenue"
                      stroke={QROS_CHART_THEME.neutralStroke}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{
                        r: 3.5,
                        fill: QROS_CHART_THEME.dotStroke,
                        stroke: QROS_CHART_THEME.neutralStroke,
                        strokeWidth: 2,
                      }}
                      activeDot={{ r: 5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="my-4 border-t border-[var(--qros-line)]" />

              {/* Bottom Chart: Orders Per Day */}
              <h3 className="mb-2 font-['Anton'] text-sm uppercase tracking-wide text-[var(--qros-forest)]">
                Số đơn theo ngày
              </h3>
              <div className="h-[115px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 18, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid
                      stroke={QROS_CHART_THEME.gridStroke}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="shortDate" hide />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: QROS_CHART_THEME.axisColor, fontSize: 11, fontWeight: 600 }}
                    />
                    <Bar
                      dataKey="orderCount"
                      fill="var(--qros-orange)"
                      radius={[8, 8, 2, 2]}
                      maxBarSize={36}
                    >
                      <LabelList
                        dataKey="orderLabel"
                        position="top"
                        style={{
                          fill: 'var(--qros-orange)',
                          fontFamily: 'Anton, sans-serif',
                          fontSize: '12px',
                          letterSpacing: '0.03em',
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Collapsible Transaction Details */}
          <section className="overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--qros-line)] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                  Chi tiết giao dịch
                </h2>
                <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-0.5 text-xs font-bold text-[var(--qros-ink)]">
                  {formatNumber(kpi.totalOrd || orders.length)} đơn hàng
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTxExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:bg-[var(--qros-cream)]"
              >
                <span>{txExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
                {txExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>

            {txExpanded && (
              <>
                {orders.length === 0 ? (
                  <div className="p-10 text-center text-xs font-semibold text-[var(--qros-muted)]">
                    Không có giao dịch nào trong khoảng thời gian này.
                  </div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/40 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                            <th className="px-5 py-3">Mã đơn</th>
                            <th className="px-4 py-3">Thời gian</th>
                            <th className="px-4 py-3">Nhân viên</th>
                            <th className="px-4 py-3">Trạng thái</th>
                            <th className="px-5 py-3 text-right">Tổng tiền</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--qros-line)]/70 text-xs">
                          {orders.map((order) => {
                            const statusMeta = getOrderStatusMeta(order.status, 'vi');
                            const isCompleted = order.status === ORDER_STATUSES.COMPLETED;
                            return (
                              <tr key={order.id} className="hover:bg-[var(--qros-cream)]/35">
                                <td className="px-5 py-3.5 font-mono font-black text-[var(--qros-orange)]">
                                  {formatOrderCode(order)}
                                </td>
                                <td className="px-4 py-3.5 font-medium text-[var(--qros-muted)]">
                                  {formatDateTime(order.createdAt)}
                                </td>
                                <td className="px-4 py-3.5 font-bold text-[var(--qros-ink)]">
                                  {order.paidByName || '—'}
                                </td>
                                <td className="px-4 py-3.5">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                                      isCompleted
                                        ? 'bg-[var(--qros-lime)]/45 text-[var(--qros-forest)]'
                                        : 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                                    }`}
                                  >
                                    {statusMeta.label}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5 text-right font-mono font-black text-[var(--qros-ink)]">
                                  {formatCurrency(getOrderFinalAmount(order))}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Transaction Cards */}
                    <div className="divide-y divide-[var(--qros-line)]/75 md:hidden">
                      {orders.map((order) => {
                        const statusMeta = getOrderStatusMeta(order.status, 'vi');
                        const isCompleted = order.status === ORDER_STATUSES.COMPLETED;
                        return (
                          <div key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-black text-[var(--qros-orange)]">
                                {formatOrderCode(order)}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-[var(--qros-muted)]">
                                {formatDateTime(order.createdAt)}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-mono text-sm font-black text-[var(--qros-ink)]">
                                {formatNumber(getOrderFinalAmount(order))}
                              </p>
                              <span
                                className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  isCompleted
                                    ? 'bg-[var(--qros-lime)]/45 text-[var(--qros-forest)]'
                                    : 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                                }`}
                              >
                                {statusMeta.label}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-[var(--qros-line)]/75 px-4 pb-4 pt-2">
                      <CursorLoadMoreBar
                        loadedCount={orders.length}
                        totalCount={kpi.totalOrd || null}
                        hasNext={Boolean(ordersQuery.hasNextPage)}
                        loading={Boolean(ordersQuery.isFetchingNextPage)}
                        itemLabel="đơn hàng"
                        onLoadMore={() => ordersQuery.fetchNextPage()}
                      />
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default RevenueStats;
