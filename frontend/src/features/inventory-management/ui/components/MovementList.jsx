import { ClipboardList, History } from 'lucide-react';

import { movementLabels } from '@features/inventory-management/lib/inventoryConstants.js';
import { formatNumber } from '@shared/lib';
import { CursorLoadMoreBar } from '@shared/ui';

const MOVEMENT_TYPE_OPTIONS = [
  { value: '', label: 'Tất cả loại biến động' },
  { value: 'STOCK_IN', label: movementLabels.STOCK_IN || 'Nhập kho' },
  { value: 'ADJUSTMENT', label: movementLabels.ADJUSTMENT || 'Kiểm kê' },
  { value: 'CONSUME', label: movementLabels.CONSUME || 'Trừ theo đơn' },
];

const MovementList = ({
  movements = [],
  movementType = '',
  onMovementTypeChange,
  hasNext = false,
  loadingMore = false,
  onLoadMore,
}) => {
  return (
    <div className="space-y-4">
      <div className="qros-admin-tray overflow-hidden !p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-6 py-4 [font-family:var(--qros-font-head)] text-lg uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          <span className="flex items-center gap-2.5">
            <History size={18} className="text-[var(--qros-orange)]" /> Lịch sử kho gần đây
          </span>
          <div className="flex items-center gap-3 font-sans normal-case tracking-normal">
            {onMovementTypeChange && (
              <select
                value={movementType}
                onChange={(e) => onMovementTypeChange(e.target.value)}
                aria-label="Lọc loại biến động kho"
                className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-bold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-forest)]"
              >
                {MOVEMENT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value || 'all'} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
            {movements.length > 0 && (
              <span className="text-xs font-bold text-[var(--qros-muted)]">
                {formatNumber(movements.length)} giao dịch
              </span>
            )}
          </div>
        </div>
        <div className="divide-y divide-[var(--qros-line)]">
          {movements.map((movement) => (
            <div
              key={movement.id}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 text-sm transition-colors hover:bg-[var(--qros-cream)]/45"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  <ClipboardList size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-extrabold text-[var(--qros-ink)]">
                    {movement.inventoryItemName}
                  </p>
                  <p className="text-xs font-semibold text-[var(--qros-muted)]">
                    {movementLabels[movement.movementType] || movement.movementType}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {formatNumber(movement.quantity)} {movement.unit}
                </p>
                <p className="font-mono text-xs font-bold text-[var(--qros-muted)]">
                  {formatNumber(movement.quantityBefore)} → {formatNumber(movement.quantityAfter)}
                </p>
              </div>
            </div>
          ))}
          {movements.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                <History size={24} />
              </span>
              <p className="text-sm font-bold text-[var(--qros-muted)]">Chưa có lịch sử kho.</p>
            </div>
          )}
        </div>
      </div>

      <CursorLoadMoreBar
        loadedCount={movements.length}
        hasNext={hasNext}
        loading={loadingMore}
        itemLabel="giao dịch"
        onLoadMore={onLoadMore}
      />
    </div>
  );
};

export default MovementList;
