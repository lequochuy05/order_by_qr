import React, { useMemo, useState } from 'react';
import {
  DAYS_OF_WEEK_ORDER,
  PROMOTION_STATUSES,
  getCurrentDayOfWeek,
  isEveryDayPromotion,
  parseTimeToMinutes,
  resolvePromotionStatus,
  sortDaysOfWeek,
} from '@entities/promotion';
import { formatPercent, formatTimeRange, getBusinessTimeParts } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const START_HOUR = 6;
const END_HOUR = 24;
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;
const ROW_HEIGHT = 32; // px per hour => 18 * 32 = 576px
const TIMELINE_HEIGHT = (END_HOUR - START_HOUR) * ROW_HEIGHT;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

const DAY_LABELS_VI = {
  MONDAY: 'T2',
  TUESDAY: 'T3',
  WEDNESDAY: 'T4',
  THURSDAY: 'T5',
  FRIDAY: 'T6',
  SATURDAY: 'T7',
  SUNDAY: 'CN',
};

const DAY_LABELS_EN = {
  MONDAY: 'Mon',
  TUESDAY: 'Tue',
  WEDNESDAY: 'Wed',
  THURSDAY: 'Thu',
  FRIDAY: 'Fri',
  SATURDAY: 'Sat',
  SUNDAY: 'Sun',
};

const TRAFFIC_BANDS = [
  { startHour: 11, endHour: 13, type: 'peak' },
  { startHour: 14, endHour: 17, type: 'quiet' },
  { startHour: 18, endHour: 21, type: 'peak' },
];

const formatHourLabel = (hour) => `${String(hour).padStart(2, '0')}:00`;

const computeDayBlocks = (promotions, dayCode) => {
  const dayPromos = promotions
    .filter((promo) => {
      if (isEveryDayPromotion(promo.daysOfWeek)) return true;
      return sortDaysOfWeek(promo.daysOfWeek).includes(dayCode);
    })
    .map((promo) => {
      const startMin = parseTimeToMinutes(promo.startTime);
      const endMin = parseTimeToMinutes(promo.endTime);
      if (startMin === null || endMin === null || endMin <= startMin) return null;
      const clampedStart = Math.max(startMin, START_HOUR * 60);
      const clampedEnd = Math.min(endMin, END_HOUR * 60);
      if (clampedEnd <= clampedStart) return null;
      return {
        promo,
        startMin: clampedStart,
        endMin: clampedEnd,
        status: resolvePromotionStatus(promo),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

  // Assign lanes for overlapping promotions
  const lanes = [];
  const placed = dayPromos.map((item) => {
    let laneIndex = lanes.findIndex((lastEnd) => lastEnd <= item.startMin);
    if (laneIndex === -1) {
      laneIndex = lanes.length;
      lanes.push(item.endMin);
    } else {
      lanes[laneIndex] = item.endMin;
    }
    return { ...item, laneIndex };
  });

  const totalLanes = Math.max(1, lanes.length);
  return placed.map((item) => ({
    ...item,
    totalLanes,
  }));
};

const PromotionWeeklyTimetable = ({
  promotions = [],
  canManage = false,
  onEditPromotion,
  onCreateAtSlot,
}) => {
  const { isEn } = useTranslation('promotions');
  const dayLabels = isEn ? DAY_LABELS_EN : DAY_LABELS_VI;
  const todayCode = useMemo(() => getCurrentDayOfWeek(), []);
  const [selectedMobileDay, setSelectedMobileDay] = useState(todayCode);
  const [showTraffic, setShowTraffic] = useState(false);

  const nowMinutes = useMemo(() => {
    const parts = getBusinessTimeParts(new Date());
    if (!parts) return null;
    return parts.hour * 60 + parts.minute;
  }, []);

  const showNowLine =
    nowMinutes !== null && nowMinutes >= START_HOUR * 60 && nowMinutes <= END_HOUR * 60;
  const nowTopPx = showNowLine ? ((nowMinutes - START_HOUR * 60) / 60) * ROW_HEIGHT : 0;

  const blocksByDay = useMemo(() => {
    const map = {};
    for (const dayCode of DAYS_OF_WEEK_ORDER) {
      map[dayCode] = computeDayBlocks(promotions, dayCode);
    }
    return map;
  }, [promotions]);

  const handleEmptyHourClick = (dayCode, hour) => {
    if (!canManage || !onCreateAtSlot) return;
    const endHour = Math.min(23, hour + 2);
    onCreateAtSlot(dayCode, formatHourLabel(hour), formatHourLabel(endHour));
  };

  const renderBlock = (block) => {
    const { promo, startMin, endMin, status, laneIndex, totalLanes } = block;
    const isPaused = status === PROMOTION_STATUSES.INACTIVE;
    const top = ((startMin - START_HOUR * 60) / TOTAL_MINUTES) * TIMELINE_HEIGHT;
    const height = Math.max(36, ((endMin - startMin) / TOTAL_MINUTES) * TIMELINE_HEIGHT);
    const widthPct = 100 / totalLanes;
    const leftPct = laneIndex * widthPct;

    return (
      <button
        key={`${promo.id}-${laneIndex}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEditPromotion?.(promo);
        }}
        title={`${promo.name} (-${formatPercent(promo.discountPercent)}) · ${formatTimeRange(promo.startTime, promo.endTime)}`}
        style={{
          top: `${top + 2}px`,
          height: `${height - 4}px`,
          left: `calc(${leftPct}% + 3px)`,
          width: `calc(${widthPct}% - 6px)`,
          ...(isPaused
            ? {
                backgroundImage:
                  'repeating-linear-gradient(135deg, var(--qros-cream), var(--qros-cream) 8px, rgba(23, 72, 42, 0.05) 8px, rgba(23, 72, 42, 0.05) 16px)',
              }
            : {}),
        }}
        className={`absolute z-10 flex flex-col overflow-hidden rounded-[12px] p-2 text-left transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--qros-orange)] ${
          isPaused
            ? 'border border-dashed border-[var(--qros-line)] text-[var(--qros-muted)]'
            : 'bg-[var(--qros-forest)] text-white shadow-xs'
        }`}
      >
        <span
          className={`text-sm font-black leading-tight ${
            isPaused ? 'text-[var(--qros-muted)]' : 'text-[var(--qros-lime)]'
          }`}
        >
          -{formatPercent(promo.discountPercent)}
        </span>
        <span
          className={`mt-0.5 truncate text-[11px] font-extrabold leading-tight ${
            isPaused ? 'text-[var(--qros-ink)]/75' : 'text-white'
          }`}
        >
          {promo.name}
        </span>
        {height >= 54 && (
          <span
            className={`mt-0.5 truncate font-mono text-[10px] font-semibold ${
              isPaused ? 'text-[var(--qros-muted)]' : 'text-white/80'
            }`}
          >
            {formatTimeRange(promo.startTime, promo.endTime)}
          </span>
        )}
      </button>
    );
  };

  return (
    <section
      aria-label={isEn ? 'Weekly Promotion Timetable' : 'Thời khóa biểu tuần'}
      className="rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs sm:p-5"
    >
      {/* Header */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-['Anton'] text-lg uppercase tracking-wide text-[var(--qros-ink)] sm:text-xl">
            {isEn ? 'Weekly Schedule' : 'Thời khóa biểu tuần'}
          </h2>
          <p className="text-xs font-semibold italic text-[var(--qros-orange)]">
            {isEn
              ? 'Which time slots have active deals, and which ones are open'
              : 'Khung giờ nào đang có ưu đãi, khung nào còn trống'}
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 self-start text-xs font-bold text-[var(--qros-ink)] select-none sm:self-auto">
          <input
            type="checkbox"
            checked={showTraffic}
            onChange={(e) => setShowTraffic(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--qros-line)] accent-[var(--qros-forest)]"
          />
          <span>{isEn ? 'Show guest traffic' : 'Hiện lưu lượng khách'}</span>
        </label>
      </div>

      {/* Desktop 7-Day Timetable */}
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <div className="min-w-[680px]">
            {/* Day Column Headers */}
            <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] items-end pb-2">
              <div />
              {DAYS_OF_WEEK_ORDER.map((dayCode) => {
                const isToday = dayCode === todayCode;
                return (
                  <div
                    key={dayCode}
                    className={`flex flex-col items-center justify-end pb-1.5 text-center ${
                      isToday ? 'border-b-2 border-[var(--qros-orange)]' : ''
                    }`}
                  >
                    {isToday && (
                      <span className="text-[10px] font-black uppercase tracking-wider text-[var(--qros-forest)]">
                        {isEn ? 'Today' : 'Hôm nay'}
                      </span>
                    )}
                    <span
                      className={`text-xs font-extrabold ${
                        isToday ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-ink)]'
                      }`}
                    >
                      {dayLabels[dayCode]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Grid Body */}
            <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))]">
              {/* Time Axis */}
              <div className="relative" style={{ height: `${TIMELINE_HEIGHT}px` }}>
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className="pr-2 text-right font-mono text-[10px] font-semibold leading-none text-[var(--qros-muted)]"
                  >
                    {formatHourLabel(hour)}
                  </div>
                ))}
              </div>

              {/* 7 Day Columns */}
              {DAYS_OF_WEEK_ORDER.map((dayCode) => {
                const isToday = dayCode === todayCode;
                const blocks = blocksByDay[dayCode] || [];

                return (
                  <div
                    key={dayCode}
                    style={{ height: `${TIMELINE_HEIGHT}px` }}
                    className="relative border-l border-t border-b border-[var(--qros-line)]/70 last:border-r"
                  >
                    {/* Traffic Overlay */}
                    {showTraffic &&
                      TRAFFIC_BANDS.map((band) => {
                        const top =
                          ((band.startHour - START_HOUR) * 60 * TIMELINE_HEIGHT) / TOTAL_MINUTES;
                        const height =
                          ((band.endHour - band.startHour) * 60 * TIMELINE_HEIGHT) / TOTAL_MINUTES;
                        return (
                          <div
                            key={`${band.startHour}-${band.endHour}`}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className={`pointer-events-none absolute inset-x-0 ${
                              band.type === 'peak'
                                ? 'bg-[var(--qros-orange)]/10'
                                : 'bg-[var(--qros-lime)]/15'
                            }`}
                          />
                        );
                      })}

                    {/* Hour Rows */}
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: `${ROW_HEIGHT}px` }}
                        onClick={() => handleEmptyHourClick(dayCode, hour)}
                        className={`border-b border-[var(--qros-line)]/45 last:border-b-0 ${
                          canManage ? 'cursor-pointer hover:bg-[var(--qros-cream)]/60' : ''
                        }`}
                      />
                    ))}

                    {/* Promotion Blocks */}
                    {blocks.map(renderBlock)}

                    {/* Current Time Line */}
                    {isToday && showNowLine && (
                      <div
                        style={{ top: `${nowTopPx}px` }}
                        className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                      >
                        <span className="-ml-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--qros-orange)]" />
                        <div className="h-[2px] flex-1 bg-[var(--qros-orange)]" />
                        <span className="mr-1 rounded-full bg-[var(--qros-orange)] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs">
                          {isEn ? 'Now' : 'Bây giờ'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Single-Day Timetable */}
      <div className="space-y-3 md:hidden">
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS_OF_WEEK_ORDER.map((dayCode) => {
            const isSelected = selectedMobileDay === dayCode;
            const hasActivePromo = (blocksByDay[dayCode] || []).some(
              (b) => b.status !== PROMOTION_STATUSES.INACTIVE,
            );
            return (
              <button
                key={dayCode}
                type="button"
                onClick={() => setSelectedMobileDay(dayCode)}
                className={`relative flex h-10 items-center justify-center rounded-[12px] border text-xs font-extrabold transition ${
                  isSelected
                    ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                    : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)]'
                }`}
              >
                <span>{dayLabels[dayCode]}</span>
                {hasActivePromo && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--qros-orange)]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-[44px_minmax(0,1fr)]">
          <div className="relative" style={{ height: `${TIMELINE_HEIGHT}px` }}>
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: `${ROW_HEIGHT}px` }}
                className="pr-1.5 text-right font-mono text-[10px] font-semibold leading-none text-[var(--qros-muted)]"
              >
                {formatHourLabel(hour)}
              </div>
            ))}
          </div>

          <div
            style={{ height: `${TIMELINE_HEIGHT}px` }}
            className="relative rounded-r-[12px] border border-[var(--qros-line)]/70"
          >
            {showTraffic &&
              TRAFFIC_BANDS.map((band) => {
                const top = ((band.startHour - START_HOUR) * 60 * TIMELINE_HEIGHT) / TOTAL_MINUTES;
                const height =
                  ((band.endHour - band.startHour) * 60 * TIMELINE_HEIGHT) / TOTAL_MINUTES;
                return (
                  <div
                    key={`${band.startHour}-${band.endHour}`}
                    style={{ top: `${top}px`, height: `${height}px` }}
                    className={`pointer-events-none absolute inset-x-0 ${
                      band.type === 'peak'
                        ? 'bg-[var(--qros-orange)]/10'
                        : 'bg-[var(--qros-lime)]/15'
                    }`}
                  />
                );
              })}

            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: `${ROW_HEIGHT}px` }}
                onClick={() => handleEmptyHourClick(selectedMobileDay, hour)}
                className="border-b border-[var(--qros-line)]/45 last:border-b-0"
              />
            ))}

            {(blocksByDay[selectedMobileDay] || []).map(renderBlock)}

            {selectedMobileDay === todayCode && showNowLine && (
              <div
                style={{ top: `${nowTopPx}px` }}
                className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
              >
                <span className="-ml-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--qros-orange)]" />
                <div className="h-[2px] flex-1 bg-[var(--qros-orange)]" />
                <span className="mr-1 rounded-full bg-[var(--qros-orange)] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs">
                  {isEn ? 'Now' : 'Bây giờ'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {showTraffic && (
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[var(--qros-line)]/70 pt-3 text-[11px] font-semibold text-[var(--qros-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-[var(--qros-orange)]/25" />
            {isEn ? 'Peak hours (11:00–13:00, 18:00–21:00)' : 'Giờ cao điểm (11:00–13:00, 18:00–21:00)'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-[var(--qros-lime)]/35" />
            {isEn ? 'Off-peak window (14:00–17:00)' : 'Khung giờ ít khách (14:00–17:00)'}
          </span>
        </div>
      )}
    </section>
  );
};

export default PromotionWeeklyTimetable;
