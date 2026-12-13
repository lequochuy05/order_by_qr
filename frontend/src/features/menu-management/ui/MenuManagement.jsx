import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  UtensilsCrossed,
} from 'lucide-react';

import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import { formatNumber } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useActiveCategoriesQuery } from '@entities/category';
import { menuItemService, useMenuPageQuery } from '@entities/menu-item';

import { PaginationControls } from '@shared/ui';
import MenuBulkActionBar from './MenuBulkActionBar.jsx';
import MenuCard from './MenuCard.jsx';
import MenuListView from './MenuListView.jsx';
import MenuModal from './MenuModal.jsx';

const emptyMenuForm = {
  id: null,
  name: '',
  description: '',
  img: '',
  price: '',
  categoryId: '',
  itemOptions: [],
  active: true,
  available: true,
  displayOrder: 0,
  version: null,
};

const normalizeItemOptions = (itemOptions = []) =>
  itemOptions.map((option) => ({
    id: option.id,
    name: option.name || '',
    required: option.required ?? false,
    maxSelection: option.maxSelection ?? 1,
    optionValues: (option.optionValues || []).map((value) => ({
      id: value.id,
      name: value.name || '',
      extraPrice: Number(value.extraPrice) || 0,
    })),
  }));

const toMenuFormData = (item) => ({
  id: item.id,
  name: item.name || '',
  description: item.description || '',
  img: item.img || '',
  price: item.price ?? '',
  categoryId: item.category?.id || '',
  itemOptions: normalizeItemOptions(item.itemOptions || []),
  active: item.active ?? true,
  available: item.available ?? true,
  displayOrder: item.displayOrder ?? 0,
  version: item.version ?? null,
});

const toMenuUpdatePayload = (detail, overrides = {}) => ({
  name: detail.name,
  description: detail.description?.trim() || null,
  img: detail.img || null,
  price: Number(detail.price),
  categoryId: Number(detail.category?.id),
  itemOptions: normalizeItemOptions(detail.itemOptions || []),
  active: detail.active ?? true,
  available: detail.available ?? true,
  displayOrder: Number(detail.displayOrder) || 0,
  version: detail.version ?? null,
  ...overrides,
});

const MenuManager = () => {
  const [filterCate, setFilterCate] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [undoBanner, setUndoBanner] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState(emptyMenuForm);
  const [initialFormData, setInitialFormData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const objectPreviewUrlRef = useRef(null);
  const pageSize = 24;

  const { confirm } = useConfirmModal();
  const debouncedSearchTerm = useDebouncedValue(searchTerm);

  const { data: activeCategoriesData } = useActiveCategoriesQuery();
  const categories = Array.isArray(activeCategoriesData) ? activeCategoriesData : [];

  const { data: pageData, isLoading: loading } = useMenuPageQuery({
    q: debouncedSearchTerm,
    page: currentPage,
    size: pageSize,
    categoryId: filterCate,
  });

  const items = useMemo(() => pageData?.content || [], [pageData]);
  const totalPages = pageData?.totalPages || 0;
  const totalElements = pageData?.totalElements || 0;

  const invalidateMenu = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.menu.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.combos.all });
  };

  const clearObjectPreview = () => {
    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
      objectPreviewUrlRef.current = null;
    }
  };

  const closeModal = () => {
    clearObjectPreview();
    setIsModalOpen(false);
  };

  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedSearchTerm, filterCate]);

  useEffect(
    () => () => {
      if (objectPreviewUrlRef.current) {
        URL.revokeObjectURL(objectPreviewUrlRef.current);
      }
    },
    [],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description?.trim() || null,
        img: formData.img || null,
        price: Number(formData.price),
        categoryId: Number(formData.categoryId),
        itemOptions: normalizeItemOptions(formData.itemOptions),
        active: formData.active ?? true,
        available: formData.available ?? true,
        displayOrder: Number(formData.displayOrder) || 0,
        version: formData.version ?? null,
      };

      let res;
      if (formData.id) {
        res = await menuItemService.update(formData.id, payload);
      } else {
        res = await menuItemService.create(payload);
      }

      if (selectedFile) {
        const uploadVersion = res.version ?? formData.version;
        try {
          await menuItemService.uploadImage(res.id || formData.id, uploadVersion, selectedFile);
        } catch (uploadError) {
          console.error('Error uploading menu item image:', uploadError);
          invalidateMenu();
          const savedId = res.id || formData.id;
          setFormData((prev) => ({
            ...prev,
            id: savedId,
            version: res.version ?? prev.version,
          }));
          showErrorToast('Đã lưu món ăn, nhưng chưa tải được ảnh. Vui lòng thử tải ảnh lại.');
          return;
        }
      }

      showSuccessToast(formData.id ? 'Đã cập nhật món ăn' : 'Đã thêm món ăn');
      closeModal();
      invalidateMenu();
    } catch (err) {
      console.error('Error saving menu item:', err);
      const errorMsg = err.message || '';

      if (
        err?.code === 'MENU_ITEM_NAME_EXISTS' ||
        errorMsg.toLowerCase().includes('item name already exists')
      ) {
        setErrors({ ...errors, name: 'Tên món ăn này đã tồn tại' });
      } else {
        showErrorToast(err);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, version) => {
    if (deletingId) return;
    const confirmed = await confirm('Xóa món ăn', 'Bạn có chắc chắn muốn xóa món ăn này?');
    if (!confirmed) return;
    setDeletingId(id);
    try {
      await menuItemService.delete(id, version);
      showSuccessToast('Đã xóa món ăn thành công');
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
      invalidateMenu();
    } catch (err) {
      showErrorToast(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleAiGenerate = async () => {
    if (!formData.name || isAiGenerating) return;
    setIsAiGenerating(true);
    try {
      const categoryName =
        categories.find((c) => Number(c.id) === Number(formData.categoryId))?.name || '';
      const res = await menuItemService.generateDescription(
        formData.name,
        categoryName,
        String(formData.price || ''),
        [],
      );
      if (res?.shortDescription) {
        setFormData((prev) => ({ ...prev, description: res.shortDescription }));
      }
      if (res?.tasteTags?.length) {
        showSuccessToast('AI đã gợi ý mô tả và tag: ' + res.tasteTags.join(', '));
      }
    } catch (err) {
      showErrorToast(err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleEditItem = async (item) => {
    setDetailLoadingId(item.id);
    try {
      const detail = await menuItemService.getById(item.id);
      const data = toMenuFormData(detail);
      setFormData(data);
      setInitialFormData(data);
      setErrors({});
      setSelectedFile(null);
      clearObjectPreview();
      setPreview(detail.img || '');
      setIsModalOpen(true);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setDetailLoadingId(null);
    }
  };

  const handleDuplicateItem = async (item) => {
    setDetailLoadingId(item.id);
    try {
      const detail = await menuItemService.getById(item.id);
      const data = {
        ...toMenuFormData(detail),
        id: null,
        version: null,
        name: `${detail.name} (Bản sao)`,
      };
      setFormData(data);
      setInitialFormData(null);
      setErrors({});
      setSelectedFile(null);
      clearObjectPreview();
      setPreview(detail.img || '');
      setIsModalOpen(true);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setDetailLoadingId(null);
    }
  };

  const handleToggleActive = async (item, targetActive) => {
    setDetailLoadingId(item.id);
    try {
      const detail = await menuItemService.getById(item.id);
      await menuItemService.update(item.id, toMenuUpdatePayload(detail, { active: targetActive }));
      showSuccessToast(targetActive ? 'Đã hiện lại món trên menu' : 'Đã ẩn món khỏi menu');
      invalidateMenu();
    } catch (err) {
      showErrorToast(err);
    } finally {
      setDetailLoadingId(null);
    }
  };

  const handleToggleAvailable = async (id, version) => {
    try {
      await menuItemService.toggleAvailable(id, version);
      invalidateMenu();
    } catch (err) {
      showErrorToast(err);
    }
  };

  const toggleSelectItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const runBulkAvailability = async (targetAvailable) => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    setIsBulkProcessing(true);
    try {
      const targets = items.filter(
        (it) =>
          selectedIds.includes(it.id) &&
          it.active !== false &&
          (it.available !== false) !== targetAvailable,
      );
      await Promise.all(targets.map((it) => menuItemService.toggleAvailable(it.id, it.version)));
      invalidateMenu();
      setSelectMode(false);
      setSelectedIds([]);
      setUndoBanner({
        message: targetAvailable
          ? `Đã mở bán lại ${targets.length} món`
          : `Đã đánh dấu hết ${targets.length} món`,
        revert: async () => {
          await Promise.all(
            targets.map(async (it) => {
              const latest = await menuItemService.getById(it.id);
              return menuItemService.toggleAvailable(it.id, latest.version);
            }),
          );
          invalidateMenu();
        },
      });
    } catch (err) {
      showErrorToast(err);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const runBulkHide = async () => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    setIsBulkProcessing(true);
    try {
      const targets = items.filter((it) => selectedIds.includes(it.id) && it.active !== false);
      await Promise.all(
        targets.map(async (it) => {
          const detail = await menuItemService.getById(it.id);
          return menuItemService.update(it.id, toMenuUpdatePayload(detail, { active: false }));
        }),
      );
      invalidateMenu();
      setSelectMode(false);
      setSelectedIds([]);
      setUndoBanner({
        message: `Đã ẩn ${targets.length} món khỏi menu`,
        revert: async () => {
          await Promise.all(
            targets.map(async (it) => {
              const detail = await menuItemService.getById(it.id);
              return menuItemService.update(it.id, toMenuUpdatePayload(detail, { active: true }));
            }),
          );
          invalidateMenu();
        },
      });
    } catch (err) {
      showErrorToast(err);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleUndoBulk = async () => {
    if (!undoBanner?.revert) return;
    try {
      await undoBanner.revert();
      setUndoBanner(null);
      showSuccessToast('Đã hoàn tác thao tác');
    } catch (err) {
      showErrorToast(err);
    }
  };

  const availableCount = items.filter((it) => it.active !== false && it.available !== false).length;
  const outOfStockCount = items.filter((it) => it.active !== false && it.available === false).length;
  const hiddenCount = items.filter((it) => it.active === false).length;

  const filteredItems = useMemo(() => {
    if (statusFilter === 'AVAILABLE') {
      return items.filter((it) => it.active !== false && it.available !== false);
    }
    if (statusFilter === 'OUT_OF_STOCK') {
      return items.filter((it) => it.active !== false && it.available === false);
    }
    if (statusFilter === 'HIDDEN') {
      return items.filter((it) => it.active === false);
    }
    return items;
  }, [items, statusFilter]);

  const statusTabs = [
    { id: 'ALL', label: 'Tất cả', count: items.length, dotClass: '' },
    { id: 'AVAILABLE', label: 'Đang bán', count: availableCount, dotClass: 'bg-emerald-600' },
    {
      id: 'OUT_OF_STOCK',
      label: 'Hết món',
      count: outOfStockCount,
      dotClass: 'bg-[var(--qros-orange)]',
    },
    { id: 'HIDDEN', label: 'Đang ẩn', count: hiddenCount, dotClass: 'bg-[var(--qros-muted)]' },
  ];

  const openCreateModal = () => {
    const emptyForm = { ...emptyMenuForm, categoryId: categories[0]?.id || '' };
    setFormData(emptyForm);
    setInitialFormData(null);
    setErrors({});
    clearObjectPreview();
    setPreview('');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full min-w-0 space-y-3.5 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header Row */}
      <section className="qros-admin-tray qros-tk-ph flex-wrap">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Quản lý thực đơn &amp; giá bán</p>
          <h1>Thực đơn món ăn</h1>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
          <div
            className="hidden items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] p-1 shadow-xs sm:inline-flex"
            role="group"
            aria-label="Chế độ hiển thị"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Dạng lưới"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                viewMode === 'grid'
                  ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                  : 'text-[var(--qros-muted)] hover:text-[var(--qros-ink)]'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Dạng danh sách"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                viewMode === 'list'
                  ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                  : 'text-[var(--qros-muted)] hover:text-[var(--qros-ink)]'
              }`}
            >
              <List size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectMode((prev) => !prev);
              setSelectedIds([]);
            }}
            className={`hidden min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-extrabold transition sm:inline-flex ${
              selectMode
                ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
            }`}
          >
            <CheckSquare size={14} />
            <span>{selectMode ? 'Đang chọn' : 'Chọn nhiều'}</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="qros-admin-btn-pri w-full justify-center sm:w-auto"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Thêm món ăn</span>
          </button>
        </div>
      </section>

      {/* Status Filter Pills */}
      <div
        className="flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Lọc theo trạng thái món"
      >
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/35'
              }`}
            >
              {tab.dotClass && (
                <span className={`h-2 w-2 rounded-full ${active ? 'bg-[var(--qros-lime)]' : tab.dotClass}`} />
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

      {/* Search + Category Horizontal Chips */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative w-full shrink-0 sm:w-64 lg:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={16}
          />
          <input
            type="text"
            placeholder="Tìm món ăn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2.5 pl-10 pr-4 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 sm:text-sm"
          />
        </div>

        <div className="qros-tk-chips min-w-0 flex-1 !py-0.5" role="tablist" aria-label="Danh mục món">
          <button
            type="button"
            role="tab"
            aria-selected={filterCate === 'ALL'}
            onClick={() => setFilterCate('ALL')}
            className={`qros-tk-chip !min-h-[40px] ${filterCate === 'ALL' ? 'on' : ''}`}
          >
            <span>Tất cả</span>
          </button>
          {categories.map((cat) => {
            const active = String(filterCate) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterCate(String(cat.id))}
                className={`qros-tk-chip !min-h-[40px] ${active ? 'on' : ''}`}
              >
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
        </div>
      ) : filteredItems.length > 0 ? (
        viewMode === 'list' ? (
          <MenuListView
            items={filteredItems}
            selectMode={selectMode}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelectItem}
            onEdit={handleEditItem}
            onDuplicate={handleDuplicateItem}
            onToggleActive={handleToggleActive}
            onToggleAvailable={handleToggleAvailable}
            onDelete={handleDelete}
            detailLoadingId={detailLoadingId}
          />
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((it) => (
              <MenuCard
                key={it.id}
                item={it}
                selectMode={selectMode}
                selected={selectedIds.includes(it.id)}
                onToggleSelect={toggleSelectItem}
                onEdit={handleEditItem}
                onDuplicate={handleDuplicateItem}
                onToggleActive={handleToggleActive}
                onToggleAvailable={handleToggleAvailable}
                onDelete={() => handleDelete(it.id, it.version)}
                isEditing={detailLoadingId === it.id}
              />
            ))}
          </div>
        )
      ) : (
        <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            <UtensilsCrossed size={28} />
          </div>
          <p className="text-base font-extrabold text-[var(--qros-ink)]">
            Không tìm thấy món ăn phù hợp hoặc chưa có dữ liệu.
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
            Thử đổi từ khóa tìm kiếm, chọn danh mục khác hoặc thêm món ăn mới.
          </p>
        </div>
      )}

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemLabel="món"
        loading={loading}
        onPageChange={setCurrentPage}
      />

      <MenuBulkActionBar
        selectMode={selectMode}
        selectedCount={selectedIds.length}
        isBulkProcessing={isBulkProcessing}
        onMarkOutOfStock={() => runBulkAvailability(false)}
        onMarkAvailable={() => runBulkAvailability(true)}
        onHideSelected={runBulkHide}
        onCancelSelect={() => {
          setSelectMode(false);
          setSelectedIds([]);
        }}
        undoBanner={undoBanner}
        onUndo={handleUndoBulk}
        onDismissUndo={() => setUndoBanner(null)}
      />

      <MenuModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        categories={categories}
        formData={formData}
        setFormData={setFormData}
        preview={preview}
        isSubmitting={isSubmitting}
        initialFormData={initialFormData}
        selectedFile={selectedFile}
        errors={errors}
        setErrors={setErrors}
        isAiGenerating={isAiGenerating}
        onAiGenerate={handleAiGenerate}
        handleFileChange={(e) => {
          const f = e.target.files[0];
          if (f) {
            clearObjectPreview();
            const objectUrl = URL.createObjectURL(f);
            objectPreviewUrlRef.current = objectUrl;
            setSelectedFile(f);
            setPreview(objectUrl);
          }
        }}
      />
    </div>
  );
};

export default MenuManager;
