import { useMemo, useState } from 'react';
import { Loader2, Plus, Search, X } from 'lucide-react';
import { useAuth } from '@entities/session';
import { PLAN_FEATURES, UpgradeProModal, useSubscription } from '@entities/subscription';
import { formatNumber } from '@shared/lib';

import useInventoryManagement from '../model/useInventoryManagement.js';
import { PaginationControls } from '@shared/ui';
import InventoryGrid from './components/InventoryGrid.jsx';
import AiRestockPanel from './components/AiRestockPanel.jsx';
import InventoryToolbar from './components/InventoryToolbar.jsx';
import MovementList from './components/MovementList.jsx';
import InventoryModal from './modals/InventoryModal.jsx';
import InvoiceOcrModal from './modals/InvoiceOcrModal.jsx';
import RecipeModal from './modals/RecipeModal.jsx';
import StockModal from './modals/StockModal.jsx';

const LoadingState = () => (
  <div className="qros-admin-tray flex h-64 items-center justify-center">
    <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
  </div>
);

const InventoryManagement = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = isAdmin || user?.role === 'MANAGER';
  const inventory = useInventoryManagement();
  const { hasFeature } = useSubscription();
  const [upgradeFeature, setUpgradeFeature] = useState(null);
  const [healthyOnly, setHealthyOnly] = useState(false);

  const canUseAiOps = hasFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);

  const guardAiOps =
    (fn) =>
    (...args) => {
      if (!canUseAiOps) {
        setUpgradeFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);
        return;
      }
      fn?.(...args);
    };

  const totalItems = Number(inventory.summary?.totalItems ?? inventory.totalElements ?? 0);
  const activeItems = Number(inventory.summary?.activeItems ?? 0);
  const lowCount = Number(inventory.summary?.lowStockItems ?? 0);
  const outCount = Number(inventory.summary?.outOfStockItems ?? 0);
  const inactiveCount = Math.max(0, totalItems - activeItems);
  const sufficientCount = Math.max(0, activeItems - lowCount - outCount);

  const activePillId = healthyOnly ? 'HEALTHY' : inventory.stockFilter;

  const handleSelectFilterPill = (pillId) => {
    if (pillId === 'HEALTHY') {
      setHealthyOnly(true);
      inventory.setStockFilter('ALL');
    } else {
      setHealthyOnly(false);
      inventory.setStockFilter(pillId);
    }
  };

  const visibleItems = useMemo(() => {
    if (!healthyOnly) return inventory.items;
    return inventory.items.filter(
      (item) => item.active !== false && !item.lowStock && !item.outOfStock,
    );
  }, [healthyOnly, inventory.items]);

  const lowItemsPreview = useMemo(
    () =>
      (inventory.items || [])
        .filter((it) => it.lowStock || it.outOfStock)
        .slice(0, 3)
        .map((it) => it.name)
        .join(', '),
    [inventory.items],
  );

  const filterPills = [
    { id: 'ALL', label: 'Tất cả tồn kho', mobileLabel: 'Tất cả', count: totalItems, dotClass: '' },
    { id: 'HEALTHY', label: 'Đủ hàng', count: sufficientCount, dotClass: 'bg-[var(--qros-forest)]' },
    { id: 'LOW', label: 'Sắp hết', count: lowCount, dotClass: 'bg-[var(--qros-lime)]' },
    { id: 'OUT', label: 'Hết hàng', count: outCount, dotClass: 'bg-[var(--qros-orange)]' },
    { id: 'INACTIVE', label: 'Tạm ngưng', count: inactiveCount, dotClass: 'bg-[var(--qros-muted)]' },
  ];

  return (
    <div className="w-full min-w-0 space-y-3.5 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header */}
      <section className="qros-admin-tray qros-tk-ph flex-wrap">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Nguyên liệu, tồn kho &amp; định mức chế biến</p>
          <h1>Quản lý kho</h1>
        </div>
        {isManager && (
          <button
            type="button"
            onClick={inventory.openCreate}
            className="qros-admin-btn-pri mx-auto justify-center sm:mx-0 sm:ml-auto"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Thêm nguyên liệu</span>
          </button>
        )}
      </section>

      {/* Filter Pills + Search Row */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Lọc theo trạng thái tồn kho"
        >
          {filterPills.map((pill) => {
            const active = activePillId === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectFilterPill(pill.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                    : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/35'
                }`}
              >
                {pill.dotClass && (
                  <span
                    className={`h-2 w-2 rounded-full ${active ? 'bg-[var(--qros-lime)]' : pill.dotClass}`}
                  />
                )}
                <span>
                  {pill.mobileLabel ? (
                    <>
                      <span className="sm:hidden">{pill.mobileLabel}</span>
                      <span className="hidden sm:inline">{pill.label}</span>
                    </>
                  ) : (
                    pill.label
                  )}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                    active
                      ? 'bg-[var(--qros-white)] text-[var(--qros-forest)]'
                      : 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                  }`}
                >
                  {formatNumber(pill.count)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64 lg:shrink-0">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
          />
          <input
            type="text"
            value={inventory.searchTerm}
            onChange={(e) => inventory.setSearchTerm(e.target.value)}
            placeholder="Tìm nguyên liệu"
            aria-label="Tìm nguyên liệu"
            className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2 pl-9 pr-8 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
          />
          {inventory.searchTerm && (
            <button
              type="button"
              onClick={() => inventory.setSearchTerm('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--qros-muted)] hover:bg-[var(--qros-cream)]"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Tabs & Actions Toolbar */}
      <InventoryToolbar
        activeTab={inventory.activeTab}
        onTabChange={inventory.setActiveTab}
        selectedMenuItemId={inventory.selectedMenuItemId}
        onMenuItemChange={inventory.handleMenuItemChange}
        onMenuItemFocus={() => inventory.ensureMenuItems()}
        menuItems={inventory.menuItems}
        menuItemsLoading={inventory.menuItemsLoading}
        onOpenInvoiceOcr={guardAiOps(inventory.openInvoiceOcr)}
        invoiceOcrLocked={!canUseAiOps}
        onOpenRecipe={inventory.openRecipe}
        onRefresh={() => inventory.refreshInventoryView(true)}
      />

      {/* Compact Dark Forest AI Restock Bar */}
      <AiRestockPanel
        onQuickRestock={inventory.handleQuickRestock}
        locked={!canUseAiOps}
        onRequestUpgrade={() => setUpgradeFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE)}
        lowOrOutCount={lowCount + outCount}
        lowItemsPreview={lowItemsPreview}
      />

      {/* Main Content */}
      {inventory.loading ? (
        <LoadingState />
      ) : inventory.activeTab === 'items' ? (
        <InventoryGrid
          items={visibleItems}
          totalElements={inventory.totalElements}
          onEdit={inventory.openEdit}
          onStockIn={inventory.openStockIn}
          onAdjust={inventory.openStockAdjust}
          isManager={isManager}
        />
      ) : inventory.movementsLoading ? (
        <LoadingState />
      ) : (
        <MovementList
          movements={inventory.movements}
          movementType={inventory.movementTypeFilter}
          onMovementTypeChange={inventory.setMovementTypeFilter}
          hasNext={inventory.hasNextMovements}
          loadingMore={inventory.fetchingMoreMovements}
          onLoadMore={() => inventory.fetchMoreMovements()}
        />
      )}

      {inventory.activeTab === 'items' && !inventory.loading && (
        <PaginationControls
          currentPage={inventory.currentPage}
          totalPages={inventory.totalPages}
          totalElements={inventory.totalElements}
          itemLabel="nguyên liệu"
          loading={inventory.loading}
          onPageChange={inventory.setCurrentPage}
        />
      )}

      {inventory.inventoryModalOpen && (
        <InventoryModal
          item={inventory.editingItem}
          form={inventory.inventoryForm}
          setForm={inventory.setInventoryForm}
          errors={inventory.inventoryErrors}
          setErrors={inventory.setInventoryErrors}
          isSubmitting={inventory.isInventorySubmitting}
          onClose={inventory.closeInventoryModal}
          onSubmit={inventory.handleSaveInventory}
        />
      )}

      {inventory.stockAction && (
        <StockModal
          action={inventory.stockAction}
          form={inventory.stockForm}
          setForm={inventory.setStockForm}
          onClose={inventory.closeStockModal}
          onSubmit={inventory.handleStockSubmit}
          isSubmitting={inventory.isStockSubmitting}
        />
      )}

      {inventory.recipeOpen && (
        <RecipeModal
          menuItems={inventory.menuItems}
          inventoryItems={inventory.activeInventoryItems}
          selectedMenuItem={inventory.selectedMenuItem}
          selectedMenuItemId={inventory.selectedMenuItemId}
          onSelectMenuItem={inventory.loadRecipe}
          recipeItems={inventory.recipeItems}
          setRecipeItems={inventory.setRecipeItems}
          onAddRow={inventory.addRecipeRow}
          onClose={inventory.closeRecipeModal}
          onSubmit={inventory.saveRecipe}
          isSubmitting={inventory.isRecipeSubmitting}
          loading={inventory.recipeLoading}
          isManager={isManager}
          aiBomLocked={!canUseAiOps}
          onRequestAiUpgrade={() => setUpgradeFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE)}
        />
      )}

      {inventory.invoiceOcrOpen && (
        <InvoiceOcrModal
          inventoryItems={inventory.activeInventoryItems}
          inventoryItemsLoading={inventory.inventoryItemsLoading}
          isManager={isManager}
          onClose={inventory.closeInvoiceOcr}
          onSuccess={inventory.handleInventorySaved}
        />
      )}

      <UpgradeProModal
        isOpen={Boolean(upgradeFeature)}
        feature={upgradeFeature}
        isAdmin={isAdmin}
        canViewBilling={isManager}
        onClose={() => setUpgradeFeature(null)}
      />
    </div>
  );
};

export default InventoryManagement;
