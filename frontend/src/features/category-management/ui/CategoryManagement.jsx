import { useState } from 'react';
import { Layers, Loader2, Plus, Search, X } from 'lucide-react';
import { formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { EmptyState, PaginationControls } from '@shared/ui';
import { useCategoryManagement } from '../model/useCategoryManagement.js';
import CategoryCard from './CategoryCard.jsx';
import CategoryModal from './CategoryModal.jsx';

const CategoryManager = () => {
  const { isEn } = useTranslation('common');
  const [quickName, setQuickName] = useState('');
  const {
    searchTerm,
    visibilityFilter,
    setVisibilityFilter,
    formData,
    setFormData,
    initialFormData,
    selectedFile,
    preview,
    currentPage,
    setCurrentPage,
    detailLoadingId,
    quickCreating,
    reorderingId,
    crud,
    editId,
    loading,
    categories,
    visibleCategories,
    totalPages,
    totalElements,
    activeCount,
    hiddenCount,
    totalItemsInView,
    hasActiveFilter,
    handleSearchChange,
    resetFilters,
    handleQuickCreate,
    handleToggleActive,
    handleMoveOrder,
    handleSubmit,
    handleDelete,
    openModal,
    closeModal,
    handleFileChange,
  } = useCategoryManagement();

  const onQuickSubmit = async (e) => {
    e.preventDefault();
    const ok = await handleQuickCreate(quickName);
    if (ok) {
      setQuickName('');
    }
  };

  const canReorder = !searchTerm.trim() && visibilityFilter === 'ALL';

  const filterChips = [
    { id: 'ALL', label: isEn ? 'All' : 'Tất cả', count: categories.length },
    { id: 'ACTIVE', label: isEn ? 'Visible' : 'Hiện', count: activeCount },
    { id: 'HIDDEN', label: isEn ? 'Hidden' : 'Đang ẩn', count: hiddenCount },
  ];

  return (
    <div className="w-full min-w-0 space-y-3.5 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Desktop Header */}
      <section className="qros-admin-tray qros-tk-ph !hidden sm:!flex">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">{isEn ? 'Menu taxonomy' : 'Tổ chức thực đơn'}</p>
          <h1>{isEn ? 'Categories' : 'Quản lý danh mục'}</h1>
        </div>
        <p className="text-xs font-bold text-[var(--qros-muted)]">
          {formatNumber(totalElements)} danh mục · {formatNumber(activeCount)} hiện ·{' '}
          {formatNumber(hiddenCount)} ẩn · {formatNumber(totalItemsInView)} món
        </p>
      </section>

      {/* Mobile top summary + Thêm chi tiết button */}
      <div className="flex items-center justify-between gap-2 px-0.5 sm:hidden">
        <p className="min-w-0 truncate text-xs font-bold text-[var(--qros-muted)]">
          {formatNumber(totalElements)} danh mục · {formatNumber(activeCount)} hiện ·{' '}
          {formatNumber(hiddenCount)} ẩn · {formatNumber(totalItemsInView)} món
        </p>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[var(--qros-orange)] px-3 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-xs transition active:scale-95"
        >
          <Plus size={13} strokeWidth={2.5} />
          <span>{isEn ? 'Details' : 'Thêm chi tiết'}</span>
        </button>
      </div>

      {/* Quick-Add Inline Bar */}
      <form
        onSubmit={onQuickSubmit}
        className="flex items-center gap-2 rounded-[22px] border border-dashed border-[var(--qros-orange)]/45 bg-[var(--qros-white)] p-2.5 shadow-xs sm:gap-3 sm:px-4 sm:py-3"
      >
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-orange)] text-white shadow-xs sm:flex">
          <Plus size={18} strokeWidth={2.5} />
        </span>

        <input
          type="text"
          value={quickName}
          onChange={(e) => setQuickName(e.target.value)}
          placeholder={
            isEn ? 'Type new category name...' : 'Gõ tên danh mục mới rồi bấm Thêm'
          }
          aria-label={isEn ? 'New category name' : 'Tên danh mục mới'}
          className="min-w-0 flex-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/55 px-4 py-2.5 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:bg-[var(--qros-white)] sm:text-sm"
        />

        <button
          type="submit"
          disabled={quickCreating}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-orange)] px-5 text-xs font-extrabold uppercase tracking-wide text-white shadow-xs transition hover:brightness-110 active:scale-95 disabled:opacity-55 sm:px-6"
        >
          {quickCreating ? <Loader2 size={15} className="animate-spin" /> : isEn ? 'ADD' : 'THÊM'}
        </button>

        <button
          type="button"
          onClick={() => openModal()}
          className="hidden h-10 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] sm:inline-flex"
        >
          {isEn ? 'Add details' : 'Thêm chi tiết'}
        </button>
      </form>

      {/* Filter Chips + Desktop Search */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="qros-tk-chips min-w-0 !py-0.5"
          role="tablist"
          aria-label={isEn ? 'Filter categories' : 'Lọc danh mục'}
        >
          {filterChips.map((chip) => {
            const active = visibilityFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVisibilityFilter(chip.id)}
                className={`qros-tk-chip !min-h-[38px] ${active ? 'on' : ''}`}
              >
                <span>{chip.label}</span>
                <em>{formatNumber(chip.count)}</em>
              </button>
            );
          })}
        </div>

        <div className="relative hidden w-64 shrink-0 sm:block">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder={isEn ? 'Search categories' : 'Tìm danh mục'}
            aria-label={isEn ? 'Search categories' : 'Tìm danh mục'}
            className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2 pl-9 pr-8 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label={isEn ? 'Clear search' : 'Xóa tìm kiếm'}
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--qros-muted)] hover:bg-[var(--qros-cream)]"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Unified Category Table/List */}
      {loading ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
        </div>
      ) : visibleCategories.length > 0 ? (
        <div className="overflow-hidden rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] divide-y divide-[var(--qros-line)]/75 shadow-[0_4px_14px_rgba(23,72,42,0.04)]">
          {visibleCategories.map((cat, idx) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              index={idx}
              canMoveUp={canReorder && idx > 0}
              canMoveDown={canReorder && idx < visibleCategories.length - 1}
              isReordering={reorderingId === cat.id}
              isEditing={detailLoadingId === cat.id}
              onMoveUp={() => handleMoveOrder(visibleCategories, idx, -1)}
              onMoveDown={() => handleMoveOrder(visibleCategories, idx, 1)}
              onToggleActive={handleToggleActive}
              onEdit={(c) => openModal(c)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Layers}
          message={
            hasActiveFilter
              ? isEn
                ? 'No categories match the current filter.'
                : 'Không có danh mục nào khớp với bộ lọc hiện tại.'
              : isEn
                ? 'No categories yet.'
                : 'Chưa có danh mục nào.'
          }
          actionLabel={hasActiveFilter ? (isEn ? 'Clear filter' : 'Xóa bộ lọc') : undefined}
          onAction={hasActiveFilter ? resetFilters : undefined}
        />
      )}

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemLabel={isEn ? 'categories' : 'danh mục'}
        loading={loading}
        onPageChange={setCurrentPage}
      />

      <CategoryModal
        isOpen={crud.isOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        formData={formData}
        setFormData={setFormData}
        preview={preview}
        selectedFile={selectedFile}
        initialFormData={initialFormData}
        isSubmitting={crud.isSubmitting}
        errors={crud.formErrors}
        setErrors={crud.setFormErrors}
        handleFileChange={handleFileChange}
        editId={editId}
      />
    </div>
  );
};

export default CategoryManager;
