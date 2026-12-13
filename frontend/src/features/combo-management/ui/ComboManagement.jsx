import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Package, Plus, RotateCcw, Search, X } from 'lucide-react';
import { useCrudModal } from '@shared/hooks/useCrudModal.js';
import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import { formatNumber } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { comboService, useComboPageQuery } from '@entities/combo';
import { useMenuAllQuery } from '@entities/menu-item';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { PaginationControls } from '@shared/ui';
import { comboProposalToDraft } from '@entities/ai';
import AiComboSuggestionsPanel from './AiComboSuggestionsPanel.jsx';
import ComboCard from './ComboCard.jsx';
import ComboModal from './ComboModal.jsx';

const normalizeComboPayload = (data) => ({
  name: data.name.trim(),
  description: data.description?.trim() || null,
  price: Number(data.price),
  active: data.active ?? true,
  available: data.available ?? true,
  displayOrder: Number(data.displayOrder) || 0,
  version: data.version ?? null,
  items: (data.items || []).map((item) => ({
    id: item.id,
    menuItemId: Number(item.menuItemId),
    quantity: Number(item.quantity) || 1,
  })),
});

const ComboManager = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isToggling, setIsToggling] = useState(false);
  const [undoBanner, setUndoBanner] = useState(null);
  const isMountedRef = useRef(true);
  const pageSize = 24;

  const crud = useCrudModal();
  const debouncedSearchTerm = useDebouncedValue(searchTerm);

  const queryParams = {
    page: currentPage,
    size: pageSize,
    ...(debouncedSearchTerm.trim() ? { q: debouncedSearchTerm.trim() } : {}),
  };
  const { data: comboData, isFetching: loading } = useComboPageQuery(queryParams);
  const combos = useMemo(() => comboData?.content || [], [comboData]);
  const totalPages = comboData?.totalPages || 0;
  const totalElements = comboData?.totalElements || 0;

  const { data: menuItems = [] } = useMenuAllQuery();

  const menuItemsMap = useMemo(() => {
    const map = new Map();
    (menuItems || []).forEach((item) => {
      map.set(Number(item.id), item);
    });
    return map;
  }, [menuItems]);

  const invalidateCombos = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.combos.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.menu.all });
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(0);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(0);
  };

  const handleSubmit = async (data) => {
    try {
      const payload = normalizeComboPayload(data);

      if (data.id) {
        await comboService.update(data.id, payload);
        showSuccessToast('Cập nhật Combo thành công!');
      } else {
        await comboService.create(payload);
        showSuccessToast('Thêm mới Combo thành công!');
      }
      crud.close();
      invalidateCombos();
    } catch (err) {
      console.error('Error saving combo:', err);
      const errorMsg = err.message || '';
      if (
        err?.code === 'COMBO_NAME_EXISTS' ||
        errorMsg.toLowerCase().includes('combo name already exists')
      ) {
        crud.setFormErrors((current) => ({ ...current, name: 'Tên Combo này đã tồn tại' }));
      } else {
        showErrorToast(err);
      }
    }
  };

  const handleDeleteWithUndo = async (combo) => {
    if (crud.deletingId) return;
    crud.setDeletingId(combo.id);
    try {
      const detail = await comboService.getById(combo.id);
      const restoreDraft = {
        ...detail,
        id: null,
        version: null,
        items: (detail.items || [])
          .map((i) => ({
            menuItemId: i.menuItemId ?? i.menuItem?.id,
            quantity: i.quantity,
          }))
          .filter((i) => i.menuItemId),
      };
      await comboService.delete(combo.id, combo.version);
      invalidateCombos();
      setUndoBanner({
        message: `Đã xóa "${combo.name}"`,
        restoreDraft,
      });
    } catch (err) {
      showErrorToast(err);
    } finally {
      crud.setDeletingId(null);
    }
  };

  const handleUndoDelete = async () => {
    if (!undoBanner?.restoreDraft) return;
    try {
      await comboService.create(normalizeComboPayload(undoBanner.restoreDraft));
      setUndoBanner(null);
      showSuccessToast('Đã khôi phục combo');
      invalidateCombos();
    } catch (err) {
      showErrorToast(err);
    }
  };

  const handleToggleActive = async (id, version) => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      await comboService.toggleActive(id, version);
      invalidateCombos();
    } catch (err) {
      showErrorToast(err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleEdit = async (id) => {
    setDetailLoadingId(id);
    try {
      const detail = await comboService.getById(id);
      if (!isMountedRef.current) return;
      const formatted = {
        ...detail,
        items: (detail.items || [])
          .map((i) => ({
            id: i.id,
            menuItemId: i.menuItemId ?? i.menuItem?.id,
            quantity: i.quantity,
          }))
          .filter((i) => i.menuItemId),
      };
      crud.openEdit(formatted);
    } catch (err) {
      showErrorToast(err);
    } finally {
      if (isMountedRef.current) {
        setDetailLoadingId(null);
      }
    }
  };

  const handleDuplicate = async (id) => {
    setDetailLoadingId(id);
    try {
      const detail = await comboService.getById(id);
      if (!isMountedRef.current) return;
      const formatted = {
        ...detail,
        id: null,
        version: null,
        name: `${detail.name} (Bản sao)`,
        items: (detail.items || [])
          .map((i) => ({
            menuItemId: i.menuItemId ?? i.menuItem?.id,
            quantity: i.quantity,
          }))
          .filter((i) => i.menuItemId),
      };
      crud.openCreate(formatted);
    } catch (err) {
      showErrorToast(err);
    } finally {
      if (isMountedRef.current) {
        setDetailLoadingId(null);
      }
    }
  };

  const handleCreateAiDraftCombo = async (proposal, index) => {
    try {
      const draft = comboProposalToDraft(proposal, index);
      await comboService.create(
        normalizeComboPayload({
          ...draft,
          active: false,
          available: true,
        }),
      );
      showSuccessToast(`Đã tạo "${draft.name}" ở trạng thái tạm ngưng để bạn kiểm tra.`);
      invalidateCombos();
    } catch (err) {
      showErrorToast(err);
    }
  };

  const isComboOutOfStock = useMemo(
    () => (combo) => {
      if (combo.available === false) return true;
      return (combo.items || []).some((item) => {
        const menuId = item.menuItemId ?? item.menuItem?.id;
        const catalogItem = menuItemsMap.get(Number(menuId)) || item.menuItem;
        return catalogItem
          ? catalogItem.available === false || catalogItem.active === false
          : item.available === false;
      });
    },
    [menuItemsMap],
  );

  const activeCount = combos.filter((c) => c.active !== false).length;
  const pausedCount = combos.filter((c) => c.active === false).length;
  const outOfStockCount = combos.filter((c) => isComboOutOfStock(c)).length;

  const filteredCombos = useMemo(() => {
    if (statusFilter === 'ACTIVE') return combos.filter((c) => c.active !== false);
    if (statusFilter === 'OUT_OF_STOCK') return combos.filter((c) => isComboOutOfStock(c));
    if (statusFilter === 'INACTIVE') return combos.filter((c) => c.active === false);
    return combos;
  }, [combos, statusFilter, isComboOutOfStock]);

  const filterTabs = [
    { id: 'ALL', label: 'Tất cả', count: combos.length, dotClass: '' },
    { id: 'ACTIVE', label: 'Đang kinh doanh', count: activeCount, dotClass: 'bg-emerald-600' },
    {
      id: 'OUT_OF_STOCK',
      label: 'Hết hàng',
      count: outOfStockCount,
      dotClass: 'bg-[var(--qros-orange)]',
    },
    { id: 'INACTIVE', label: 'Tạm ngưng', count: pausedCount, dotClass: 'bg-[var(--qros-muted)]' },
  ];

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header */}
      <section className="qros-admin-tray qros-tk-ph flex-wrap">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Gói món ưu đãi &amp; gợi ý ghép món</p>
          <h1>Quản lý Combo</h1>
        </div>
        <button
          type="button"
          onClick={() => crud.openCreate()}
          className="qros-admin-btn-pri w-full justify-center sm:w-auto"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Thêm Combo</span>
        </button>
      </section>

      {/* AI Combo Suggestions */}
      <AiComboSuggestionsPanel onCreateDraftCombo={handleCreateAiDraftCombo} />

      {/* 4 Filter Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Lọc combo theo trạng thái"
      >
        {filterTabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleStatusFilterChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/35'
              }`}
            >
              {tab.dotClass && (
                <span
                  className={`h-2 w-2 rounded-full ${active ? 'bg-[var(--qros-lime)]' : tab.dotClass}`}
                />
              )}
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                  active
                    ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                    : 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                }`}
              >
                {formatNumber(tab.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-72">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
          size={16}
        />
        <input
          type="text"
          placeholder="Tìm combo..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2.5 pl-10 pr-4 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 sm:text-sm"
        />
      </div>

      {/* Horizontal Combo Cards Stack */}
      {loading ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
        </div>
      ) : filteredCombos.length > 0 ? (
        <div className="space-y-3">
          {filteredCombos.map((combo) => (
            <ComboCard
              key={combo.id}
              combo={combo}
              menuItemsMap={menuItemsMap}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onDelete={handleDeleteWithUndo}
              onToggleActive={handleToggleActive}
              onGoToInventory={() => navigate('/admin/inventory')}
              isEditing={detailLoadingId === combo.id}
            />
          ))}
        </div>
      ) : (
        <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            <Package size={28} />
          </div>
          <p className="text-base font-extrabold text-[var(--qros-ink)]">
            Không tìm thấy combo phù hợp hoặc chưa có dữ liệu.
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
            Thử đổi bộ lọc hoặc bấm Thêm Combo để tạo gói ưu đãi mới.
          </p>
        </div>
      )}

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemLabel="combo"
        loading={loading}
        onPageChange={setCurrentPage}
      />

      {undoBanner && (
        <div className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 sm:bottom-6">
          <div className="flex items-center gap-4 rounded-2xl bg-[var(--qros-ink)] px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
            <span>{undoBanner.message}</span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 font-extrabold text-[var(--qros-lime)] hover:underline"
            >
              <RotateCcw size={13} />
              <span>Hoàn tác</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoBanner(null)}
              aria-label="Đóng thông báo"
              className="text-white/60 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <ComboModal
        key={crud.isOpen ? crud.editingItem?.id || crud.editingItem?._draftKey || 'new' : 'closed'}
        isOpen={crud.isOpen}
        onClose={crud.close}
        menuItems={menuItems}
        initialData={crud.editingItem}
        onSubmit={handleSubmit}
        errors={crud.formErrors}
        setErrors={crud.setFormErrors}
      />
    </div>
  );
};

export default ComboManager;
