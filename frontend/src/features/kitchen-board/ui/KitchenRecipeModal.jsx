import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  CheckCircle2,
  ChefHat,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
} from 'lucide-react';

import { comboService } from '@entities/combo';
import { BomRecipeTable, inventoryService } from '@entities/inventory';
import { useTranslation } from '@shared/lib/i18n';
import { ModalHeader, SharedModal } from '@shared/ui';
import { scaleRecipeItems } from '../lib/kitchenItems.js';

const KitchenRecipeModal = ({
  isOpen,
  onClose,
  target,
  onToggleAvailability,
  isTogglingAvailability = false,
}) => {
  const { isEn } = useTranslation('kitchen');
  const initialQty = Math.max(1, Number(target?.quantity) || 1);
  const [portionMultiplier, setPortionMultiplier] = useState(initialQty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [singleRecipes, setSingleRecipes] = useState([]);
  const [comboSections, setComboSections] = useState([]);

  useEffect(() => {
    if (isOpen && target) {
      setPortionMultiplier(Math.max(1, Number(target.quantity) || 1));
    }
  }, [isOpen, target]);

  const loadRecipes = useCallback(async () => {
    if (!target || (!target.menuItemId && !target.comboId)) {
      setSingleRecipes([]);
      setComboSections([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (target.isCombo && target.comboId) {
        const combo = await comboService.getById(target.comboId, { force: true });
        const comboItems = Array.isArray(combo?.items) ? combo.items : [];
        const sections = await Promise.all(
          comboItems.map(async (ci) => {
            const items = ci.menuItemId
              ? await inventoryService.getRecipe(ci.menuItemId, { force: true })
              : [];
            return {
              ...ci,
              recipeItems: Array.isArray(items) ? items : [],
            };
          }),
        );
        setComboSections(sections);
        setSingleRecipes([]);
      } else if (target.menuItemId) {
        const items = await inventoryService.getRecipe(target.menuItemId, { force: true });
        setSingleRecipes(Array.isArray(items) ? items : []);
        setComboSections([]);
      }
    } catch (err) {
      console.error('Failed to load kitchen recipe:', err);
      setError(
        isEn
          ? 'Could not load recipe ingredients. Please try again.'
          : 'Không thể tải công thức định lượng. Vui lòng thử lại.',
      );
    } finally {
      setLoading(false);
    }
  }, [isEn, target]);

  useEffect(() => {
    if (!isOpen || !target) return;
    loadRecipes();
  }, [isOpen, target, loadRecipes]);

  const scaledSingleRecipes = useMemo(
    () => scaleRecipeItems(singleRecipes, portionMultiplier),
    [singleRecipes, portionMultiplier],
  );

  const scaledComboSections = useMemo(
    () =>
      comboSections.map((section) => {
        const effectiveMultiplier = Math.max(1, Number(section.quantity) || 1) * portionMultiplier;
        return {
          ...section,
          effectiveMultiplier,
          scaledRows: scaleRecipeItems(section.recipeItems, effectiveMultiplier),
        };
      }),
    [comboSections, portionMultiplier],
  );

  const shortageCount = useMemo(() => {
    if (target?.isCombo && target?.comboId) {
      return scaledComboSections.reduce(
        (count, section) =>
          count + section.scaledRows.filter((r) => r.isInsufficientStock || r.isOutOfStock).length,
        0,
      );
    }
    return scaledSingleRecipes.filter((r) => r.isInsufficientStock || r.isOutOfStock).length;
  }, [scaledComboSections, scaledSingleRecipes, target]);

  const isAvailable = target?.isAvailable !== false;
  const canToggleAvailability = Boolean(
    onToggleAvailability && (target?.menuItemId || target?.comboId),
  );

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      closeOnBackdrop
      className="max-w-3xl !p-0"
      ariaLabel={isEn ? 'Kitchen Recipe Viewer' : 'Xem nhanh công thức bếp'}
    >
      <ModalHeader
        title={target?.itemName || (isEn ? 'Dish Recipe' : 'Công thức món ăn')}
        subtitle={
          target?.isCombo
            ? isEn
              ? 'Combo Recipe Breakdown'
              : 'Công thức định lượng Combo'
            : isEn
              ? 'Kitchen Recipe Viewer'
              : 'Định lượng & Công thức chế biến'
        }
        icon={BookOpen}
        onClose={onClose}
        badge={
          target?.category ? (
            <span className="shrink-0 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {target.category}
            </span>
          ) : null
        }
      />

      <div className="flex-1 space-y-4 overflow-y-auto bg-[var(--qros-white)] px-5 py-4 sm:px-7 sm:py-5">
        {/* Controls Bar: Multiplier + Availability 86'd Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/75 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
              {isEn ? 'Scale portions:' : 'Tính cho số phần:'}
            </span>

            <div className="inline-flex items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] p-1">
              <button
                type="button"
                onClick={() => setPortionMultiplier(1)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                  portionMultiplier === 1
                    ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
                    : 'text-[var(--qros-muted)] hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]'
                }`}
              >
                {isEn ? 'Standard (x1)' : '1 phần (x1)'}
              </button>
              {initialQty > 1 && (
                <button
                  type="button"
                  onClick={() => setPortionMultiplier(initialQty)}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                    portionMultiplier === initialQty
                      ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
                      : 'text-[var(--qros-muted)] hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]'
                  }`}
                >
                  {isEn ? `Ticket (x${initialQty})` : `Theo thẻ (x${initialQty})`}
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-1.5 py-1">
              <button
                type="button"
                onClick={() => setPortionMultiplier((prev) => Math.max(1, prev - 1))}
                disabled={portionMultiplier <= 1}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)] disabled:opacity-40"
                aria-label={isEn ? 'Decrease quantity' : 'Giảm số phần'}
              >
                <Minus size={14} />
              </button>
              <span className="min-w-8 text-center font-mono text-xs font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                x{portionMultiplier}
              </span>
              <button
                type="button"
                onClick={() => setPortionMultiplier((prev) => prev + 1)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
                aria-label={isEn ? 'Increase quantity' : 'Tăng số phần'}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadRecipes}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] disabled:opacity-50 dark:text-[var(--qros-lime)]"
              title={isEn ? 'Refresh stock quantities' : 'Cập nhật tồn kho mới nhất'}
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              {isEn ? 'Refresh stock' : 'Làm mới kho'}
            </button>

            {canToggleAvailability && (
              <button
                type="button"
                onClick={() => onToggleAvailability(target)}
                disabled={isTogglingAvailability}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition active:scale-95 disabled:opacity-50 ${
                  isAvailable
                    ? 'border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)] hover:bg-[var(--qros-orange)]/20'
                    : 'border border-[var(--qros-forest)]/30 bg-[var(--qros-lime)]/35 text-[var(--qros-forest)] hover:bg-[var(--qros-lime)]/50 dark:text-[var(--qros-lime)]'
                }`}
              >
                {isTogglingAvailability ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : isAvailable ? (
                  <Ban size={13} />
                ) : (
                  <CheckCircle2 size={13} />
                )}
                {isAvailable
                  ? isEn
                    ? 'Mark Out of Stock'
                    : 'Báo hết món'
                  : isEn
                    ? 'Re-enable Dish'
                    : 'Mở bán lại'}
              </button>
            )}
          </div>
        </div>

        {/* Shortage / Out-of-stock Status Banners */}
        {!isAvailable && (
          <div className="flex items-center gap-2.5 rounded-[18px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-extrabold text-[var(--qros-orange)]">
            <Ban size={16} className="shrink-0" />
            <span>
              {isEn
                ? 'This dish is currently marked out of stock on the customer menu.'
                : 'Món này hiện đang tạm hết trên thực đơn khách hàng.'}
            </span>
          </div>
        )}

        {!loading && shortageCount > 0 && (
          <div className="flex items-center gap-2.5 rounded-[18px] border border-amber-400/50 bg-amber-50 px-4 py-3 text-xs font-extrabold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
            <AlertTriangle size={16} className="shrink-0" />
            <span>
              {isEn
                ? `Warning: ${shortageCount} ingredient(s) are out of stock or insufficient for x${portionMultiplier} portion(s).`
                : `Cảnh báo: Có ${shortageCount} nguyên liệu đang hết hoặc không đủ tồn kho cho x${portionMultiplier} phần.`}
            </span>
          </div>
        )}

        {/* Body Content */}
        {loading ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-[var(--qros-muted)]">
            <Loader2 size={32} className="animate-spin text-[var(--qros-orange)]" />
            <p className="text-sm font-semibold">
              {isEn ? 'Loading recipe & stock levels...' : 'Đang tải công thức và tồn kho...'}
            </p>
          </div>
        ) : error ? (
          <div className="rounded-[20px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 p-5 text-center">
            <p className="text-sm font-bold text-[var(--qros-orange)]">{error}</p>
            <button
              type="button"
              onClick={loadRecipes}
              className="mt-3 rounded-full bg-[var(--qros-orange)] px-4 py-1.5 text-xs font-extrabold text-white transition hover:brightness-110"
            >
              {isEn ? 'Retry' : 'Thử lại'}
            </button>
          </div>
        ) : target?.isCombo && target?.comboId ? (
          <div className="space-y-4">
            {scaledComboSections.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-4 py-8 text-center">
                <ChefHat size={26} className="mb-2 text-[var(--qros-muted)]" />
                <p className="text-sm font-extrabold text-[var(--qros-ink)]">
                  {isEn ? 'Combo has no dishes configured.' : 'Combo chưa có món thành phần.'}
                </p>
              </div>
            ) : (
              scaledComboSections.map((section) => (
                <div key={`${section.id || section.menuItemId}`} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 items-center rounded-full bg-[var(--qros-forest)] px-2.5 font-mono text-xs font-extrabold text-[var(--qros-lime)]">
                        {section.quantity || 1} {isEn ? 'pc/combo' : 'phần/combo'}
                      </span>
                      <h4 className="text-sm font-extrabold text-[var(--qros-ink)]">
                        {section.menuItemName}
                      </h4>
                    </div>
                    <span className="font-mono text-xs font-bold text-[var(--qros-muted)]">
                      {isEn
                        ? `Total needed: x${section.effectiveMultiplier}`
                        : `Tổng định lượng: x${section.effectiveMultiplier} phần`}
                    </span>
                  </div>
                  <BomRecipeTable
                    rows={section.scaledRows}
                    multiplier={section.effectiveMultiplier}
                    isEn={isEn}
                  />
                </div>
              ))
            )}
          </div>
        ) : (
          <BomRecipeTable rows={scaledSingleRecipes} multiplier={portionMultiplier} isEn={isEn} />
        )}
      </div>

      <div className="flex justify-end border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-2 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition hover:bg-[var(--qros-cream)] active:scale-95"
        >
          {isEn ? 'Close' : 'Đóng'}
        </button>
      </div>
    </SharedModal>
  );
};

export default KitchenRecipeModal;
