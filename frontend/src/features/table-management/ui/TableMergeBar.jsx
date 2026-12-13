import { Layers, X } from 'lucide-react';
import { formatNumber } from '@shared/lib';

const TableMergeBar = ({ count = 0, onCancel, onMerge }) => (
  <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-3 sm:bottom-6">
    <div className="flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] px-4 py-2 text-white shadow-2xl">
      <span className="px-1 text-xs font-extrabold whitespace-nowrap">
        Đã chọn {formatNumber(count)} bàn
      </span>
      <button
        type="button"
        disabled={count < 2}
        onClick={onMerge}
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-lime)] px-4 py-1.5 text-xs font-extrabold text-[var(--qros-forest)] transition hover:brightness-95 disabled:opacity-45"
      >
        <Layers size={14} />
        <span>Ghép bàn</span>
      </button>
      <button
        type="button"
        onClick={onCancel}
        aria-label="Hủy chọn bàn"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--qros-orange)] text-white transition hover:brightness-95"
      >
        <X size={15} />
      </button>
    </div>
  </div>
);

export default TableMergeBar;
