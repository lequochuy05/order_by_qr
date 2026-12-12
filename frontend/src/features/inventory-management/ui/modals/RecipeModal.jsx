import { useMemo, useState } from 'react';
import { ChefHat, Loader2, Lock, Plus, Sparkles } from 'lucide-react';
import { aiInventoryService } from '@entities/ai';
import { ProBadge } from '@entities/subscription';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { EMPTY_VALUE, formatCurrency, formatPercent } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import {
  buildDraftRecipePayloadLines,
  calculateLocalBomAnalysis,
  getMarginStatusMeta,
  mapSuggestedItemsToRecipeRows,
} from '@features/inventory-management/lib/bomCostHelpers.js';
import { ModalActions, ModalHeader, SelectField, SharedModal } from '@shared/ui';
import RecipeAiAnalysisBanner from './RecipeAiAnalysisBanner.jsx';
import RecipeFormRows from './RecipeFormRows.jsx';

const RecipeModal = ({
  menuItems,
  inventoryItems,
  selectedMenuItem,
  selectedMenuItemId,
  onSelectMenuItem,
  recipeItems,
  setRecipeItems,
  onAddRow,
  onClose,
  onSubmit,
  isSubmitting = false,
  loading = false,
  isManager = true,
  aiBomLocked = false,
  onRequestAiUpgrade = null,
}) => {
  const { language, isEn } = useTranslation('inventory');
  const [aiState, setAiState] = useState({
    menuItemId: null,
    loading: false,
    error: '',
    data: null,
    applied: false,
  });

  const isCurrentAiMatch = String(aiState.menuItemId) === String(selectedMenuItemId);
  const activeAiData = isCurrentAiMatch ? aiState.data : null;
  const activeAiError = isCurrentAiMatch ? aiState.error : '';
  const activeAiApplied = isCurrentAiMatch ? aiState.applied : false;

  const localAnalysis = useMemo(
    () => calculateLocalBomAnalysis(selectedMenuItem?.price, recipeItems, inventoryItems),
    [selectedMenuItem?.price, recipeItems, inventoryItems],
  );
  const marginMeta = getMarginStatusMeta(localAnalysis.marginStatus, language);

  const handleAnalyzeBom = async () => {
    if (aiBomLocked) {
      onRequestAiUpgrade?.();
      return;
    }
    if (!selectedMenuItemId || aiState.loading) return;
    const targetMenuId = selectedMenuItemId;
    setAiState({
      menuItemId: targetMenuId,
      loading: true,
      error: '',
      data: null,
      applied: false,
    });
    try {
      const data = await aiInventoryService.assistRecipe({
        menuItemId: Number(targetMenuId),
        currentItems: buildDraftRecipePayloadLines(recipeItems),
        language,
      });
      setAiState({
        menuItemId: targetMenuId,
        loading: false,
        error: '',
        data,
        applied: false,
      });
    } catch (err) {
      setAiState({
        menuItemId: targetMenuId,
        loading: false,
        error: buildErrorMessage(err, { includeDetails: false }),
        data: null,
        applied: false,
      });
    }
  };

  const handleApplyAiBom = () => {
    if (!isManager || !activeAiData?.suggestedItems?.length) return;
    setRecipeItems(mapSuggestedItemsToRecipeRows(activeAiData.suggestedItems));
    setAiState((prev) => ({ ...prev, applied: true }));
  };

  const costRatioWidth =
    localAnalysis.foodCostPercent !== null
      ? Math.min(100, Math.max(4, localAnalysis.foodCostPercent))
      : 0;

  return (
    <SharedModal
      isOpen
      onClose={onClose}
      className="max-w-3xl !p-0"
      ariaLabel="Định mức nguyên liệu"
    >
      <ModalHeader
        title="Định mức nguyên liệu"
        subtitle={selectedMenuItem?.name || 'Định mức nguyên liệu tiêu hao cho mỗi phần'}
        icon={ChefHat}
        onClose={onClose}
        disabled={isSubmitting}
      />

      <form
        id="recipeForm"
        onSubmit={(e) => {
          if (!isManager) {
            e.preventDefault();
            return;
          }
          onSubmit(e);
        }}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-white)] p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-[220px] flex-1">
            <SelectField
              label="Món ăn"
              value={selectedMenuItemId}
              onChange={onSelectMenuItem}
              options={menuItems.map((item) => ({ value: item.id, label: item.name }))}
              selectClassName="font-bold"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyzeBom}
            disabled={loading || aiState.loading || !selectedMenuItemId}
            className="inline-flex h-[50px] shrink-0 items-center gap-2 rounded-full bg-[var(--qros-forest)] px-5 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {aiState.loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Sparkles size={15} />
            )}
            {aiState.loading
              ? isEn
                ? 'Analyzing recipe...'
                : 'Đang phân tích...'
              : isEn
                ? 'AI Recipe & Food Cost'
                : 'AI Gợi ý định mức & Giá vốn'}
            {aiBomLocked && <ProBadge size="xs" />}
          </button>
        </div>

        <div className="rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="qros-admin-lbl">
              {isEn ? 'Live Food Cost Check' : 'Kiểm tra giá vốn món'}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${marginMeta.badgeClass}`}
            >
              {marginMeta.label}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
                {isEn ? 'Menu Price' : 'Giá bán'}
              </p>
              <p className="font-mono text-sm font-black text-[var(--qros-ink)]">
                {formatCurrency(selectedMenuItem?.price || 0)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
                {isEn ? 'Est. Food Cost' : 'Giá vốn ước tính'}
              </p>
              <p className="font-mono text-sm font-black text-[var(--qros-orange)]">
                {formatCurrency(localAnalysis.totalFoodCost)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
                {isEn ? 'Cost Ratio' : 'Tỷ lệ giá vốn'}
              </p>
              <p className="font-mono text-sm font-black text-[var(--qros-ink)]">
                {localAnalysis.foodCostPercent !== null
                  ? formatPercent(localAnalysis.foodCostPercent)
                  : EMPTY_VALUE}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
                {isEn ? 'Gross Profit' : 'Lãi gộp / phần'}
              </p>
              <p
                className={`font-mono text-sm font-black ${
                  localAnalysis.grossProfit < 0
                    ? 'text-[var(--qros-orange)]'
                    : 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
                }`}
              >
                {formatCurrency(localAnalysis.grossProfit)}
              </p>
            </div>
          </div>

          {localAnalysis.foodCostPercent !== null && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--qros-line)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${marginMeta.barClass}`}
                style={{ width: `${costRatioWidth}%` }}
              />
            </div>
          )}

          {localAnalysis.missingUnitCostCount > 0 && (
            <p className="mt-2 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              {isEn
                ? `${localAnalysis.missingUnitCostCount} ingredient(s) have unit cost 0 VND — update in Inventory for accurate margin.`
                : `${localAnalysis.missingUnitCostCount} nguyên liệu đang để đơn giá 0 VND — hãy cập nhật giá nhập kho để tính lãi gộp chính xác.`}
            </p>
          )}
          {localAnalysis.recommendedMinPrice > Number(selectedMenuItem?.price || 0) &&
            localAnalysis.totalFoodCost > 0 && (
              <p className="mt-1.5 text-[11px] font-bold text-[var(--qros-orange)]">
                {isEn
                  ? `Recommended min price (<=35% food cost): ${formatCurrency(localAnalysis.recommendedMinPrice)}`
                  : `Giá bán tối thiểu gợi ý (giữ giá vốn <= 35%): ${formatCurrency(localAnalysis.recommendedMinPrice)}`}
              </p>
            )}
        </div>

        <RecipeAiAnalysisBanner
          activeAiError={activeAiError}
          activeAiData={activeAiData}
          activeAiApplied={activeAiApplied}
          isManager={isManager}
          isEn={isEn}
          onApplyAiBom={handleApplyAiBom}
        />

        {!isManager && (
          <div className="flex items-center gap-2 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3.5 py-2.5 text-xs font-semibold text-[var(--qros-muted)]">
            <Lock size={14} className="shrink-0 text-[var(--qros-orange)]" />
            {isEn
              ? 'Read-only Chef view: only Managers can apply changes or save recipes.'
              : 'Chế độ xem Bếp: chỉ Quản lý mới được áp dụng và lưu thay đổi định mức.'}
          </div>
        )}

        <RecipeFormRows
          recipeItems={recipeItems}
          inventoryItems={inventoryItems}
          setRecipeItems={setRecipeItems}
          isManager={isManager}
          loading={loading}
        />

        {isManager && (
          <button
            type="button"
            onClick={onAddRow}
            disabled={loading || isSubmitting}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 text-xs font-extrabold text-[var(--qros-forest)] transition-all hover:border-[var(--qros-forest)] hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[var(--qros-lime)]"
          >
            <Plus size={15} /> Thêm nguyên liệu
          </button>
        )}
      </form>

      {isManager ? (
        <ModalActions
          formId="recipeForm"
          submitLabel="Lưu định mức"
          onClose={onClose}
          isSubmitting={isSubmitting}
        />
      ) : (
        <div className="flex shrink-0 items-center justify-end border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-6 text-sm font-extrabold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
          >
            {isEn ? 'Close' : 'Đóng'}
          </button>
        </div>
      )}
    </SharedModal>
  );
};

export default RecipeModal;
