import SaveButton from '../SaveButton.jsx';

const ModalActions = ({
  onClose,
  formId,
  submitLabel = 'Lưu',
  submittingLabel = 'Đang lưu...',
  cancelLabel = 'Hủy bỏ',
  isSubmitting = false,
  disabled = false,
  className = '',
}) => (
  <div
    className={`flex shrink-0 items-center justify-end gap-3 border-t border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-3.5 transition-colors sm:px-7 sm:py-4 ${className}`}
  >
    <button
      type="button"
      onClick={onClose}
      disabled={isSubmitting}
      className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 text-sm font-extrabold text-[var(--qros-muted)] shadow-xs transition-all hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:min-w-[120px]"
    >
      {cancelLabel}
    </button>
    <SaveButton
      form={formId}
      type="submit"
      saving={isSubmitting}
      disabled={disabled}
      label={submitLabel}
      savingLabel={submittingLabel}
      className="flex-[1.5] px-6 sm:flex-none sm:min-w-[156px]"
    />
  </div>
);

export default ModalActions;
