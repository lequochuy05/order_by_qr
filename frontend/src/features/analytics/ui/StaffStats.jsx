import React, { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Award, Calendar, Loader2, Users } from 'lucide-react';
import { analyticsService } from '@entities/analytics';
import { useUserPageQuery } from '@entities/user';
import { queryKeys } from '@shared/api/queryKeys.js';
import {
  addDaysToBusinessDate,
  formatBusinessDate,
  formatCurrency,
  formatNumber,
  formatRole,
  getBusinessToday,
  normalizeSearchText,
} from '@shared/lib';

const EMPTY_LIST = [];
const DONUT_COLORS = ['#17482a', '#d95326', '#c3d62f', '#bfa87a', '#4f7a5a', '#e08b4f'];

const DATE_PRESETS = [
  { id: '7days', label: '7 ngày' },
  { id: '30days', label: '30 ngày' },
];

const ROLE_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'MANAGER', label: 'Quản lý' },
  { id: 'CASHIER', label: 'Thu ngân' },
  { id: 'STAFF', label: 'Phục vụ' },
  { id: 'CHEF', label: 'Bếp' },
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

const getInitial = (name = '') => {
  const trimmed = String(name).trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
};

const StaffPieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2 text-xs shadow-lg">
      <p className="font-extrabold text-[var(--qros-forest)]">{item.name}</p>
      <p className="mt-0.5 font-semibold text-[var(--qros-ink)]">
        {formatCurrency(item.value)} ({item.percent}%)
      </p>
    </div>
  );
};

const StaffStats = () => {
  const [preset, setPreset] = useState('7days');
  const [customRange, setCustomRange] = useState(() => getPresetRange('7days'));
  const [roleFilter, setRoleFilter] = useState('ALL');

  const appliedRange = useMemo(() => {
    if (preset === 'custom') {
      const from = formatBusinessDate(customRange.from) || getBusinessToday();
      const to = formatBusinessDate(customRange.to) || from;
      return from <= to ? { from, to } : { from: to, to: from };
    }
    return getPresetRange(preset);
  }, [customRange.from, customRange.to, preset]);

  const { data: rawEmployees = EMPTY_LIST, isPending: loading } = useQuery({
    queryKey: queryKeys.analytics.staff(appliedRange.from, appliedRange.to),
    queryFn: async () => {
      const data = await analyticsService.getUsers(appliedRange.from, appliedRange.to);
      return [...data].sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0));
    },
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const { data: userPage } = useUserPageQuery({ page: 0, size: 100 });

  const employees = useMemo(() => {
    const directory = userPage?.content || [];
    const byId = new Map();
    const byName = new Map();
    for (const u of directory) {
      if (u.id != null) byId.set(u.id, u);
      if (u.fullName) byName.set(normalizeSearchText(u.fullName).trim(), u);
    }
    return rawEmployees.map((emp) => {
      const matched =
        (emp.userId != null ? byId.get(emp.userId) : null) ||
        (emp.id != null ? byId.get(emp.id) : null) ||
        byName.get(normalizeSearchText(emp.fullName || '').trim());
      return {
        ...emp,
        role: emp.role || matched?.role || null,
        avatarUrl: emp.avatarUrl || matched?.avatarUrl || null,
      };
    });
  }, [rawEmployees, userPage]);

  const filteredEmployees = useMemo(() => {
    if (roleFilter === 'ALL') return employees;
    return employees.filter((emp) => emp.role === roleFilter);
  }, [employees, roleFilter]);

  const totalRevenue = useMemo(
    () => filteredEmployees.reduce((sum, emp) => sum + Number(emp.revenue || 0), 0),
    [filteredEmployees],
  );

  const pieData = useMemo(() => {
    if (!filteredEmployees.length) return [];
    const top5 = filteredEmployees.slice(0, 5);
    const othersRevenue = filteredEmployees
      .slice(5)
      .reduce((acc, curr) => acc + Number(curr.revenue || 0), 0);

    const rows = top5.map((e) => ({
      name: e.fullName,
      value: Number(e.revenue || 0),
    }));

    if (othersRevenue > 0) {
      rows.push({ name: 'Khác (Còn lại)', value: othersRevenue });
    }

    const total = rows.reduce((sum, r) => sum + r.value, 0) || 1;
    return rows.map((r, idx) => ({
      ...r,
      percent: Math.round((r.value / total) * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
  }, [filteredEmployees]);

  const maxRev = useMemo(() => {
    if (filteredEmployees.length === 0) return 1;
    return Math.max(1, ...filteredEmployees.map((e) => Number(e.revenue || 0)));
  }, [filteredEmployees]);

  const podiumEmployees = filteredEmployees.slice(0, 3);
  const rank1 = podiumEmployees[0];
  const rank2 = podiumEmployees[1];
  const rank3 = podiumEmployees[2];

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header inside standard canvas tray */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Đội ngũ phục vụ</p>
          <h1>Hiệu suất nhân viên</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {DATE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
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
      </section>

      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2.5 shadow-xs">
          <Calendar size={15} className="text-[var(--qros-orange)]" />
          <input
            type="date"
            value={customRange.from}
            onChange={(e) => setCustomRange((prev) => ({ ...prev, from: e.target.value }))}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3 py-1 text-xs font-bold text-[var(--qros-ink)] outline-none"
          />
          <span className="text-xs font-bold text-[var(--qros-muted)]">→</span>
          <input
            type="date"
            value={customRange.to}
            onChange={(e) => setCustomRange((prev) => ({ ...prev, to: e.target.value }))}
            className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3 py-1 text-xs font-bold text-[var(--qros-ink)] outline-none"
          />
        </div>
      )}

      {/* Role Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="hidden shrink-0 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)] sm:inline">
          Vai trò
        </span>
        {ROLE_FILTERS.map((role) => {
          const isSelected = roleFilter === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => setRoleFilter(role.id)}
              className={`qros-tk-chip !min-h-[36px] shrink-0 !px-4 !text-[13px] ${
                isSelected ? '!border-[var(--qros-forest)] !bg-[var(--qros-forest)] !text-white' : ''
              }`}
            >
              {role.label}
            </button>
          );
        })}
      </div>

      {loading && employees.length === 0 ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={36} />
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-16 text-center text-[var(--qros-muted)]">
          <Users className="mb-2 h-11 w-11 opacity-35" />
          <p className="text-sm font-bold text-[var(--qros-ink)]">
            Không có dữ liệu nhân viên trong khoảng thời gian này
          </p>
        </div>
      ) : (
        <>
          {/* Main Split: Podium + Revenue Donut */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Left: Podium */}
            <section className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs sm:p-5">
              <div className="mb-4 flex items-baseline gap-2.5">
                <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                  Bục vinh danh
                </h2>
                <span className="text-xs font-medium text-[var(--qros-muted)]">
                  Xếp theo doanh thu
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-3 md:items-end ${
                  rank3 ? 'md:grid-cols-3' : rank2 ? 'md:grid-cols-2' : 'md:grid-cols-1'
                }`}
              >
                {/* Rank 1 */}
                {rank1 && (
                  <article className="relative flex flex-col justify-between rounded-[20px] bg-[var(--qros-forest)] p-5 text-white shadow-sm md:min-h-[250px]">
                    <div className="flex items-start justify-between gap-2">
                      {rank1.avatarUrl ? (
                        <img
                          src={rank1.avatarUrl}
                          alt={rank1.fullName}
                          className="h-14 w-14 rounded-full border-2 border-[var(--qros-lime)] object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-lime)] font-['Anton'] text-2xl text-[var(--qros-forest)]">
                          {getInitial(rank1.fullName)}
                        </div>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qros-orange)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
                        <Award size={12} />
                        Hạng 1
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="font-['Anton'] text-xl uppercase tracking-wide text-white">
                        {rank1.fullName}
                      </h3>
                      <p className="text-xs font-bold text-[var(--qros-lime)]">
                        {rank1.role ? formatRole(rank1.role) : 'Nhân viên'}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-['Anton'] text-4xl leading-none text-[var(--qros-lime)]">
                          {formatNumber(rank1.revenue || 0)}
                        </span>
                        <span className="text-xs font-extrabold uppercase text-white/90">VND</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-white/80">
                        {formatNumber(rank1.orders || 0)} đơn · TB{' '}
                        {formatNumber(
                          rank1.orders > 0 ? Math.round((rank1.revenue || 0) / rank1.orders) : 0,
                        )}{' '}
                        / đơn
                      </p>
                    </div>
                  </article>
                )}

                {/* Rank 2 */}
                {rank2 && (
                  <article className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/85 p-4 md:min-h-[205px] md:flex-col md:items-stretch md:justify-between">
                    <div className="flex items-center gap-3 md:items-start md:justify-between">
                      {rank2.avatarUrl ? (
                        <img
                          src={rank2.avatarUrl}
                          alt={rank2.fullName}
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] font-['Anton'] text-xl text-white">
                          {getInitial(rank2.fullName)}
                        </div>
                      )}
                      <span className="hidden rounded-full bg-[var(--qros-forest)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white md:inline-flex">
                        Hạng 2
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 md:mt-3 md:flex-none">
                      <h3 className="truncate font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                        {rank2.fullName}
                      </h3>
                      <p className="text-xs font-medium text-[var(--qros-muted)]">
                        {rank2.role ? formatRole(rank2.role) : 'Nhân viên'}
                        <span className="md:hidden"> · {formatNumber(rank2.orders || 0)} đơn</span>
                      </p>
                      <div className="mt-1 flex items-baseline gap-1 md:hidden">
                        <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                          {formatNumber(rank2.revenue || 0)}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--qros-muted)]">VND</span>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-[var(--qros-forest)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white md:hidden">
                      Hạng 2
                    </span>

                    <div className="hidden md:block">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-['Anton'] text-3xl leading-none text-[var(--qros-forest)]">
                          {formatNumber(rank2.revenue || 0)}
                        </span>
                        <span className="text-[11px] font-bold text-[var(--qros-muted)]">VND</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
                        {formatNumber(rank2.orders || 0)} đơn · TB{' '}
                        {formatNumber(
                          rank2.orders > 0 ? Math.round((rank2.revenue || 0) / rank2.orders) : 0,
                        )}{' '}
                        / đơn
                      </p>
                    </div>
                  </article>
                )}

                {/* Rank 3 */}
                {rank3 && (
                  <article className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-4 md:min-h-[180px] md:flex-col md:items-stretch md:justify-between">
                    <div className="flex items-center gap-3 md:items-start md:justify-between">
                      {rank3.avatarUrl ? (
                        <img
                          src={rank3.avatarUrl}
                          alt={rank3.fullName}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qros-white)] font-['Anton'] text-lg text-[var(--qros-forest)] border border-[var(--qros-line)]">
                          {getInitial(rank3.fullName)}
                        </div>
                      )}
                      <span className="hidden rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--qros-forest)] md:inline-flex">
                        Hạng 3
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 md:mt-2 md:flex-none">
                      <h3 className="truncate font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                        {rank3.fullName}
                      </h3>
                      <p className="text-xs font-medium text-[var(--qros-muted)]">
                        {rank3.role ? formatRole(rank3.role) : 'Nhân viên'}
                        <span className="md:hidden"> · {formatNumber(rank3.orders || 0)} đơn</span>
                      </p>
                      <div className="mt-1 flex items-baseline gap-1 md:hidden">
                        <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                          {formatNumber(rank3.revenue || 0)}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--qros-muted)]">VND</span>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--qros-forest)] md:hidden">
                      Hạng 3
                    </span>

                    <div className="hidden md:block">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                          {formatNumber(rank3.revenue || 0)}
                        </span>
                        <span className="text-[11px] font-bold text-[var(--qros-muted)]">VND</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
                        {formatNumber(rank3.orders || 0)} đơn · TB{' '}
                        {formatNumber(
                          rank3.orders > 0 ? Math.round((rank3.revenue || 0) / rank3.orders) : 0,
                        )}{' '}
                        / đơn
                      </p>
                    </div>
                  </article>
                )}
              </div>
            </section>

            {/* Right: Revenue Share Donut */}
            <section className="flex flex-col justify-between rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-5 shadow-xs">
              <div>
                <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                  Tỷ lệ doanh thu
                </h2>

                <div className="relative mx-auto my-3 h-[200px] w-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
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
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip content={<StaffPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                      Tổng
                    </span>
                    <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
                      {formatNumber(totalRevenue)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-[var(--qros-line)] pt-3.5">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        style={{ backgroundColor: entry.color }}
                        className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                      />
                      <span className="truncate font-semibold text-[var(--qros-ink)]">
                        {entry.name}
                      </span>
                    </div>
                    <span className="shrink-0 font-extrabold text-[var(--qros-ink)]">
                      {entry.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* All Employees Leaderboard */}
          <section className="overflow-hidden rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-[var(--qros-line)] px-5 py-3.5">
              <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-forest)]">
                Toàn bộ nhân viên
              </h2>
              <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-0.5 text-xs font-bold text-[var(--qros-ink)]">
                {formatNumber(filteredEmployees.length)} người
              </span>
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/35 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                    <th className="w-16 px-5 py-3">Hạng</th>
                    <th className="px-4 py-3">Nhân viên</th>
                    <th className="px-4 py-3 text-right">Số đơn</th>
                    <th className="px-4 py-3 text-right">Doanh thu</th>
                    <th className="px-4 py-3 text-right">TB / Đơn</th>
                    <th className="w-64 px-5 py-3">So với người đứng đầu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--qros-line)]/75 text-xs">
                  {filteredEmployees.map((emp, idx) => {
                    const rank = idx + 1;
                    const avg =
                      emp.orders > 0 ? Math.round(Number(emp.revenue || 0) / emp.orders) : 0;
                    const pct = Math.min(100, Math.round((Number(emp.revenue || 0) / maxRev) * 100));
                    const rankBadgeClass =
                      rank === 1
                        ? 'bg-[var(--qros-orange)] text-white'
                        : 'bg-[var(--qros-forest)] text-white';

                    return (
                      <tr key={emp.fullName || rank} className="hover:bg-[var(--qros-cream)]/35">
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-['Anton'] text-xs ${rankBadgeClass}`}
                          >
                            {rank}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            {emp.avatarUrl ? (
                              <img
                                src={emp.avatarUrl}
                                alt={emp.fullName}
                                className="h-9 w-9 rounded-full object-cover"
                              />
                            ) : (
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-['Anton'] text-sm ${
                                  rank === 1
                                    ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                                    : 'bg-[var(--qros-forest)] text-white'
                                }`}
                              >
                                {getInitial(emp.fullName)}
                              </div>
                            )}
                            <div>
                              <p className="font-extrabold text-[var(--qros-ink)]">{emp.fullName}</p>
                              <p className="text-[11px] font-medium text-[var(--qros-muted)]">
                                {emp.role ? formatRole(emp.role) : 'Nhân viên'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-extrabold text-[var(--qros-ink)]">
                          {formatNumber(emp.orders || 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-black text-[var(--qros-ink)]">
                          {formatCurrency(emp.revenue || 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-semibold text-[var(--qros-muted)]">
                          {formatNumber(avg)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--qros-cream)]">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full rounded-full ${
                                  rank === 1 ? 'bg-[var(--qros-orange)]' : 'bg-[var(--qros-forest)]'
                                }`}
                              />
                            </div>
                            <span className="w-9 text-right font-extrabold text-[var(--qros-ink)]">
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="divide-y divide-[var(--qros-line)]/75 md:hidden">
              {filteredEmployees.map((emp, idx) => {
                const rank = idx + 1;
                const pct = Math.min(100, Math.round((Number(emp.revenue || 0) / maxRev) * 100));
                const rankBadgeClass =
                  rank === 1
                    ? 'bg-[var(--qros-orange)] text-white'
                    : 'bg-[var(--qros-forest)] text-white';

                return (
                  <div key={emp.fullName || rank} className="flex items-center gap-3 px-4 py-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-['Anton'] text-xs ${rankBadgeClass}`}
                    >
                      {rank}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="truncate text-xs font-extrabold text-[var(--qros-ink)]">
                        {emp.fullName}
                      </p>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${
                            rank === 1 ? 'bg-[var(--qros-orange)]' : 'bg-[var(--qros-forest)]'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs font-black text-[var(--qros-ink)]">
                        {formatNumber(emp.revenue || 0)}
                      </p>
                      <p className="text-[11px] font-medium text-[var(--qros-muted)]">
                        {formatNumber(emp.orders || 0)} đơn
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default StaffStats;
