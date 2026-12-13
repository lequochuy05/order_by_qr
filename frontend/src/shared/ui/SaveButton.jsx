import { createElement } from 'react';
import { Loader2, Save } from 'lucide-react';

const SIZE_CLASSES = {
  md: '!min-h-[44px] !px-5 !text-sm',
  lg: 'min-h-[52px] px-7',
};

const SaveButton = ({
  type = 'button',
  form,
  onClick,
  saving = false,
  disabled = false,
  size = 'md',
  label = 'Lưu thay đổi',
  savingLabel = 'Đang lưu...',
  icon = Save,
  className = '',
}) => (
  <button
    type={type}
    form={form}
    onClick={onClick}
    disabled={saving || disabled}
    className={`qros-admin-btn-pri inline-flex items-center justify-center gap-2 !rounded-full text-white transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
  >
    {saving ? <Loader2 className="animate-spin" size={17} /> : createElement(icon, { size: 17 })}
    {saving ? savingLabel : label}
  </button>
);

export default SaveButton;
