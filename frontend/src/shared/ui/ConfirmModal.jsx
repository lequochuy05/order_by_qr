import { AlertTriangle, Check, Loader2, Trash2, X } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';
import SharedModal from './SharedModal.jsx';

const DELETE_TITLE_PATTERN = /(xóa|xoá|delete|remove)/i;
const DANGER_PATTERN = /(xóa|xoá|hủy|huỷ|delete|remove|danger|warning)/i;

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  variant,
  loading = false,
}) => {
  const { isEn } = useTranslation('common');
  const resolvedTitle = title || (isEn ? 'Confirmation' : 'Xác nhận');
  const isDeleteAction = DELETE_TITLE_PATTERN.test(resolvedTitle);
  const isDanger = variant
    ? variant === 'danger'
    : DANGER_PATTERN.test(`${resolvedTitle} ${message || ''}`);

  const resolvedConfirmText =
    confirmText ||
    (isDeleteAction ? (isEn ? 'Delete' : 'Xóa ngay') : isEn ? 'Confirm' : 'Xác nhận');
  const resolvedCancelText = cancelText || (isEn ? 'Cancel' : 'Hủy bỏ');
  const loadingText = isEn ? 'Processing...' : 'Đang xử lý...';
  const badgeLabel = isDeleteAction
    ? isEn
      ? 'Irreversible action'
      : 'Thao tác không thể hoàn tác'
    : isDanger
      ? isEn
        ? 'Action confirmation'
        : 'Xác nhận thao tác'
      : isEn
        ? 'Please confirm'
        : 'Xác nhận thực hiện';

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      ariaLabel={resolvedTitle}
      className="max-w-md !w-[calc(100vw-1rem)] !rounded-[28px] !p-0 sm:!w-full"
      backdropClassName="bg-[var(--qros-backdrop)] backdrop-blur-sm"
    >
      <div
        className={`h-2 w-full ${
          isDanger ? 'bg-[var(--qros-orange)]' : 'bg-[var(--qros-forest)]'
        }`}
      />

      <div className="relative bg-[var(--qros-cream)] px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label={isEn ? 'Close' : 'Đóng'}
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition-all hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3.5 flex h-14 w-14 items-center justify-center rounded-[20px] border shadow-sm sm:h-16 sm:w-16 ${
              isDanger
                ? 'border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)]'
                : 'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 text-[var(--qros-forest-ink)]'
            }`}
          >
            {isDeleteAction ? (
              <Trash2 size={26} strokeWidth={2.2} />
            ) : isDanger ? (
              <AlertTriangle size={26} strokeWidth={2.2} />
            ) : (
              <Check size={28} strokeWidth={2.5} />
            )}
          </div>

          <span
            className={`mb-2 inline-flex items-center rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] ${
              isDanger
                ? 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
                : 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
            }`}
          >
            {badgeLabel}
          </span>

          <h3 className="qros-admin-head text-2xl text-[var(--qros-ink)]">
            {resolvedTitle}
          </h3>

          {message && (
            <div className="mt-4 w-full rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-3.5 text-sm font-semibold leading-relaxed whitespace-pre-line text-[var(--qros-ink)] shadow-sm">
              {message}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-sm font-extrabold text-[var(--qros-muted)] shadow-xs transition-all hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resolvedCancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
              isDanger
                ? 'h-11 bg-[var(--qros-orange)] text-sm font-extrabold text-white shadow-sm hover:brightness-95'
                : 'qros-admin-btn-pri !min-h-[44px] !text-sm'
            }`}
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isDeleteAction ? (
              <Trash2 size={16} />
            ) : (
              <Check size={16} />
            )}
            <span>{loading ? loadingText : resolvedConfirmText}</span>
          </button>
        </div>
      </div>
    </SharedModal>
  );
};

export default ConfirmModal;
