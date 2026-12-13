import { Ban, CheckCircle2, EyeOff, RotateCcw, X } from 'lucide-react';

const MenuBulkActionBar = ({
  selectMode,
  selectedCount,
  isBulkProcessing,
  onMarkOutOfStock,
  onMarkAvailable,
  onHideSelected,
  onCancelSelect,
  undoBanner,
  onUndo,
  onDismissUndo,
}) => (
  <>
    {selectMode && (
      <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-3 sm:bottom-6">
        <div className="flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] px-3.5 py-2 text-white shadow-2xl">
          <span className="px-2 text-xs font-extrabold whitespace-nowrap">
            Đã chọn {selectedCount} món
          </span>
          <button
            type="button"
            disabled={selectedCount === 0 || isBulkProcessing}
            onClick={onMarkOutOfStock}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:bg-[var(--qros-lime)] disabled:opacity-45"
          >
            <Ban size={13} />
            <span>Đánh dấu hết</span>
          </button>
          <button
            type="button"
            disabled={selectedCount === 0 || isBulkProcessing}
            onClick={onMarkAvailable}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-lime)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:brightness-95 disabled:opacity-45"
          >
            <CheckCircle2 size={13} />
            <span>Mở bán lại</span>
          </button>
          <button
            type="button"
            disabled={selectedCount === 0 || isBulkProcessing}
            onClick={onHideSelected}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)] disabled:opacity-45"
          >
            <EyeOff size={13} />
            <span>Ẩn khỏi menu</span>
          </button>
          <button
            type="button"
            onClick={onCancelSelect}
            aria-label="Thoát chọn nhiều"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--qros-orange)] text-white transition hover:brightness-95"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    )}

    {undoBanner && (
      <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        <div className="flex items-center gap-4 rounded-2xl bg-[var(--qros-ink)] px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <span>{undoBanner.message}</span>
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex items-center gap-1 font-extrabold text-[var(--qros-lime)] hover:underline"
          >
            <RotateCcw size={13} />
            <span>Hoàn tác</span>
          </button>
          <button
            type="button"
            onClick={onDismissUndo}
            aria-label="Đóng thông báo"
            className="text-white/60 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    )}
  </>
);

export default MenuBulkActionBar;
