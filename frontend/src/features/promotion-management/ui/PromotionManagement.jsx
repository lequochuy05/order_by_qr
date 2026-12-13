import React, { useMemo, useState } from 'react';
import { BadgePercent, Loader2, Plus } from 'lucide-react';
import { useAuth } from '@entities/session';
import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useCrudModal } from '@shared/hooks/useCrudModal.js';
import { formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { promotionProposalToDraft } from '@entities/ai';
import { getErrorDetails } from '@shared/lib/errorMessages.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import {
  DAYS_OF_WEEK_ORDER,
  PROMOTION_STATUSES,
  isEveryDayPromotion,
  parseTimeToMinutes,
  resolvePromotionStatus,
  sortDaysOfWeek,
  toApiLocalTime,
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  usePromotionPageQuery,
  useUpdatePromotionMutation,
} from '@entities/promotion';
import AiPromotionSuggestionsPanel from './AiPromotionSuggestionsPanel.jsx';
import PromotionModal from './PromotionModal.jsx';
import PromotionProgramCard from './PromotionProgramCard.jsx';
import PromotionWeeklyTimetable from './PromotionWeeklyTimetable.jsx';

const TIMETABLE_START_HOUR = 6;
const TIMETABLE_END_HOUR = 24;
const TOTAL_WEEK_SLOTS = DAYS_OF_WEEK_ORDER.length * (TIMETABLE_END_HOUR - TIMETABLE_START_HOUR);

const computeWeeklyCoveragePercent = (promotions = []) => {
  const coveredSlots = new Set();
  for (const promo of promotions) {
    if (!promo?.active) continue;
    const startMin = parseTimeToMinutes(promo.startTime);
    const endMin = parseTimeToMinutes(promo.endTime);
    if (startMin === null || endMin === null || endMin <= startMin) continue;

    const days = isEveryDayPromotion(promo.daysOfWeek)
      ? DAYS_OF_WEEK_ORDER
      : sortDaysOfWeek(promo.daysOfWeek);

    for (let hour = TIMETABLE_START_HOUR; hour < TIMETABLE_END_HOUR; hour += 1) {
      const hourStart = hour * 60;
      const hourEnd = (hour + 1) * 60;
      if (startMin < hourEnd && endMin > hourStart) {
        for (const day of days) {
          coveredSlots.add(`${day}-${hour}`);
        }
      }
    }
  }
  return Math.round((coveredSlots.size / TOTAL_WEEK_SLOTS) * 100);
};

const PromotionManagement = () => {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const { copy, isEn } = useTranslation('promotions');
  const { confirm } = useConfirmModal();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [togglingId, setTogglingId] = useState(null);

  const crud = useCrudModal();

  const { data: promotionData, isFetching: loading } = usePromotionPageQuery({
    page: 0,
    size: 100,
  });

  const promotions = useMemo(() => promotionData?.content || [], [promotionData]);

  const { mutateAsync: createPromotion } = useCreatePromotionMutation();
  const { mutateAsync: updatePromotion } = useUpdatePromotionMutation();
  const { mutateAsync: deletePromotion } = useDeletePromotionMutation();

  const statusCounts = useMemo(() => {
    let running = 0;
    let scheduled = 0;
    let inactive = 0;
    for (const promo of promotions) {
      const st = resolvePromotionStatus(promo);
      if (st === PROMOTION_STATUSES.RUNNING) running += 1;
      else if (st === PROMOTION_STATUSES.SCHEDULED) scheduled += 1;
      else inactive += 1;
    }
    return {
      ALL: promotions.length,
      [PROMOTION_STATUSES.RUNNING]: running,
      [PROMOTION_STATUSES.SCHEDULED]: scheduled,
      [PROMOTION_STATUSES.INACTIVE]: inactive,
    };
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    if (statusFilter === 'ALL') return promotions;
    return promotions.filter((promo) => resolvePromotionStatus(promo) === statusFilter);
  }, [promotions, statusFilter]);

  const coveragePercent = useMemo(() => computeWeeklyCoveragePercent(promotions), [promotions]);

  const filterChips = useMemo(
    () => [
      { id: 'ALL', label: copy.allStatuses || 'Tất cả trạng thái', count: statusCounts.ALL },
      {
        id: PROMOTION_STATUSES.RUNNING,
        label: copy.statusRunning || 'Đang diễn ra',
        count: statusCounts[PROMOTION_STATUSES.RUNNING],
      },
      {
        id: PROMOTION_STATUSES.SCHEDULED,
        label: copy.statusScheduled || 'Chờ khung giờ',
        count: statusCounts[PROMOTION_STATUSES.SCHEDULED],
      },
      {
        id: PROMOTION_STATUSES.INACTIVE,
        label: isEn ? 'Paused' : 'Tạm ngưng',
        count: statusCounts[PROMOTION_STATUSES.INACTIVE],
      },
    ],
    [copy, isEn, statusCounts],
  );

  const handleSubmit = async (payload) => {
    if (crud.isSubmitting) return;
    crud.setSubmitting(true);

    try {
      if (crud.editingItem?.id) {
        await updatePromotion({ id: crud.editingItem.id, data: payload });
        showSuccessToast(copy.updateSuccess);
      } else {
        await createPromotion(payload);
        showSuccessToast(copy.createSuccess);
      }
      crud.close();
    } catch (err) {
      const errorMsg = err?.message || '';
      if (
        err?.code === 'PROMOTION_NAME_EXISTS' ||
        errorMsg.includes('Promotion name already exists')
      ) {
        crud.setFormErrors({ name: copy.errNameExists });
      } else {
        const details = getErrorDetails(err);
        if (Object.keys(details).length > 0) {
          crud.setFormErrors(details);
        }
        showErrorToast(err);
      }
    } finally {
      crud.setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (crud.deletingId) return;
    const confirmed = await confirm(copy.deleteTitle, copy.deleteConfirm);
    if (!confirmed) return;

    crud.setDeletingId(id);
    try {
      await deletePromotion(id);
      showSuccessToast(copy.deleteSuccess);
    } catch (err) {
      showErrorToast(err);
    } finally {
      crud.setDeletingId(null);
    }
  };

  const handleToggleActive = async (promotion) => {
    if (togglingId || !canManage) return;
    setTogglingId(promotion.id);
    try {
      const normalizedDays = sortDaysOfWeek(promotion.daysOfWeek);
      await updatePromotion({
        id: promotion.id,
        data: {
          name: promotion.name,
          discountPercent: Number(promotion.discountPercent),
          startTime: toApiLocalTime(promotion.startTime),
          endTime: toApiLocalTime(promotion.endTime),
          daysOfWeek: normalizedDays.length === DAYS_OF_WEEK_ORDER.length ? [] : normalizedDays,
          active: !promotion.active,
        },
      });
      showSuccessToast(copy.updateSuccess);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDuplicate = (promotion) => {
    crud.openCreate({
      name: `${promotion.name} (${isEn ? 'Copy' : 'Bản sao'})`,
      discountPercent: promotion.discountPercent,
      startTime: promotion.startTime,
      endTime: promotion.endTime,
      daysOfWeek: promotion.daysOfWeek,
      active: false,
      _draftKey: `dup-${promotion.id}-${Date.now()}`,
    });
  };

  const handleCreateAtSlot = (dayCode, startTime, endTime) => {
    crud.openCreate({
      name: '',
      discountPercent: '10',
      startTime,
      endTime,
      daysOfWeek: [dayCode],
      active: true,
      _draftKey: `slot-${dayCode}-${startTime}-${Date.now()}`,
    });
  };

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Page Header Tray */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">{copy.subtitle || 'Ưu đãi theo khung giờ vàng'}</p>
          <h1>{copy.title || 'Quản lý khuyến mãi'}</h1>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => crud.openCreate()}
            className="qros-admin-btn-pri w-full justify-center sm:w-auto"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>{copy.addButton || 'Thêm khuyến mãi'}</span>
          </button>
        )}
      </section>

      {/* Weekly Coverage Progress Strip */}
      <section className="flex flex-col gap-2.5 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-3.5 shadow-xs sm:flex-row sm:items-center sm:gap-4">
        <div className="flex items-baseline gap-2.5 shrink-0">
          <span className="font-['Anton'] text-2xl leading-none text-[var(--qros-forest)]">
            {coveragePercent}%
          </span>
          <span className="text-xs font-semibold text-[var(--qros-muted)] sm:text-sm">
            {isEn
              ? 'of weekly time slots currently have promotions'
              : 'khung giờ trong tuần đang có khuyến mãi'}
          </span>
        </div>
        <div className="h-2.5 w-full flex-1 overflow-hidden rounded-full bg-[var(--qros-cream)]">
          <div
            className="h-full rounded-full bg-[var(--qros-forest)] transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, coveragePercent))}%` }}
          />
        </div>
      </section>

      {/* Unified AI Suggestions Panel */}
      {canManage && (
        <AiPromotionSuggestionsPanel
          onUseDraft={(proposal, index) => {
            crud.openCreate(promotionProposalToDraft(proposal, index));
          }}
        />
      )}

      {/* Status Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterChips.map((chip) => {
          const isActive = statusFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                isActive
                  ? 'border-[var(--qros-orange)] bg-[var(--qros-orange)] text-white shadow-xs'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/45'
              }`}
            >
              <span>{chip.label}</span>
              <span>·</span>
              <span>{formatNumber(chip.count)}</span>
            </button>
          );
        })}
      </div>

      {/* Weekly Timetable */}
      <PromotionWeeklyTimetable
        promotions={filteredPromotions}
        canManage={canManage}
        onEditPromotion={(promo) => crud.openEdit(promo)}
        onCreateAtSlot={handleCreateAtSlot}
      />

      {/* Promotion Programs Grid */}
      <section className="space-y-3 pt-1">
        <h2 className="font-['Anton'] text-xl uppercase tracking-wide text-[var(--qros-ink)]">
          {isEn ? 'Promotion Programs' : 'Chương trình khuyến mãi'}
        </h2>

        {loading && promotions.length === 0 ? (
          <div className="qros-admin-tray flex h-48 items-center justify-center">
            <Loader2 className="animate-spin text-[var(--qros-orange)]" size={36} />
          </div>
        ) : filteredPromotions.length > 0 ? (
          <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredPromotions.map((promotion) => (
              <PromotionProgramCard
                key={promotion.id}
                promotion={promotion}
                canManage={canManage}
                isToggling={togglingId === promotion.id}
                isDeleting={crud.deletingId === promotion.id}
                onEdit={(item) => crud.openEdit(item)}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        ) : (
          <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-14 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)]">
              <BadgePercent size={28} />
            </div>
            <p className="text-base font-extrabold text-[var(--qros-ink)]">{copy.emptyState}</p>
          </div>
        )}
      </section>

      <PromotionModal
        key={crud.isOpen ? crud.editingItem?.id || crud.editingItem?._draftKey || 'new' : 'closed'}
        isOpen={crud.isOpen}
        onClose={crud.close}
        initialData={crud.editingItem}
        onSubmit={handleSubmit}
        isSubmitting={crud.isSubmitting}
        serverErrors={crud.formErrors}
        onClearServerError={crud.clearFormError}
      />
    </div>
  );
};

export default PromotionManagement;
