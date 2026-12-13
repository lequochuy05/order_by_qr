import React, { useState } from 'react';
import { Check, Package } from 'lucide-react';
import {
  CheckboxCard,
  FormError,
  FormLabel,
  ModalActions,
  ModalHeader,
  SharedModal,
  TextareaField,
  TextField,
} from '@shared/ui';
import { formatCurrency } from '@shared/lib';

const ComboModal = ({
  isOpen,
  onClose,
  onSubmit,
  menuItems,
  initialData,
  errors = {},
  setErrors,
}) => {
  const [formData, setFormData] = useState(
    initialData || {
      name: '',
      description: '',
      price: 0,
      active: true,
      available: true,
      displayOrder: 0,
      items: [],
    },
  );

  const isChanged = React.useMemo(() => {
    if (!initialData?.id) return true;

    if (formData.name !== initialData.name) return true;
    if ((formData.description || '') !== (initialData.description || '')) return true;
    if (Number(formData.price) !== Number(initialData.price)) return true;
    if (formData.active !== initialData.active) return true;
    if ((formData.available ?? true) !== (initialData.available ?? true)) return true;
    if (Number(formData.displayOrder || 0) !== Number(initialData.displayOrder || 0)) return true;

    if (formData.items.length !== initialData.items.length) return true;

    const sortedFormItems = [...formData.items].sort(
      (a, b) => Number(a.menuItemId) - Number(b.menuItemId),
    );
    const sortedInitialItems = [...initialData.items].sort(
      (a, b) => Number(a.menuItemId) - Number(b.menuItemId),
    );

    for (let i = 0; i < sortedFormItems.length; i++) {
      if (Number(sortedFormItems[i].menuItemId) !== Number(sortedInitialItems[i].menuItemId))
        return true;
      if (Number(sortedFormItems[i].quantity) !== Number(sortedInitialItems[i].quantity))
        return true;
    }

    return false;
  }, [formData, initialData]);

  const validateForm = () => {
    const newErrors = {};
    const name = formData.name?.trim() || '';
    const price = Number(formData.price);

    if (!name) {
      newErrors.name = 'Tên combo không được để trống';
    } else if (name.length < 2) {
      newErrors.name = 'Tên combo phải có ít nhất 2 ký tự';
    } else if (name.length > 100) {
      newErrors.name = 'Tên combo không được vượt quá 100 ký tự';
    }

    if (!Number.isFinite(price) || price < 1000) {
      newErrors.price = 'Giá combo phải tối thiểu 1.000 VND';
    }
    if (Number(formData.displayOrder) < 0) {
      newErrors.displayOrder = 'Thứ tự hiển thị không được âm';
    }
    if (formData.items.length < 2) newErrors.items = 'Vui lòng chọn ít nhất 2 món';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const calculateAutoPrice = (selectedItems) => {
    const total = selectedItems.reduce((sum, item) => {
      const menu = menuItems.find((m) => Number(m.id) === Number(item.menuItemId));
      return sum + (menu ? Number(menu.price) * Number(item.quantity || 1) : 0);
    }, 0);
    return Math.round(total * 0.9);
  };

  const handleToggleItem = (menuId) => {
    let newItems = [...formData.items];
    const index = newItems.findIndex((i) => Number(i.menuItemId) === Number(menuId));

    if (index > -1) newItems.splice(index, 1);
    else newItems.push({ menuItemId: menuId, quantity: 1 });

    // B-fix: only auto-calculate price when creating a new combo (no initialData.id).
    // When editing an existing combo the admin may have intentionally set a custom price —
    // silently overwriting it on every item toggle is confusing and destructive.
    const newPrice =
      !initialData?.id && formData.price === 0
        ? calculateAutoPrice(newItems)
        : Number(formData.price);

    setFormData({ ...formData, items: newItems, price: newPrice });
    if (errors.items) setErrors({ ...errors, items: null });
  };

  const handleUpdateQty = (menuId, qty) => {
    const quantity = Math.max(1, Number.parseInt(qty, 10) || 1);
    const newItems = formData.items.map((i) =>
      Number(i.menuItemId) === Number(menuId) ? { ...i, quantity } : i,
    );
    // B-fix: same guard — only auto-update price on qty changes if no custom price was set.
    const newPrice =
      !initialData?.id && formData.price === 0
        ? calculateAutoPrice(newItems)
        : Number(formData.price);
    setFormData({ ...formData, items: newItems, price: newPrice });
  };

  if (!isOpen) return null;

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-xl !p-0"
      ariaLabel={initialData?.id ? 'Chỉnh sửa combo' : 'Tạo combo'}
    >
      <ModalHeader
        title={initialData?.id ? 'Chỉnh Sửa Combo' : 'Tạo Combo Mới'}
        subtitle="Tiết kiệm hơn cho khách hàng"
        icon={Package}
        onClose={onClose}
      />

      <form
        id="comboForm"
        onSubmit={handleFormSubmit}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-white)] p-6 sm:p-7"
      >
        <TextField
          label="Tên Combo"
          required
          placeholder="Ví dụ: Combo Gia Đình, Combo Cuối Tuần..."
          maxLength={100}
          value={formData.name}
          onChange={(value) => {
            setFormData({ ...formData, name: value });
            if (errors.name) setErrors({ ...errors, name: null });
          }}
          error={errors.name}
        />

        <TextareaField
          label="Mô tả"
          rows={2}
          maxLength={500}
          placeholder="Mô tả ngắn gọn về combo..."
          value={formData.description || ''}
          onChange={(value) => setFormData({ ...formData, description: value })}
        />

        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <FormLabel required className="!mb-0">
              Thành phần Combo
            </FormLabel>
            <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              Chọn các món lẻ
            </span>
          </div>

          <div
            className={`divide-y divide-[var(--qros-line)] overflow-hidden rounded-[20px] border-2 transition-all ${
              errors.items
                ? 'border-[var(--qros-orange)] bg-[var(--qros-orange)]/5'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/40'
            }`}
          >
            <div className="custom-scrollbar max-h-60 overflow-y-auto divide-y divide-[var(--qros-line)]/70">
              {menuItems.map((m) => {
                const selected = formData.items.find((i) => Number(i.menuItemId) === Number(m.id));
                return (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between p-3.5 transition-colors ${
                      selected ? 'bg-[var(--qros-cream)]' : 'hover:bg-[var(--qros-white)]'
                    }`}
                  >
                    <label className="group flex flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={!!selected}
                        onChange={() => handleToggleItem(m.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                          selected
                            ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
                            : 'border-[var(--qros-line)] bg-[var(--qros-white)] group-hover:border-[var(--qros-forest)]'
                        }`}
                      >
                        {selected && <Check size={12} strokeWidth={3} />}
                      </span>
                      <div>
                        <p
                          className={`text-sm font-bold transition-colors ${
                            selected
                              ? 'text-[var(--qros-ink)]'
                              : 'text-[var(--qros-muted)] group-hover:text-[var(--qros-ink)]'
                          }`}
                        >
                          {m.name}
                        </p>
                        <p className="font-mono text-[11px] font-semibold text-[var(--qros-muted)]">
                          {formatCurrency(m.price)}
                        </p>
                      </div>
                    </label>
                    {selected && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          className="w-16 rounded-full border border-[var(--qros-forest)]/30 bg-[var(--qros-white)] px-2.5 py-1.5 text-center font-mono text-xs font-black text-[var(--qros-forest)] shadow-xs outline-none focus:border-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
                          value={selected.quantity}
                          onChange={(e) => handleUpdateQty(m.id, e.target.value)}
                        />
                        <span className="text-[11px] font-bold text-[var(--qros-muted)]">món</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <FormError message={errors.items} />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <TextField
            label="Giá Combo (Khuyến mãi)"
            required
            type="number"
            min="1000"
            suffix="VND"
            inputClassName="font-mono font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
            value={formData.price}
            onChange={(value) => {
              setFormData({ ...formData, price: parseInt(value, 10) || 0 });
              if (errors.price) setErrors({ ...errors, price: null });
            }}
            error={errors.price}
          />
          <TextField
            label="Thứ tự hiển thị"
            type="number"
            min="0"
            value={formData.displayOrder ?? 0}
            onChange={(value) => {
              setFormData({ ...formData, displayOrder: value });
              if (errors.displayOrder) setErrors({ ...errors, displayOrder: null });
            }}
            error={errors.displayOrder}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CheckboxCard
            checked={formData.active}
            onChange={(checked) => setFormData({ ...formData, active: checked })}
            label="Đang kinh doanh"
          />
          <CheckboxCard
            checked={formData.available ?? true}
            onChange={(checked) => setFormData({ ...formData, available: checked })}
            label="Còn hàng"
            tone="green"
          />
        </div>
      </form>

      <ModalActions
        onClose={onClose}
        formId="comboForm"
        submitLabel={initialData?.id ? 'Lưu thay đổi' : 'Tạo Combo'}
        disabled={!isChanged}
      />
    </SharedModal>
  );
};

export default ComboModal;
