import { useEffect, useRef, useState } from 'react';
import { categoryService, useCategoriesPageQuery } from '@entities/category';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useCrudModal } from '@shared/hooks/useCrudModal.js';
import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const EMPTY_CATEGORY_FORM = {
  id: null,
  version: null,
  name: '',
  img: '',
  description: '',
  active: true,
  displayOrder: 0,
};

const toCategoryFormData = (category = {}) => ({
  id: category.id || null,
  version: category.version ?? null,
  name: category.name || '',
  img: category.img || '',
  description: category.description || '',
  active: category.active ?? true,
  displayOrder: category.displayOrder ?? 0,
});

const toImageFormData = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return formData;
};

export const useCategoryManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('ALL');
  const [formData, setFormData] = useState(EMPTY_CATEGORY_FORM);
  const [initialFormData, setInitialFormData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [quickCreating, setQuickCreating] = useState(false);
  const [reorderingId, setReorderingId] = useState(null);
  const objectPreviewUrlRef = useRef(null);
  const pageSize = 24;

  const crud = useCrudModal();
  const editId = crud.editingItem;
  const { confirm } = useConfirmModal();
  const debouncedSearchTerm = useDebouncedValue(searchTerm);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(0);
  };

  const { data: pageData, isLoading: loading } = useCategoriesPageQuery({
    q: debouncedSearchTerm,
    page: currentPage,
    size: pageSize,
  });

  const categories = pageData?.content || [];
  const totalPages = pageData?.totalPages || 0;
  const totalElements = pageData?.totalElements || 0;

  const invalidateCategories = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });

  const clearObjectPreview = () => {
    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
      objectPreviewUrlRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (objectPreviewUrlRef.current) {
        URL.revokeObjectURL(objectPreviewUrlRef.current);
      }
    },
    [],
  );

  const closeModal = () => {
    clearObjectPreview();
    crud.close();
    setSelectedFile(null);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Tên danh mục không được để trống';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Tên danh mục phải có ít nhất 2 ký tự';
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Tên danh mục không được vượt quá 50 ký tự';
    }

    if ((formData.description || '').length > 500) {
      newErrors.description = 'Mô tả không được vượt quá 500 ký tự';
    }

    if (Number(formData.displayOrder) < 0) {
      newErrors.displayOrder = 'Thứ tự hiển thị không được âm';
    }

    crud.setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (crud.isSubmitting) return;
    crud.setSubmitting(true);
    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        img: formData.img || null,
        description: formData.description?.trim() || null,
        active: formData.active ?? true,
        displayOrder: Number(formData.displayOrder) || 0,
      };

      const result = editId
        ? await categoryService.update(editId, payload)
        : await categoryService.create(payload);

      if (selectedFile) {
        const uploadVersion = result?.version ?? formData.version;
        try {
          await categoryService.uploadImage(
            result?.id || editId,
            uploadVersion,
            toImageFormData(selectedFile),
          );
        } catch {
          setFormData((prev) => ({
            ...prev,
            id: result?.id || editId,
            version: result?.version ?? prev.version,
          }));
          if (!editId && result?.id) {
            crud.setEditingItem(result.id);
          }
          invalidateCategories();
          showErrorToast('Đã lưu danh mục, nhưng chưa tải được ảnh. Vui lòng cập nhật ảnh lại.');
          return;
        }
      }

      closeModal();
      invalidateCategories();
      showSuccessToast(editId ? 'Cập nhật danh mục thành công!' : 'Thêm mới danh mục thành công!');
    } catch (err) {
      const errorMsg = err.message || '';
      if (
        err?.code === 'CATEGORY_NAME_EXISTS' ||
        errorMsg.toLowerCase().includes('category name already exists')
      ) {
        crud.setFormErrors((current) => ({ ...current, name: 'Tên danh mục này đã tồn tại' }));
      } else {
        showErrorToast(err);
      }
    } finally {
      crud.setSubmitting(false);
    }
  };

  const handleDelete = async (id, version) => {
    if (crud.deletingId) return;
    const confirmed = await confirm(
      'Xóa danh mục',
      'Bạn có chắc chắn muốn xóa danh mục này? Hành động này không thể hoàn tác.',
    );
    if (!confirmed) return;

    crud.setDeletingId(id);
    try {
      await categoryService.delete(id, version);
      showSuccessToast('Đã xóa danh mục thành công!');
      invalidateCategories();
    } catch (err) {
      showErrorToast(err);
    } finally {
      crud.setDeletingId(null);
    }
  };

  const openModal = async (cat = null) => {
    clearObjectPreview();
    if (cat) {
      setDetailLoadingId(cat.id);
      try {
        const freshCat = await categoryService.getById(cat.id);
        const categoryFormData = toCategoryFormData(freshCat);
        setFormData(categoryFormData);
        setInitialFormData(categoryFormData);
        setPreview(freshCat.img || '');
        setSelectedFile(null);
        crud.openEdit(freshCat.id);
      } catch (err) {
        showErrorToast(err);
      } finally {
        setDetailLoadingId(null);
      }
    } else {
      setFormData(EMPTY_CATEGORY_FORM);
      setInitialFormData(null);
      setPreview('');
      setSelectedFile(null);
      crud.openCreate();
    }
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      clearObjectPreview();
      const objectUrl = URL.createObjectURL(f);
      objectPreviewUrlRef.current = objectUrl;
      setSelectedFile(f);
      setPreview(objectUrl);
    }
  };

  const resetFilters = () => {
    handleSearchChange('');
    setVisibilityFilter('ALL');
  };

  const handleQuickCreate = async (rawName) => {
    const trimmed = String(rawName || '').trim();
    if (!trimmed) {
      showErrorToast('Tên danh mục không được để trống');
      return false;
    }
    if (trimmed.length < 2 || trimmed.length > 50) {
      showErrorToast('Tên danh mục phải từ 2 đến 50 ký tự');
      return false;
    }
    if (quickCreating) return false;
    setQuickCreating(true);
    try {
      const nextOrder =
        categories.reduce((max, c) => Math.max(max, Number(c.displayOrder) || 0), 0) + 1;
      await categoryService.create({
        name: trimmed,
        description: null,
        img: null,
        active: true,
        displayOrder: nextOrder,
      });
      invalidateCategories();
      showSuccessToast(`Đã thêm danh mục "${trimmed}"`);
      return true;
    } catch (err) {
      showErrorToast(err);
      return false;
    } finally {
      setQuickCreating(false);
    }
  };

  const handleToggleActive = async (cat) => {
    if (detailLoadingId) return;
    setDetailLoadingId(cat.id);
    try {
      const detail = await categoryService.getById(cat.id);
      const nextActive = detail.active === false;
      await categoryService.update(cat.id, {
        ...toCategoryFormData(detail),
        active: nextActive,
      });
      invalidateCategories();
      showSuccessToast(nextActive ? 'Đã hiện danh mục' : 'Đã ẩn danh mục');
    } catch (err) {
      showErrorToast(err);
    } finally {
      setDetailLoadingId(null);
    }
  };

  const handleMoveOrder = async (list, index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length || reorderingId) return;
    const currentCat = list[index];
    const swapCat = list[targetIndex];
    setReorderingId(currentCat.id);
    try {
      const [detailA, detailB] = await Promise.all([
        categoryService.getById(currentCat.id),
        categoryService.getById(swapCat.id),
      ]);
      const orderA = Number(detailA.displayOrder ?? index);
      const orderB = Number(detailB.displayOrder ?? targetIndex);
      const nextOrderForA = orderA === orderB ? targetIndex : orderB;
      const nextOrderForB = orderA === orderB ? index : orderA;

      await Promise.all([
        categoryService.update(detailA.id, {
          ...toCategoryFormData(detailA),
          displayOrder: nextOrderForA,
        }),
        categoryService.update(detailB.id, {
          ...toCategoryFormData(detailB),
          displayOrder: nextOrderForB,
        }),
      ]);
      invalidateCategories();
    } catch (err) {
      showErrorToast(err);
    } finally {
      setReorderingId(null);
    }
  };

  const activeCount = categories.filter((c) => c.active !== false).length;
  const hiddenCount = categories.filter((c) => c.active === false).length;
  const totalItemsInView = categories.reduce((sum, c) => sum + Number(c.itemCount ?? 0), 0);
  const hasActiveFilter = Boolean(searchTerm.trim()) || visibilityFilter !== 'ALL';
  const visibleCategories = categories.filter((c) => {
    if (visibilityFilter === 'ACTIVE') return c.active !== false;
    if (visibilityFilter === 'HIDDEN') return c.active === false;
    return true;
  });

  return {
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
  };
};
