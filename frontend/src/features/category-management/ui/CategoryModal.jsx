import React from 'react';
import { ImageIcon, Layers, Upload } from 'lucide-react';
import {
  CheckboxCard,
  FormLabel,
  ModalActions,
  ModalHeader,
  SharedModal,
  TextareaField,
  TextField,
} from '@shared/ui';

const CategoryModal = ({
  isOpen,
  onClose,
  onSubmit,
  editId,
  formData,
  setFormData,
  preview,
  handleFileChange,
  isSubmitting,
  initialFormData,
  selectedFile,
  errors = {},
  setErrors,
}) => {
  const isChanged = React.useMemo(() => {
    if (!editId) return true;
    if (selectedFile) return true;

    return (
      formData.name !== initialFormData?.name ||
      (formData.description || '') !== (initialFormData?.description || '') ||
      (formData.active ?? true) !== (initialFormData?.active ?? true) ||
      Number(formData.displayOrder || 0) !== Number(initialFormData?.displayOrder || 0)
    );
  }, [editId, formData, initialFormData, selectedFile]);

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  if (!isOpen) return null;

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-lg !p-0"
      ariaLabel={editId ? 'Sửa danh mục' : 'Thêm danh mục'}
    >
      <ModalHeader
        title={editId ? 'Sửa Danh Mục' : 'Thêm Danh Mục'}
        subtitle="Tổ chức thực đơn"
        icon={Layers}
        onClose={onClose}
        disabled={isSubmitting}
      />

      <form
        id="categoryForm"
        onSubmit={onSubmit}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-white)] p-6 sm:p-7"
      >
        <TextField
          label="Tên danh mục"
          required
          value={formData.name}
          onChange={(value) => updateField('name', value)}
          error={errors.name}
          placeholder="Ví dụ: Đồ uống, Món khai vị..."
        />

        <TextareaField
          label="Mô tả"
          rows={3}
          maxLength={500}
          value={formData.description || ''}
          onChange={(value) => updateField('description', value)}
          error={errors.description}
          placeholder="Mô tả ngắn về nhóm món trong danh mục..."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Thứ tự hiển thị"
            type="number"
            min="0"
            value={formData.displayOrder ?? 0}
            onChange={(value) => updateField('displayOrder', value)}
            error={errors.displayOrder}
          />

          <div>
            <FormLabel>Trạng thái</FormLabel>
            <CheckboxCard
              tone="green"
              checked={formData.active ?? true}
              onChange={(checked) => updateField('active', checked)}
              label="Hiển thị danh mục"
            />
          </div>
        </div>

        <div>
          <FormLabel>Hình ảnh</FormLabel>
          <div
            className={`group relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-[20px] border-2 border-dashed p-2 text-center transition-all duration-300 ${
              preview
                ? 'border-[var(--qros-forest)]/45 bg-[var(--qros-cream)]/60'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/50 hover:border-[var(--qros-forest)]/50 hover:bg-[var(--qros-cream)]'
            }`}
          >
            {preview ? (
              <img
                src={preview}
                className="h-full w-full rounded-[14px] object-cover shadow-xs"
                alt="Preview"
              />
            ) : (
              <div className="flex flex-col items-center space-y-2.5 py-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] shadow-xs transition-transform duration-300 group-hover:scale-110 dark:text-[var(--qros-lime)]">
                  <ImageIcon size={22} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-[var(--qros-ink)]">Tải ảnh lên</p>
                  <p className="text-[11px] font-medium text-[var(--qros-muted)]">
                    Click để tải ảnh lên (Max 5MB)
                  </p>
                </div>
              </div>
            )}
            <input
              type="file"
              id="category-image"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            <label
              htmlFor="category-image"
              className="absolute inset-0 flex cursor-pointer items-center justify-center bg-[var(--qros-forest)]/55 opacity-0 backdrop-blur-[2px] transition-all duration-200 group-hover:opacity-100"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2 text-xs font-extrabold text-[var(--qros-forest-ink)] shadow-lg transition-transform hover:scale-105 active:scale-95">
                <Upload size={14} className="text-[var(--qros-orange)]" />
                {preview ? 'Thay đổi' : 'Chọn tệp ảnh'}
              </span>
            </label>
          </div>
        </div>
      </form>

      <ModalActions
        onClose={onClose}
        formId="categoryForm"
        submitLabel={editId ? 'Lưu thay đổi' : 'Tạo danh mục'}
        isSubmitting={isSubmitting}
        disabled={!isChanged}
      />
    </SharedModal>
  );
};

export default CategoryModal;
