import { createElement } from 'react';
import { PencilLine, PlusCircle, X } from 'lucide-react';

const EDIT_TITLE_PATTERN =
  /(cập nhật|chỉnh sửa|sửa|thiết lập|định lượng|gộp|nhập kho|kiểm kê|edit|update)/i;

const ModalHeader = ({
  title,
  subtitle,
  badge,
  icon,
  onClose,
  disabled = false,
  className = '',
}) => {
  const isEditLike = EDIT_TITLE_PATTERN.test(title || '');
  const ResolvedIcon = icon || (isEditLike ? PencilLine : PlusCircle);

  return (
    <div className={`shrink-0 ${className}`}>
      <div className="h-1.5 w-full bg-[var(--qros-forest)]" />
      <div className="flex items-center justify-between gap-4 border-b border-[var(--qros-line)] bg-[var(--qros-cream)] px-5 py-3.5 transition-colors sm:px-7 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] border border-[var(--qros-forest)]/20 bg-[var(--qros-lime)]/30 text-[var(--qros-forest-ink)] sm:h-11 sm:w-11">
            {createElement(ResolvedIcon, { size: 20, strokeWidth: 2.2 })}
          </div>
          <div className="min-w-0">
            {subtitle && (
              <p className="mb-0.5 truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--qros-orange)]">
                {subtitle}
              </p>
            )}
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate font-['Anton'] text-lg tracking-wide text-[var(--qros-ink)] sm:text-xl">
                {title}
              </h2>
              {badge}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={disabled}
          aria-label="Đóng"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] shadow-xs transition-all hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default ModalHeader;
