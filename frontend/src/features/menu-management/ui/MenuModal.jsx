import React from 'react';
import { Loader2, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  CheckboxCard,
  FormLabel,
  ImageUploadField,
  ModalActions,
  ModalHeader,
  SelectField,
  SharedModal,
  TextareaField,
  TextField,
} from '@shared/ui';
import MenuOptionsEditor from './MenuOptionsEditor.jsx';

const MenuItemModal = ({
  isOpen,
  onClose,
  onSubmit,
  categories,
  formData,
  setFormData,
  preview,
  handleFileChange,
  isSubmitting,
  initialFormData,
  selectedFile,
  errors = {},
  setErrors,
  isAiGenerating = false,
  onAiGenerate,
}) => {
  const isChanged = React.useMemo(() => {
    if (!initialFormData) return true;
    if (selectedFile) return true;

    if (formData.name !== initialFormData.name) return true;
    if ((formData.description || '') !== (initialFormData.description || '')) return true;
    if (Number(formData.price) !== Number(initialFormData.price)) return true;
    if (Number(formData.categoryId) !== Number(initialFormData.categoryId)) return true;
    if ((formData.active ?? true) !== (initialFormData.active ?? true)) return true;
    if ((formData.available ?? true) !== (initialFormData.available ?? true)) return true;
    if (Number(formData.displayOrder || 0) !== Number(initialFormData.displayOrder || 0))
      return true;

    // Deep compare itemOptions
    return JSON.stringify(formData.itemOptions) !== JSON.stringify(initialFormData.itemOptions);
  }, [formData, initialFormData, selectedFile]);

  if (!isOpen) return null;

  const addOption = () => {
    const newOption = { name: '', required: false, maxSelection: 1, optionValues: [] };
    setFormData({ ...formData, itemOptions: [...formData.itemOptions, newOption] });
  };

  const removeOption = (index) => {
    const newOptions = formData.itemOptions.filter((_, i) => i !== index);
    setFormData({ ...formData, itemOptions: newOptions });
  };

  const updateOption = (index, field, value) => {
    const newOptions = [...formData.itemOptions];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, itemOptions: newOptions });

    const errorKey = `option_${index}_${field}`;
    if (errors[errorKey]) {
      const newErrors = { ...errors };
      delete newErrors[errorKey];
      setErrors(newErrors);
    }
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name?.trim()) {
      newErrors.name = 'Tên món ăn không được để trống';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Tên món ăn phải có ít nhất 2 ký tự';
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Tên món ăn không được vượt quá 50 ký tự';
    }

    if (!String(formData.price || '').trim()) {
      newErrors.price = 'Giá món không được để trống';
    } else if (Number(formData.price) < 1000) {
      newErrors.price = 'Giá món tối thiểu là 1.000 VND';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Vui lòng chọn danh mục';
    }

    if (Number(formData.displayOrder) < 0) {
      newErrors.displayOrder = 'Thứ tự hiển thị không được âm';
    }

    // Validate Item Options
    if (formData.itemOptions && formData.itemOptions.length > 0) {
      // D-fix: check for duplicate option group names
      const optionNames = formData.itemOptions
        .map((o) => o.name?.trim().toLowerCase())
        .filter(Boolean);
      const dupOptNames = optionNames.filter((n, i) => optionNames.indexOf(n) !== i);

      formData.itemOptions.forEach((opt, optIdx) => {
        if (!opt.name?.trim()) {
          newErrors[`option_${optIdx}_name`] = 'Tên nhóm không được để trống';
        } else if (dupOptNames.includes(opt.name.trim().toLowerCase())) {
          // D-fix: duplicate option group name
          newErrors[`option_${optIdx}_name`] = 'Tên nhóm bị trùng với nhóm khác';
        }
        if (opt.maxSelection < 1) {
          newErrors[`option_${optIdx}_max`] = 'Chọn tối đa phải ít nhất là 1';
        } else if (
          opt.optionValues &&
          opt.optionValues.length > 0 &&
          opt.maxSelection > opt.optionValues.length
        ) {
          // D-fix: maxSelection exceeds available choices
          newErrors[`option_${optIdx}_max`] =
            `Chọn tối đa không được vượt quá số lựa chọn (${opt.optionValues.length})`;
        }

        if (opt.optionValues && opt.optionValues.length > 0) {
          // D-fix: check for duplicate value names within the same group
          const valNames = opt.optionValues
            .map((v) => v.name?.trim().toLowerCase())
            .filter(Boolean);
          const dupValNames = valNames.filter((n, i) => valNames.indexOf(n) !== i);

          opt.optionValues.forEach((val, valIdx) => {
            if (!val.name?.trim()) {
              newErrors[`option_${optIdx}_val_${valIdx}_name`] = 'Tên giá trị không được để trống';
            } else if (dupValNames.includes(val.name.trim().toLowerCase())) {
              newErrors[`option_${optIdx}_val_${valIdx}_name`] = 'Tên giá trị bị trùng';
            }
            // D-fix: extra price cannot be negative
            if (Number(val.extraPrice) < 0) {
              newErrors[`option_${optIdx}_val_${valIdx}_extraPrice`] = 'Giá thêm không được âm';
            }
          });
        } else {
          newErrors[`option_${optIdx}_values`] = 'Nhóm này cần ít nhất 1 lựa chọn';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLocalSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(e);
    }
  };

  const addValue = (optIndex) => {
    const newValue = { name: '', extraPrice: 0 };
    const newOptions = [...formData.itemOptions];
    newOptions[optIndex].optionValues = [...newOptions[optIndex].optionValues, newValue];
    setFormData({ ...formData, itemOptions: newOptions });

    if (errors[`option_${optIndex}_values`]) {
      const newErrors = { ...errors };
      delete newErrors[`option_${optIndex}_values`];
      setErrors(newErrors);
    }
  };

  const removeValue = (optIndex, valIndex) => {
    const newOptions = [...formData.itemOptions];
    newOptions[optIndex].optionValues = newOptions[optIndex].optionValues.filter(
      (_, i) => i !== valIndex,
    );
    setFormData({ ...formData, itemOptions: newOptions });
  };

  const updateValue = (optIndex, valIndex, field, value) => {
    const newOptions = [...formData.itemOptions];
    newOptions[optIndex].optionValues[valIndex] = {
      ...newOptions[optIndex].optionValues[valIndex],
      [field]: value,
    };
    setFormData({ ...formData, itemOptions: newOptions });

    // Xóa lỗi tương ứng khi người dùng nhập liệu
    const errorKey = `option_${optIndex}_val_${valIndex}_${field}`;
    if (errors[errorKey]) {
      const newErrors = { ...errors };
      delete newErrors[errorKey];
      setErrors(newErrors);
    }
  };

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-2xl !p-0"
      ariaLabel={formData.id ? 'Sửa món ăn' : 'Thêm món ăn'}
    >
      <ModalHeader
        title={formData.id ? 'Sửa Món Ăn' : 'Thêm Món Mới'}
        subtitle="Thông tin thực đơn"
        icon={UtensilsCrossed}
        onClose={onClose}
        disabled={isSubmitting}
      />

      <form
        id="menuForm"
        onSubmit={handleLocalSubmit}
        className="custom-scrollbar flex-1 space-y-6 overflow-y-auto bg-[var(--qros-white)] p-6 sm:p-7"
      >
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          <div className="space-y-5">
            <TextField
              label="Tên món ăn"
              required
              placeholder="Ví dụ: Trà sữa thái xanh"
              maxLength={50}
              value={formData.name}
              onChange={(value) => {
                setFormData({ ...formData, name: value });
                if (errors.name) setErrors({ ...errors, name: null });
              }}
              error={errors.name}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Giá bán"
                required
                type="number"
                min="0"
                placeholder="0"
                suffix="VND"
                inputClassName="font-mono font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
                value={formData.price}
                onChange={(value) => {
                  setFormData({ ...formData, price: value });
                  if (errors.price) setErrors({ ...errors, price: null });
                }}
                error={errors.price}
              />
              <SelectField
                label="Danh mục"
                required
                value={formData.categoryId}
                onChange={(value) => {
                  setFormData({ ...formData, categoryId: value });
                  if (errors.categoryId) setErrors({ ...errors, categoryId: null });
                }}
                error={errors.categoryId}
              >
                <option value="" disabled>
                  Chọn...
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </SelectField>
            </div>
          </div>

          <ImageUploadField
            label="Hình ảnh đại diện"
            preview={preview}
            onChange={handleFileChange}
            inputId="menu-item-image"
            helperText="Click để tải ảnh"
            changeLabel="Đổi ảnh khác"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <FormLabel className="!mb-0">Mô tả món ăn</FormLabel>
            {onAiGenerate && formData.name && (
              <button
                type="button"
                onClick={onAiGenerate}
                disabled={isAiGenerating || !formData.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-cream)] px-3.5 py-1.5 text-[11px] font-extrabold text-[var(--qros-forest)] transition-all hover:border-[var(--qros-forest)]/50 hover:bg-[var(--qros-lime)]/30 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[var(--qros-lime)]"
              >
                {isAiGenerating ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Sparkles size={12} className="text-[var(--qros-orange)]" />
                )}
                {isAiGenerating ? 'Đang tạo...' : 'AI tạo mô tả'}
              </button>
            )}
          </div>
          <TextareaField
            rows={3}
            maxLength={500}
            placeholder="Mô tả ngắn gọn về món ăn..."
            value={formData.description || ''}
            onChange={(value) => setFormData({ ...formData, description: value })}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <TextField
              label="Thứ tự"
              type="number"
              min="0"
              value={formData.displayOrder ?? 0}
              onChange={(value) => {
                setFormData({ ...formData, displayOrder: value });
                if (errors.displayOrder) setErrors({ ...errors, displayOrder: null });
              }}
              error={errors.displayOrder}
            />
            <div className="flex items-end">
              <CheckboxCard
                checked={formData.active ?? true}
                onChange={(checked) => setFormData({ ...formData, active: checked })}
                label="Kinh doanh"
              />
            </div>
            <div className="flex items-end">
              <CheckboxCard
                checked={formData.available ?? true}
                onChange={(checked) => setFormData({ ...formData, available: checked })}
                label="Còn hàng"
                tone="green"
              />
            </div>
          </div>
        </div>

        <MenuOptionsEditor
          itemOptions={formData.itemOptions}
          errors={errors}
          onAddOption={addOption}
          onRemoveOption={removeOption}
          onUpdateOption={updateOption}
          onAddValue={addValue}
          onRemoveValue={removeValue}
          onUpdateValue={updateValue}
        />
      </form>

      <ModalActions
        onClose={onClose}
        formId="menuForm"
        submitLabel={formData.id ? 'Lưu thay đổi' : 'Tạo món ăn'}
        submittingLabel="Đang đồng bộ..."
        isSubmitting={isSubmitting}
        disabled={!isChanged}
      />
    </SharedModal>
  );
};

export default MenuItemModal;
