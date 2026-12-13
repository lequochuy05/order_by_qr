import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import SharedModal from './SharedModal.jsx';

const StatusModal = ({ isOpen, onClose, type = 'success', title, message }) => {
  const isSuccess = type === 'success';
  const resolvedTitle = title || (isSuccess ? 'Thành công' : 'Thất bại');

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={resolvedTitle}
      className="max-w-md !w-[calc(100vw-1rem)] !rounded-[28px] !p-0 sm:!w-full"
      backdropClassName="bg-[var(--qros-backdrop)] backdrop-blur-sm"
    >
      <div
        className={`h-2 w-full ${
          isSuccess ? 'bg-[var(--qros-forest)]' : 'bg-[var(--qros-orange)]'
        }`}
      />

      <div className="relative bg-[var(--qros-cream)] px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition-all hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-95"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3.5 flex h-16 w-16 items-center justify-center rounded-[20px] border shadow-sm ${
              isSuccess
                ? 'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 text-[var(--qros-forest-ink)]'
                : 'border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)]'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 size={28} strokeWidth={2.2} />
            ) : (
              <AlertCircle size={28} strokeWidth={2.2} />
            )}
          </div>

          <span
            className={`mb-2 inline-flex items-center rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] ${
              isSuccess
                ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]'
            }`}
          >
            {isSuccess ? 'Hoàn tất' : 'Thông báo lỗi'}
          </span>

          <h3 className="qros-admin-head text-2xl text-[var(--qros-ink)]">
            {resolvedTitle}
          </h3>

          {message && (
            <div
              className={`mt-4 w-full rounded-[20px] border bg-[var(--qros-white)] px-4 py-3.5 text-sm font-semibold leading-relaxed whitespace-pre-line text-[var(--qros-ink)] shadow-sm ${
                isSuccess ? 'border-[var(--qros-line)]' : 'border-[var(--qros-orange)]/30'
              }`}
            >
              {message}
            </div>
          )}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex h-11 w-full items-center justify-center rounded-full px-5 text-sm font-extrabold shadow-sm transition-all active:scale-[0.98] ${
              isSuccess
                ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] hover:brightness-110'
                : 'bg-[var(--qros-orange)] text-white hover:brightness-95'
            }`}
          >
            Đóng
          </button>
        </div>
      </div>
    </SharedModal>
  );
};

export default StatusModal;
