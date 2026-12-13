import React, { useEffect, useRef, useState } from 'react';
import { Copy, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import {
  DAYS_OF_WEEK_ORDER,
  PROMOTION_STATUSES,
  isEveryDayPromotion,
  resolvePromotionStatus,
  sortDaysOfWeek,
} from '@entities/promotion';
import { formatPercent, formatTimeRange } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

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

const PromotionProgramCard = ({
  promotion,
  canManage = false,
  isToggling = false,
  isDeleting = false,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
}) => {
  const { copy, isEn } = useTranslation('promotions');
  const dayLabels = isEn ? DAY_LABELS_EN : DAY_LABELS_VI;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const statusKey = resolvePromotionStatus(promotion);
  const isPaused = statusKey === PROMOTION_STATUSES.INACTIVE;
  const isActive = Boolean(promotion.active);
  const sortedDays = sortDaysOfWeek(promotion.daysOfWeek);
  const everyDay = isEveryDayPromotion(sortedDays);

  const statusBadge =
    statusKey === PROMOTION_STATUSES.RUNNING
      ? {
          label: copy.statusRunning || 'Đang diễn ra',
          cls: 'bg-[var(--qros-lime)] text-[var(--qros-forest)]',
        }
      : statusKey === PROMOTION_STATUSES.SCHEDULED
        ? {
            label: copy.statusScheduled || 'Chờ khung giờ',
            cls: 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
          }
        : {
            label: isEn ? 'Paused' : 'Tạm ngưng',
            cls: 'bg-[var(--qros-cream)] text-[var(--qros-muted)] border border-[var(--qros-line)]',
          };

  return (
    <article
      className={`relative flex flex-col justify-between rounded-[22px] border bg-[var(--qros-white)] p-4 shadow-xs transition hover:shadow-md sm:p-5 ${
        statusKey === PROMOTION_STATUSES.RUNNING
          ? 'border-[var(--qros-forest)]/30'
          : 'border-[var(--qros-line)]'
      }`}
    >
      {/* Top Row: Name + Status + Kebab */}
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`min-w-0 flex-1 font-['Anton'] text-xl uppercase leading-snug tracking-wide ${
            isPaused ? 'text-[var(--qros-muted)]' : 'text-[var(--qros-ink)]'
          }`}
          title={promotion.name}
        >
          {promotion.name}
        </h3>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${statusBadge.cls}`}
          >
            {statusBadge.label}
          </span>

          {canManage && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={isEn ? 'Promotion actions' : 'Thao tác khuyến mãi'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
              >
                <MoreVertical size={16} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-9 z-30 w-44 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(promotion);
                    }}
                    className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
                  >
                    <Pencil size={14} />
                    <span>{isEn ? 'Edit' : 'Chỉnh sửa'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDuplicate?.(promotion);
                    }}
                    className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
                  >
                    <Copy size={14} />
                    <span>{isEn ? 'Duplicate' : 'Nhân bản'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete?.(promotion.id);
                    }}
                    className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/10 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    <span>{isEn ? 'Delete' : 'Xóa'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Middle Row: Discount Badge + Time Range */}
      <div className="mt-3.5 flex items-center gap-3.5">
        <div
          className={`flex shrink-0 items-center justify-center rounded-[14px] px-4 py-2 font-['Anton'] text-2xl leading-none tracking-wide ${
            isPaused
              ? 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
              : 'bg-[var(--qros-orange)]/12 text-[var(--qros-orange)]'
          }`}
        >
          -{formatPercent(promotion.discountPercent)}
        </div>

        <div className="min-w-0">
          <p className="font-mono text-base font-black text-[var(--qros-ink)]">
            {formatTimeRange(promotion.startTime, promotion.endTime)}
          </p>
          <p className="text-xs font-medium text-[var(--qros-muted)]">
            {copy.timeSlot || 'Khung giờ áp dụng'}
          </p>
        </div>
      </div>

      {/* Days Row */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {DAYS_OF_WEEK_ORDER.map((dayCode) => {
          const isDaySelected = everyDay || sortedDays.includes(dayCode);
          return (
            <span
              key={dayCode}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-extrabold transition ${
                isDaySelected
                  ? isPaused
                    ? 'bg-[var(--qros-line)] text-[var(--qros-ink)]'
                    : 'bg-[var(--qros-forest)] text-white'
                  : 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
              }`}
            >
              {dayLabels[dayCode]}
            </span>
          );
        })}
      </div>

      {/* Footer: Toggle Switch + Edit */}
      {canManage && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--qros-line)]/80 pt-3.5">
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            disabled={isToggling}
            onClick={() => onToggleActive?.(promotion)}
            className="inline-flex items-center gap-2.5 text-left disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                isActive ? 'bg-[var(--qros-forest)]' : 'bg-[var(--qros-line)]'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full shadow-xs transition-transform ${
                  isActive
                    ? 'translate-x-5 bg-[var(--qros-lime)]'
                    : 'translate-x-0 bg-[var(--qros-white)]'
                }`}
              />
            </span>
            <span
              className={`text-xs font-extrabold ${
                isActive ? 'text-[var(--qros-forest)]' : 'text-[var(--qros-orange)]'
              }`}
            >
              {isActive
                ? isEn
                  ? 'Active'
                  : 'Đang bật'
                : isEn
                  ? 'Paused'
                  : 'Tạm ngưng'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEdit?.(promotion)}
            className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)] hover:bg-[var(--qros-cream)]"
          >
            {copy.editLabel || 'Sửa'}
          </button>
        </div>
      )}
    </article>
  );
};

export default PromotionProgramCard;
