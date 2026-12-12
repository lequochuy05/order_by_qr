import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  Check,
  CheckCircle2,
  ChefHat,
  Clock3,
  Flame,
  Loader2,
  StickyNote,
  Tag,
  Trash2,
} from 'lucide-react';
import { ORDER_ITEM_STATUSES } from '@entities/order';
import { useConfirm } from '@shared/hooks/useConfirmModal.js';
import { formatElapsedDuration, formatOrderSource, formatStatus, formatTime } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { NoteSafetyBadges } from '@entities/ai';
import { aggregateBatchCookingItems } from '../lib/kitchenItems.js';
import { getAvailabilityTargetKey } from '../model/useKitchenOrders.js';

const BatchCookingView = ({
  items,
  onBatchUpdateStatus,
  onUpdateStatus,
  onCancelItem,
  onOpenRecipe,
  onToggleAvailability,
  processingItems,
  togglingAvailabilityKeys = new Set(),
}) => {
  const { language, isEn } = useTranslation('kitchen');
  const groups = useMemo(() => aggregateBatchCookingItems(items), [items]);
  const confirm = useConfirm();

  const handleCancelItem = async (item) => {
    if (!onCancelItem || processingItems.has(item.id)) return;
    const destinationLabel = formatOrderSource(
      {
        orderType: item.orderType,
        tableDisplayName: item.tableDisplayName,
        tableNumber: item.tableName,
      },
      { language },
    );
    const confirmed = await confirm(
      isEn ? 'Cancel item' : 'Hủy món ăn',
      isEn
        ? `Are you sure you want to cancel "${item.itemName}" for ${destinationLabel}?\nInventory will be automatically restored.`
        : `Bạn có chắc chắn muốn hủy món "${item.itemName}" của ${destinationLabel}?\nKho nguyên liệu sẽ được tự động hoàn trả.`,
    );
    if (confirmed) {
      await onCancelItem(item.id, isEn ? 'Kitchen cancelled' : 'Bếp hủy món');
    }
  };

  if (groups.length === 0) {
    return (
      <div className="qros-admin-tray mt-4 flex min-h-[380px] flex-col items-center justify-center border-dashed p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm">
          <ChefHat size={32} />
        </div>
        <h3 className="[font-family:var(--qros-font-head)] text-2xl uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {isEn ? 'No dishes to batch cook right now' : 'Không có món cần nấu lúc này'}
        </h3>
        <p className="mt-1 text-sm font-medium text-[var(--qros-muted)]">
          {isEn
            ? 'Pending and cooking dishes appear here grouped by menu item.'
            : 'Tất cả các món đang chờ hoặc đang nấu sẽ xuất hiện tại đây để gom nấu hàng loạt.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-5">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => {
          const pendingIds = group.pendingItems.map((i) => i.id);
          const cookingIds = group.cookingItems.map((i) => i.id);
          const hasPendingProcessing = pendingIds.some((id) => processingItems.has(id));
          const hasCookingProcessing = cookingIds.some((id) => processingItems.has(id));
          const isAvailable = group.isAvailable !== false;
          const hasCatalogLink = Boolean(group.menuItemId || group.comboId);
          const availabilityKey = getAvailabilityTargetKey(group);
          const isTogglingAvailability = Boolean(
            availabilityKey && togglingAvailabilityKeys.has(availabilityKey),
          );

          return (
            <article
              key={group.key}
              className={`flex flex-col justify-between overflow-hidden rounded-[24px] border bg-[var(--qros-white)] shadow-[0_6px_18px_rgba(23,72,42,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(23,72,42,0.12)] ${
                group.isOverdue
                  ? 'border-[var(--qros-orange)] ring-1 ring-[var(--qros-orange)]/25'
                  : 'border-[var(--qros-line)]'
              }`}
            >
              <div
                className={`h-1.5 ${
                  group.isOverdue
                    ? 'bg-[var(--qros-orange)]'
                    : group.pendingQuantity > 0
                      ? 'bg-amber-500'
                      : 'bg-[var(--qros-forest)]'
                }`}
              />

              <div className="p-4 sm:p-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[var(--qros-muted)]">
                        <Tag size={12} />
                        {group.category}
                      </span>
                      {!isAvailable && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--qros-orange)]">
                          <Ban size={10} />
                          {formatStatus('available', false, language).label}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 text-lg font-extrabold text-[var(--qros-ink)]">
                      {group.itemName}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                      group.isOverdue
                        ? 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
                        : 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                    }`}
                  >
                    {group.isOverdue ? <AlertTriangle size={13} /> : <Clock3 size={13} />}
                    {formatElapsedDuration(group.maxWaitMinutes, {
                      language,
                      compact: true,
                      isMinutes: true,
                    })}
                  </span>
                </div>

                {/* Aggregate count badges */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--qros-forest)] px-3 py-1 font-mono text-xs font-extrabold text-[var(--qros-lime)]">
                    {isEn ? `Total: x${group.totalQuantity}` : `Tổng: x${group.totalQuantity}`}
                  </span>
                  {group.pendingQuantity > 0 && (
                    <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/15 px-3 py-1 font-mono text-xs font-extrabold text-[var(--qros-orange)]">
                      {isEn ? `Wait: x${group.pendingQuantity}` : `Chờ: x${group.pendingQuantity}`}
                    </span>
                  )}
                  {group.cookingQuantity > 0 && (
                    <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3 py-1 font-mono text-xs font-extrabold text-[var(--qros-ink)]">
                      {isEn
                        ? `Cooking: x${group.cookingQuantity}`
                        : `Đang nấu: x${group.cookingQuantity}`}
                    </span>
                  )}
                </div>

                {hasCatalogLink && (onOpenRecipe || onToggleAvailability) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {onOpenRecipe && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenRecipe({
                            menuItemId: group.menuItemId,
                            comboId: group.comboId,
                            isCombo: group.isCombo,
                            itemName: group.itemName,
                            category: group.category,
                            quantity: group.totalQuantity,
                            isAvailable,
                          })
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]"
                      >
                        <BookOpen size={14} />
                        {isEn
                          ? `Recipe (x${group.totalQuantity})`
                          : `Công thức (x${group.totalQuantity})`}
                      </button>
                    )}
                    {onToggleAvailability && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleAvailability({
                            menuItemId: group.menuItemId,
                            comboId: group.comboId,
                            itemName: group.itemName,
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

                {/* Table details list */}
                <div className="mt-4 space-y-2 border-t border-[var(--qros-line)] pt-3">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                    {isEn ? 'Order queue by table' : 'Danh sách đơn bàn'}
                  </p>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {group.items.map((item) => {
                      const isItemProcessing = processingItems.has(item.id);
                      const isTakeaway = item.orderType === 'TAKEAWAY';

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-2.5 text-xs transition"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {isTakeaway ? (
                                <span className="rounded-full bg-[var(--qros-orange)] px-2 py-0.5 font-extrabold text-white">
                                  {formatOrderSource({ orderType: 'TAKEAWAY' }, { language })}
                                </span>
                              ) : (
                                <span className="rounded-full bg-[var(--qros-forest)] px-2 py-0.5 font-extrabold text-[var(--qros-lime)]">
                                  {formatOrderSource(
                                    {
                                      orderType: item.orderType,
                                      tableDisplayName: item.tableDisplayName,
                                      tableNumber: item.tableName,
                                    },
                                    { language },
                                  )}
                                </span>
                              )}
                              <span className="font-mono font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                                x{item.quantity}
                              </span>
                              {item.batchNumber > 1 && (
                                <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-white)] px-2 py-0.5 font-bold text-[var(--qros-orange)]">
                                  {isEn ? `Batch ${item.batchNumber}` : `Đợt ${item.batchNumber}`}
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 font-extrabold ${
                                  item.status === ORDER_ITEM_STATUSES.PENDING
                                    ? 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
                                    : 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                                }`}
                              >
                                {item.status === ORDER_ITEM_STATUSES.PENDING
                                  ? isEn
                                    ? 'Pending'
                                    : 'Chờ'
                                  : isEn
                                    ? 'Cooking'
                                    : 'Đang nấu'}
                              </span>
                            </div>

                            {item.hasNotes && (
                              <div className="mt-1 space-y-1">
                                <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--qros-orange)]">
                                  <StickyNote size={12} className="shrink-0" />
                                  <span className="truncate">{item.notes}</span>
                                </div>
                                <NoteSafetyBadges
                                  note={item.notes}
                                  safety={item.noteSafety}
                                  language={language}
                                  compact
                                />
                              </div>
                            )}

                            {item.options?.length > 0 && (
                              <p className="mt-0.5 truncate text-[11px] text-[var(--qros-muted)]">
                                {item.options
                                  .map((opt) => `${opt.optionName}: ${opt.optionValueName}`)
                                  .join(', ')}
                              </p>
                            )}

                            <span className="mt-0.5 block text-[10px] font-semibold text-[var(--qros-muted)]">
                              {isEn ? 'Received:' : 'Nhận:'} {formatTime(item.createdAt)} (
                              {formatElapsedDuration(item.waitMinutes, {
                                language,
                                compact: true,
                                isMinutes: true,
                              })}
                              )
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            {item.status === ORDER_ITEM_STATUSES.PENDING && (
                              <button
                                type="button"
                                onClick={() => onUpdateStatus(item.id, ORDER_ITEM_STATUSES.COOKING)}
                                disabled={isItemProcessing}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--qros-orange)]/15 text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white disabled:opacity-50"
                                title={isEn ? 'Cook this item' : 'Nấu món này'}
                              >
                                {isItemProcessing ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Flame size={14} />
                                )}
                              </button>
                            )}
                            {item.status === ORDER_ITEM_STATUSES.COOKING && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateStatus(item.id, ORDER_ITEM_STATUSES.FINISHED)
                                }
                                disabled={isItemProcessing}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--qros-forest)]/15 text-[var(--qros-forest)] transition hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] disabled:opacity-50 dark:text-[var(--qros-lime)]"
                                title={isEn ? 'Complete this item' : 'Hoàn thành món này'}
                              >
                                {isItemProcessing ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Check size={14} />
                                )}
                              </button>
                            )}
                            {onCancelItem && (
                              <button
                                type="button"
                                onClick={() => handleCancelItem(item)}
                                disabled={isItemProcessing}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-orange)]/15 hover:text-[var(--qros-orange)] disabled:opacity-50"
                                title={isEn ? 'Cancel this item' : 'Hủy món này'}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Batch Action Buttons */}
              <div className="border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-3 sm:px-5">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {group.pendingQuantity > 0 && (
                    <button
                      type="button"
                      onClick={() => onBatchUpdateStatus(pendingIds, ORDER_ITEM_STATUSES.COOKING)}
                      disabled={hasPendingProcessing}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--qros-orange)] py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(196,71,26,0.28)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {hasPendingProcessing ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Flame size={15} />
                      )}
                      {isEn
                        ? `Cook all pending (${group.pendingQuantity})`
                        : `Nấu tất cả chờ (${group.pendingQuantity})`}
                    </button>
                  )}
                  {group.cookingQuantity > 0 && (
                    <button
                      type="button"
                      onClick={() => onBatchUpdateStatus(cookingIds, ORDER_ITEM_STATUSES.FINISHED)}
                      disabled={hasCookingProcessing}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--qros-forest)] py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(23,72,42,0.25)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {hasCookingProcessing ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Check size={15} />
                      )}
                      {isEn
                        ? `Complete all (${group.cookingQuantity})`
                        : `Xong tất cả (${group.cookingQuantity})`}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default BatchCookingView;
