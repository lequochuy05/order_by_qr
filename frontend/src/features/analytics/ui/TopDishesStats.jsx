import React, { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  Info,
  Loader2,
  UtensilsCrossed,
} from 'lucide-react';
import { analyticsService } from '@entities/analytics';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useTranslation } from '@shared/lib/i18n';
import {
  addDaysToBusinessDate,
  formatBusinessDate,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  getBusinessToday,
  QROS_CHART_COLORS,
} from '@shared/lib';
import TopDishesTableSection from './TopDishesTableSection.jsx';

const ITEMS_PER_PAGE = 10;
const EMPTY_LIST = [];

const DATE_PRESETS = [
  { id: '7days', label: '7 ngày' },
  { id: '30days', label: '30 ngày' },
];

const getPresetRange = (presetId) => {
  const to = getBusinessToday();
  if (presetId === '30days') return { from: addDaysToBusinessDate(to, -29), to };
  return { from: addDaysToBusinessDate(to, -6), to };
};

const formatShortDay = (yyyyMmDd) => {
  if (!yyyyMmDd || yyyyMmDd.length < 10) return yyyyMmDd;
  return `${yyyyMmDd.slice(8, 10)}/${yyyyMmDd.slice(5, 7)}`;
};

const formatRangeLabel = (fromStr, toStr) => {
  if (!fromStr || !toStr) return 'Tùy chọn';
  return `${formatShortDay(fromStr)} – ${formatShortDay(toStr)}/${toStr.slice(0, 4)}`;
};

const CategoryPieTooltip = ({ active, payload, sortBy }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2 text-xs shadow-lg">
      <p className="font-extrabold text-[var(--qros-forest)]">{item.name}</p>
      <p className="mt-0.5 font-semibold text-[var(--qros-ink)]">
        {sortBy === 'revenue'
          ? formatCurrency(item.value)
          : `${formatNumber(item.value)} phần`}{' '}
        ({item.percent}%)
      </p>
    </div>
  );
};

const TopDishesStats = () => {
  const { copy: analyticsCopy } = useTranslation('analytics');
  const [preset, setPreset] = useState('7days');
  const [customRange, setCustomRange] = useState(() => getPresetRange('7days'));
  const [sortBy, setSortBy] = useState('qty'); // 'qty' | 'revenue'
  const [tableExpanded, setTableExpanded] = useState(false);
  const [page, setCurrentPage] = useState(0);

  const appliedRange = useMemo(() => {
    if (preset === 'custom') {
      const from = formatBusinessDate(customRange.from) || getBusinessToday();
      const to = formatBusinessDate(customRange.to) || from;
      return from <= to ? { from, to } : { from: to, to: from };
    }
    return getPresetRange(preset);
  }, [customRange.from, customRange.to, preset]);

  const { data: dishes = EMPTY_LIST, isPending: loadingDishes } = useQuery({
    queryKey: queryKeys.analytics.topDishes(appliedRange.from, appliedRange.to),
    queryFn: () => analyticsService.getTopDishes(appliedRange.from, appliedRange.to),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const sortedDishes = useMemo(() => {
    const copy = [...dishes];
    if (sortBy === 'revenue') {
      copy.sort((a, b) => Number(b.totalRevenue || 0) - Number(a.totalRevenue || 0));
    } else {
      copy.sort((a, b) => Number(b.totalQty || 0) - Number(a.totalQty || 0));
    }
    return copy;
  }, [dishes, sortBy]);

  const top10Dishes = useMemo(() => sortedDishes.slice(0, 10), [sortedDishes]);

  const kpi = useMemo(() => {
    const totalDishes = dishes.length;
    const totalQty = dishes.reduce((s, d) => s + Number(d.totalQty || 0), 0);
    const totalRev = dishes.reduce((s, d) => s + Number(d.totalRevenue || 0), 0);
    return { totalDishes, totalQty, totalRev };
  }, [dishes]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map();
    for (const d of dishes) {
      const cat = (d.categoryName || d.category || 'Khác').trim() || 'Khác';
      const val = sortBy === 'revenue' ? Number(d.totalRevenue || 0) : Number(d.totalQty || 0);
      map.set(cat, (map.get(cat) || 0) + val);
    }
    const entries = Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const totalVal = entries.reduce((sum, e) => sum + e.value, 0) || 1;
    return entries.map((e, idx) => ({
      ...e,
      percent: Math.round((e.value / totalVal) * 100),
      color: QROS_CHART_COLORS[idx % QROS_CHART_COLORS.length],
    }));
  }, [dishes, sortBy]);

  const maxRankMetric = useMemo(() => {
    if (top10Dishes.length === 0) return 1;
    const first = top10Dishes[0];
    return Math.max(
      1,
      sortBy === 'revenue' ? Number(first.totalRevenue || 0) : Number(first.totalQty || 0),
    );
  }, [sortBy, top10Dishes]);

  const maxQtyAll = dishes.length > 0 ? Math.max(1, Number(dishes[0].totalQty || 1)) : 1;
  const totalPages = Math.ceil(sortedDishes.length / ITEMS_PER_PAGE);
  const currentPage = totalPages > 0 ? Math.min(page, totalPages - 1) : 0;
  const paginatedDishes = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return sortedDishes.slice(start, start + ITEMS_PER_PAGE);
  }, [currentPage, sortedDishes]);

  const handleExport = () => {
    const header = 'Hạng,Tên món,Danh mục,Số lượng bán,Doanh thu';
    const escapeCsvValue = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = sortedDishes
      .map((d, i) =>
        [
          i + 1,
          escapeCsvValue(d.name),
          escapeCsvValue(d.categoryName || d.category || ''),
          d.totalQty || 0,
          d.totalRevenue || 0,
        ].join(','),
      )
      .join('\n');
    const totalRow = [
      '',
      escapeCsvValue('Tổng số lượng món bán / Tổng doanh thu'),
      '',
      kpi.totalQty,
      kpi.totalRev,
    ].join(',');
    const content = ['\uFEFF' + header, rows, totalRow].filter(Boolean).join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `top-dishes-${formatBusinessDate(appliedRange.from)}_${formatBusinessDate(appliedRange.to)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Món ăn bán chạy</p>
          <h1>Thống kê món ăn bán chạy</h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-5 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
        >
          <Download size={15} />
          <span>Xuất CSV</span>
        </button>
      </section>

      {/* Summary + Date Presets */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--qros-muted)]">
            <span className="font-extrabold text-[var(--qros-ink)]">
              {formatNumber(kpi.totalDishes)}
            </span>{' '}
            món có đơn ·{' '}
            <span className="font-extrabold text-[var(--qros-ink)]">
              {formatNumber(kpi.totalQty)}
            </span>{' '}
            phần đã bán ·{' '}
            <span
              className="inline-flex items-center gap-1 font-extrabold text-[var(--qros-ink)]"
              title={analyticsCopy.grossItemRevenueHelp}
            >
              {analyticsCopy.grossItemRevenueLabel}: {formatCurrency(kpi.totalRev)}
              <Info size={12} className="text-[var(--qros-muted)]" aria-hidden="true" />
            </span>
          </p>
          <p className="text-[11px] leading-snug text-[var(--qros-muted)]">
            {analyticsCopy.grossItemRevenueHelp}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {DATE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPreset(item.id);
                setCurrentPage(0);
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
            <span className="hidden sm:inline">
              {formatRangeLabel(appliedRange.from, appliedRange.to)}
            </span>
            <span className="sm:hidden">Tùy chọn</span>
          </button>
        </div>
      </div>

      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2.5 shadow-xs">
          <Calendar size={15} className="text-[var(--qros-orange)]" />
          <input
            type="date"
            value={customRange.from}
            onChange={(e) => {
              setCustomRange((prev) => ({ ...prev, from: e.target.value }));
              setCurrentPage(0);
            }}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3 py-1 text-xs font-bold text-[var(--qros-ink)] outline-none"
          />
          <span className="text-xs font-bold text-[var(--qros-muted)]">→</span>
          <input
            type="date"
            value={customRange.to}
            onChange={(e) => {
              setCustomRange((prev) => ({ ...prev, to: e.target.value }));
              setCurrentPage(0);
            }}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3 py-1 text-xs font-bold text-[var(--qros-ink)] outline-none"
          />
        </div>
      )}

      {loadingDishes && dishes.length === 0 ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={36} />
        </div>
      ) : (
        <>
          {/* Mobile Sort Toggle */}
          <div className="grid grid-cols-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] p-1 sm:hidden">
            <button
              type="button"
              onClick={() => setSortBy('qty')}
              className={`rounded-full py-2 text-xs font-extrabold transition ${
                sortBy === 'qty'
                  ? 'bg-[var(--qros-forest)] text-white shadow-xs'
                  : 'text-[var(--qros-ink)]'
              }`}
            >
              Theo số lượng
            </button>
            <button
              type="button"
              onClick={() => setSortBy('revenue')}
              className={`rounded-full py-2 text-xs font-extrabold transition ${
                sortBy === 'revenue'
                  ? 'bg-[var(--qros-forest)] text-white shadow-xs'
                  : 'text-[var(--qros-ink)]'
              }`}
            >
              Theo doanh thu
            </button>
          </div>

          {/* Main Grid: Top 10 Ranking + Category Donut */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Left: Top 10 Ranking */}
            <section className="overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs">
              {/* Desktop Card Header */}
              <div className="hidden items-center justify-between gap-3 border-b border-[var(--qros-line)] px-5 py-4 sm:flex">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                    Xếp hạng
                  </h2>
                  <span className="text-xs font-semibold text-[var(--qros-muted)]">
                    {sortBy === 'qty'
                      ? 'Top 10 món có số phần cao nhất'
                      : 'Top 10 món có doanh thu cao nhất'}
                  </span>
                </div>

                <div className="inline-flex rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-1">
                  <button
                    type="button"
                    onClick={() => setSortBy('qty')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      sortBy === 'qty'
                        ? 'bg-[var(--qros-forest)] text-white shadow-xs'
                        : 'text-[var(--qros-ink)] hover:bg-[var(--qros-white)]'
                    }`}
                  >
                    Theo số lượng
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy('revenue')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      sortBy === 'revenue'
                        ? 'bg-[var(--qros-forest)] text-white shadow-xs'
                        : 'text-[var(--qros-ink)] hover:bg-[var(--qros-white)]'
                    }`}
                  >
                    Theo doanh thu
                  </button>
                </div>
              </div>

              {top10Dishes.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 p-14 text-center text-[var(--qros-muted)]">
                  <UtensilsCrossed size={28} />
                  <p className="text-xs font-bold">Chưa có dữ liệu món bán trong khoảng thời gian này.</p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--qros-line)]/75">
                  {top10Dishes.map((dish, idx) => {
                    const rank = idx + 1;
                    const metric =
                      sortBy === 'revenue'
                        ? Number(dish.totalRevenue || 0)
                        : Number(dish.totalQty || 0);
                    const pct = Math.min(100, Math.round((metric / maxRankMetric) * 100));
                    const rankClass =
                      rank === 1
                        ? 'bg-[var(--qros-orange)] text-white'
                        : rank <= 3
                          ? 'bg-[var(--qros-forest)] text-white'
                          : 'bg-[var(--qros-cream)] text-[var(--qros-forest)] border border-[var(--qros-line)]';

                    return (
                      <div key={dish.menuItemId || `${dish.name}-${rank}`}>
                        {/* Desktop Row */}
                        <div className="hidden items-center gap-4 px-5 py-3.5 sm:flex">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-['Anton'] text-sm ${rankClass}`}
                          >
                            {rank}
                          </span>

                          {dish.img ? (
                            <img
                              src={dish.img}
                              alt={dish.name}
                              className="h-11 w-11 shrink-0 rounded-[12px] border border-[var(--qros-line)] object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]">
                              <UtensilsCrossed size={16} />
                            </div>
                          )}

                          <div className="w-[180px] shrink-0">
                            <p
                              className="line-clamp-2 text-sm font-extrabold leading-snug text-[var(--qros-ink)]"
                              title={dish.name}
                            >
                              {dish.name}
                            </p>
                            <span className="mt-1 inline-flex rounded-full bg-[var(--qros-lime)]/25 px-2.5 py-0.5 text-[10px] font-bold text-[var(--qros-forest)]">
                              {dish.categoryName || dish.category || 'Khác'}
                            </span>
                          </div>

                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--qros-cream)]">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full transition-all duration-500 ${
                                rank === 1
                                  ? 'bg-[var(--qros-forest)]'
                                  : 'bg-[var(--qros-forest)]/45'
                              }`}
                            />
                          </div>

                          <div className="w-16 shrink-0 text-right">
                            <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                              {formatNumber(dish.totalQty)}
                            </span>
                            <span className="ml-1 text-[11px] font-semibold text-[var(--qros-muted)]">
                              phần
                            </span>
                          </div>

                          <div className="w-28 shrink-0 text-right font-mono text-xs font-extrabold text-[var(--qros-ink)]">
                            {formatCurrency(dish.totalRevenue)}
                          </div>
                        </div>

                        {/* Mobile Row */}
                        <div className="flex items-center gap-3 px-4 py-3 sm:hidden">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-['Anton'] text-xs ${rankClass}`}
                          >
                            {rank}
                          </span>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="line-clamp-2 text-xs font-extrabold leading-snug text-[var(--qros-ink)]">
                              {dish.name}
                            </p>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full rounded-full ${
                                  rank === 1
                                    ? 'bg-[var(--qros-forest)]'
                                    : 'bg-[var(--qros-forest)]/45'
                                }`}
                              />
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div>
                              <span className="font-['Anton'] text-xl leading-none text-[var(--qros-forest)]">
                                {formatNumber(dish.totalQty)}
                              </span>
                              <span className="ml-0.5 text-[10px] font-semibold text-[var(--qros-muted)]">
                                phần
                              </span>
                            </div>
                            <p className="font-mono text-[11px] font-bold text-[var(--qros-muted)]">
                              {formatNumber(dish.totalRevenue)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Right: Category Breakdown Donut */}
            <section className="flex flex-col justify-between rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-5 shadow-xs">
              <div>
                <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                  Tỷ trọng danh mục
                </h2>
                <p className="text-xs font-medium text-[var(--qros-muted)]">
                  {sortBy === 'revenue' ? 'Theo doanh thu' : 'Theo số phần đã bán'}
                </p>

                <div className="relative mx-auto my-4 h-[200px] w-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={86}
                        paddingAngle={2}
                        stroke="var(--qros-white)"
                        strokeWidth={2}
                      >
                        {categoryBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CategoryPieTooltip sortBy={sortBy} />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-['Anton'] text-3xl leading-none text-[var(--qros-forest)]">
                      {sortBy === 'revenue'
                        ? formatCompactCurrency(kpi.totalRev)
                        : formatNumber(kpi.totalQty)}
                    </span>
                    <span className="mt-1 text-[11px] font-semibold text-[var(--qros-muted)]">
                      {sortBy === 'revenue' ? analyticsCopy.grossRevenueCol : 'lượt bán'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[var(--qros-line)] pt-4">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        style={{ backgroundColor: cat.color }}
                        className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                      />
                      <span className="truncate font-semibold text-[var(--qros-ink)]">
                        {cat.name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono font-extrabold text-[var(--qros-ink)]">
                        {sortBy === 'revenue'
                          ? formatCompactCurrency(cat.value)
                          : formatNumber(cat.value)}
                      </span>
                      <span className="w-8 text-right font-semibold text-[var(--qros-muted)]">
                        {cat.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Collapsible Full Table */}
          <section className="overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                  Bảng đầy đủ
                </h2>
                <span className="hidden text-xs font-medium text-[var(--qros-muted)] sm:inline">
                  Danh mục, số lượng, doanh thu, tỉ trọng từng món
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-1 text-xs font-bold text-[var(--qros-ink)] sm:inline-flex">
                  {formatNumber(sortedDishes.length)} món
                </span>
                <button
                  type="button"
                  onClick={() => setTableExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:bg-[var(--qros-cream)]"
                >
                  <span className="sm:hidden">{tableExpanded ? 'Đóng' : 'Mở'}</span>
                  <span className="hidden sm:inline">
                    {tableExpanded ? 'Thu gọn' : 'Mở rộng'}
                  </span>
                  {tableExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>

            {tableExpanded && (
              <div className="border-t border-[var(--qros-line)]">
                <TopDishesTableSection
                  dishes={sortedDishes}
                  paginatedDishes={paginatedDishes}
                  maxQty={maxQtyAll}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default TopDishesStats;
