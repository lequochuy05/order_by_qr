import { Loader2, Pencil, Trash2 } from 'lucide-react';

const EditDeleteActions = ({
  onEdit,
  onDelete,
  editing = false,
  deleting = false,
  deleteDisabled = false,
  deleteTitle = '',
  editLabel = 'Sửa',
  className = '',
}) => (
  <div className={`mt-auto flex items-center gap-2 border-t border-[var(--qros-line)] pt-3.5 ${className}`}>
    <button
      type="button"
      onClick={onEdit}
      disabled={editing || deleting}
      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-3.5 text-xs font-extrabold text-[var(--qros-forest)] transition-all hover:border-[var(--qros-forest)] hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] active:scale-95 disabled:cursor-wait disabled:opacity-60 dark:text-[var(--qros-lime)]"
    >
      {editing ? <Loader2 size={14} className="animate-spin" /> : <Pencil size={14} />}
      <span>{editLabel}</span>
    </button>
    <button
      type="button"
      onClick={onDelete}
      disabled={editing || deleting || deleteDisabled}
      title={deleteTitle || undefined}
      aria-label={deleteTitle || 'Xóa'}
      className={`inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border transition-all ${
        deleteDisabled
          ? 'cursor-not-allowed border-[var(--qros-line)] bg-[var(--qros-cream)]/50 text-[var(--qros-muted)]/45'
          : 'border-[var(--qros-orange)]/25 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)] hover:bg-[var(--qros-orange)] hover:text-white active:scale-95 disabled:cursor-wait disabled:opacity-60'
      }`}
    >
      {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
    </button>
  </div>
);

export default EditDeleteActions;
