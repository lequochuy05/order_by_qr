import React from 'react';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Flame,
  Loader2,
  StickyNote,
  Tag,
  Trash2,
} from 'lucide-react';
import { ORDER_ITEM_STATUSES } from '@entities/order';
import { useConfirm } from '@shared/hooks/useConfirmModal.js';
import {
  formatElapsedDuration,
  formatOrderCode,
  formatOrderSource,
  formatStatus,
  formatTime,
} from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { NoteSafetyBadges } from '@entities/ai';

const KitchenCard = ({
  item,
  status,
  onUpdateStatus,
  onCancelItem,
  onOpenRecipe,
  onToggleAvailability,
  isProcessing,
  isTogglingAvailability = false,
}) => {
  const { language, isEn } = useTranslation('kitchen');
  const priority = getPriority(item);
  const confirm = useConfirm();
  const isAvailable = item.isAvailable !== false;
  const hasCatalogLink = Boolean(item.menuItemId || item.comboId);
  const isOrderPaid = item.orderPaymentStatus === 'PAID';

  const isTakeaway = item.orderType === 'TAKEAWAY';
  const sourceLabel = formatOrderSource(
    {
      orderType: item.orderType,
      tableDisplayName: item.tableDisplayName,
      tableNumber: item.tableName,
    },
    { language },
  );

  const handleCancel = async () => {
    if (!onCancelItem || isProcessing) return;
    const confirmed = await confirm(
      isEn ? 'Cancel item' : 'Hủy món ăn',
      isEn
        ? `Are you sure you want to cancel "${item.itemName}" for ${sourceLabel}?\nInventory will be automatically restored.`
        : `Bạn có chắc chắn muốn hủy món "${item.itemName}" của ${sourceLabel}?\nKho nguyên liệu sẽ được tự động hoàn trả.`,
    );
    if (confirmed) {
      await onCancelItem(item.id, isEn ? 'Kitchen cancelled' : 'Bếp hủy món');
    }
  };

  return (
    <article
      className={`overflow-hidden rounded-[22px] border bg-[var(--qros-white)] shadow-[0_4px_14px_rgba(23,72,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(23,72,42,0.11)] ${priority.card}`}
    >
      <div className={`h-1.5 ${priority.bar}`} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {isTakeaway ? (
              <span className="rounded-full bg-[var(--qros-orange)] px-3 py-1 text-xs font-extrabold text-white shadow-xs">
                {sourceLabel}
              </span>
            ) : (
              <span className="rounded-full bg-[var(--qros-forest)] px-3 py-1 text-xs font-extrabold text-[var(--qros-lime)]">
                {sourceLabel}
              </span>
            )}
            <span className="font-mono text-xs font-bold text-[var(--qros-muted)]">
              {formatOrderCode(item.orderId, { withNoun: true, language })}
            </span>
            {item.batchNumber > 1 && (
              <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-cream)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-orange)]">
                {isEn ? `Batch ${item.batchNumber} (Add-on)` : `Đợt ${item.batchNumber} (Gọi thêm)`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <WaitBadge item={item} priority={priority} isEn={isEn} />
            {onCancelItem &&
              !isOrderPaid &&
              (status === ORDER_ITEM_STATUSES.PENDING ||
                status === ORDER_ITEM_STATUSES.COOKING) && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isProcessing}
                  className="rounded-full p-1.5 text-[var(--qros-muted)] transition hover:bg-[var(--qros-orange)]/10 hover:text-[var(--qros-orange)] disabled:cursor-not-allowed disabled:opacity-50"
                  title={isEn ? 'Cancel item' : 'Hủy món ăn'}
                >
                  <Trash2 size={14} />
                </button>
              )}
          </div>
        </div>

        <div className="mt-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <p className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[var(--qros-muted)]">
                  <Tag size={12} />
                  {item.category}
                </p>
                {!isAvailable && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--qros-orange)]">
                    <Ban size={10} />
                    {formatStatus('available', false, language).label}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-extrabold leading-snug text-[var(--qros-ink)]">
                {item.itemName}
              </h3>
            </div>
            <span className="min-w-12 shrink-0 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-cream)] px-3 py-1 text-center font-mono text-base font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              x{item.quantity}
            </span>
          </div>
        </div>

        {item.options?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.options.map((option) => (
              <span
                key={`${option.optionName}-${option.optionValueName}-${option.valueId || ''}`}
                className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/80 px-2.5 py-1 text-xs font-semibold text-[var(--qros-ink)]"
              >
                {option.optionName}: {option.optionValueName}
              </span>
            ))}
          </div>
        )}

        {item.hasNotes && (
          <div className="mt-3 rounded-[16px] border border-[var(--qros-orange)]/35 bg-[var(--qros-cream)] p-3 text-sm text-[var(--qros-ink)]">
            <div className="flex items-start gap-2">
              <StickyNote size={16} className="mt-0.5 shrink-0 text-[var(--qros-orange)]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
                  {isEn ? 'Kitchen notes' : 'Ghi chú bếp'}
                </p>
                <p className="font-semibold">{item.notes}</p>
                <NoteSafetyBadges
                  note={item.notes}
                  safety={item.noteSafety}
                  language={language}
                  compact
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between border-t border-[var(--qros-line)] pt-2.5 text-xs font-semibold text-[var(--qros-muted)]">
          <span>
            {isEn
              ? `Received at ${formatTime(item.createdAt)}`
              : `Nhận lúc ${formatTime(item.createdAt)}`}
          </span>
          {status === ORDER_ITEM_STATUSES.COOKING && (
            <span>
              {isEn ? 'Cooking' : 'Đang nấu'}{' '}
              {formatElapsedDuration(item.stageMinutes, { language, isMinutes: true })}
            </span>
          )}
          {status === ORDER_ITEM_STATUSES.FINISHED && (
            <span>
              {isEn
                ? `Done at ${formatTime(item.statusUpdatedAt)}`
                : `Xong lúc ${formatTime(item.statusUpdatedAt)}`}
            </span>
          )}
        </div>

        {hasCatalogLink && (onOpenRecipe || onToggleAvailability) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {onOpenRecipe && (
              <button
                type="button"
                onClick={() =>
                  onOpenRecipe({
                    menuItemId: item.menuItemId,
                    comboId: item.comboId,
                    isCombo: item.isCombo,
                    itemName: item.itemName,
                    category: item.category,
                    quantity: item.quantity,
                    isAvailable,
                  })
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]"
              >
                <BookOpen size={14} />
                {isEn ? 'Recipe' : 'Công thức'}
              </button>
            )}
            {onToggleAvailability && (
              <button
                type="button"
                onClick={() =>
                  onToggleAvailability({
                    menuItemId: item.menuItemId,
                    comboId: item.comboId,
                    itemName: item.itemName,
                    isAvailable,
                  })
                }
                disabled={isTogglingAvailability}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isAvailable
                    ? 'border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)] hover:bg-[var(--qros-orange)]/15'
                    : 'border-[var(--qros-forest)]/30 bg-[var(--qros-lime)]/30 text-[var(--qros-forest)] hover:bg-[var(--qros-lime)]/45 dark:text-[var(--qros-lime)]'
                }`}
              >
                {isTogglingAvailability ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isAvailable ? (
                  <Ban size={14} />
                ) : (
                  <CheckCircle2 size={14} />
                )}
                {isAvailable
                  ? isEn
                    ? 'Mark out of stock'
                    : 'Báo hết món'
                  : isEn
                    ? 'Re-enable'
                    : 'Mở bán lại'}
              </button>
            )}
          </div>
        )}

        <div className="mt-3">
          {status === ORDER_ITEM_STATUSES.PENDING && (
            <ActionButton
              onClick={() => onUpdateStatus(item.id, ORDER_ITEM_STATUSES.COOKING)}
              disabled={isProcessing}
              loading={isProcessing}
              icon={Flame}
              label={isEn ? 'Start cooking' : 'Bắt đầu nấu'}
              loadingLabel={isEn ? 'Moving...' : 'Đang chuyển món...'}
              className="bg-[var(--qros-orange)] text-white shadow-[0_6px_16px_rgba(196,71,26,0.28)] hover:brightness-110"
            />
          )}
          {status === ORDER_ITEM_STATUSES.COOKING && (
            <ActionButton
              onClick={() => onUpdateStatus(item.id, ORDER_ITEM_STATUSES.FINISHED)}
              disabled={isProcessing}
              loading={isProcessing}
              icon={Check}
              label={isEn ? 'Complete item' : 'Hoàn thành món'}
              loadingLabel={isEn ? 'Completing...' : 'Đang hoàn thành...'}
              className="bg-[var(--qros-forest)] text-white shadow-[0_6px_16px_rgba(23,72,42,0.25)] hover:brightness-110"
            />
          )}
          {status === ORDER_ITEM_STATUSES.FINISHED && (
            <div className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--qros-forest)]/20 bg-[var(--qros-lime)]/30 py-2 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              <CheckCircle2 size={14} />
              {isEn ? 'Completed — waiting for service' : 'Đã hoàn thành — chờ phục vụ'}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

const WaitBadge = ({ item, priority, isEn }) => {
  if (item.status === ORDER_ITEM_STATUSES.FINISHED) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-forest)]/20 bg-[var(--qros-lime)]/35 px-2.5 py-1 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
        <Check size={13} />
        {isEn ? 'Done' : 'Đã xong'}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${priority.badge}`}
    >
      {item.isOverdue ? <AlertTriangle size={13} /> : <Clock3 size={13} />}
      {formatElapsedDuration(item.waitMinutes, {
        language: isEn ? 'en' : 'vi',
        compact: true,
        isMinutes: true,
      })}
    </span>
  );
};

const ActionButton = ({ onClick, disabled, loading, icon, label, loadingLabel, className }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-extrabold transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
  >
    {loading ? (
      <Loader2 size={17} className="animate-spin" />
    ) : (
      React.createElement(icon, { size: 17 })
    )}
    {loading ? loadingLabel : label}
  </button>
);

const getPriority = (item) => {
  if (item.status === ORDER_ITEM_STATUSES.FINISHED) {
    return {
      card: 'border-[var(--qros-forest)]/25',
      bar: 'bg-[var(--qros-lime)]',
      badge: '',
    };
  }

  if (item.hasAllergenAlert) {
    return {
      card: 'border-[var(--qros-orange)] ring-2 ring-[var(--qros-orange)]/25',
      bar: 'bg-[var(--qros-orange)]',
      badge:
        'border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
    };
  }

  if (item.waitMinutes >= 20) {
    return {
      card: 'border-[var(--qros-orange)]/65 ring-1 ring-[var(--qros-orange)]/15',
      bar: 'bg-[var(--qros-orange)]',
      badge: 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
    };
  }

  if (item.waitMinutes >= 12) {
    return {
      card: 'border-amber-400/70',
      bar: 'bg-amber-500',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    };
  }

  return {
    card: 'border-[var(--qros-line)]',
    bar: 'bg-[var(--qros-forest)]/30',
    badge: 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]',
  };
};

export default KitchenCard;
