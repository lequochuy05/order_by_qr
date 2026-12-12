import { useMemo, useState } from 'react';
import { ClipboardList, History } from 'lucide-react';

import { movementLabels } from '@features/inventory-management/lib/inventoryConstants.js';
import { formatNumber } from '@shared/lib';
import { PaginationControls } from '@shared/ui';

const ITEMS_PER_PAGE = 10;

const MovementList = ({ movements = [] }) => {
  const [page, setPage] = useState(0);

  const totalElements = movements.length;
  const totalPages = Math.ceil(totalElements / ITEMS_PER_PAGE);
  const currentPage = totalPages > 0 ? Math.min(page, totalPages - 1) : 0;

  const paginatedMovements = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return movements.slice(start, start + ITEMS_PER_PAGE);
  }, [currentPage, movements]);

  return (
    <div className="space-y-4">
      <div className="qros-admin-tray overflow-hidden !p-0">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-6 py-4 [font-family:var(--qros-font-head)] text-lg uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          <span className="flex items-center gap-2.5">
            <History size={18} className="text-[var(--qros-orange)]" /> Lịch sử kho gần đây
          </span>
          {totalElements > 0 && (
            <span className="font-sans text-xs font-bold normal-case tracking-normal text-[var(--qros-muted)]">
              {formatNumber(totalElements)} giao dịch
            </span>
          )}
        </div>
        <div className="divide-y divide-[var(--qros-line)]">
          {paginatedMovements.map((movement) => (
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
          {paginatedMovements.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                <History size={24} />
              </span>
              <p className="text-sm font-bold text-[var(--qros-muted)]">Chưa có lịch sử kho.</p>
            </div>
          )}
        </div>
      </div>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemLabel="giao dịch"
        onPageChange={setPage}
      />
    </div>
  );
};

export default MovementList;
