import { Package } from 'lucide-react';
import { EMPTY_VALUE, formatNumber } from '@shared/lib';

/**
 * Shared read-only BOM ingredient & stock availability table for dish recipes.
 */
const BomRecipeTable = ({ rows, multiplier, isEn }) => {
  if (!rows || rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-4 py-8 text-center">
        <Package size={26} className="mb-2 text-[var(--qros-muted)]" />
        <p className="text-sm font-extrabold text-[var(--qros-ink)]">
          {isEn
            ? 'No recipe ingredients configured for this dish.'
            : 'Món này chưa được thiết lập định lượng nguyên liệu.'}
        </p>
        <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
          {isEn
            ? 'Managers can configure recipe_items in Inventory Management.'
            : 'Quản lý có thể cấu hình công thức trong mục Quản lý Kho.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/75 text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
              <th className="px-4 py-3">{isEn ? 'Ingredient' : 'Nguyên liệu'}</th>
              <th className="px-4 py-3 text-right">{isEn ? 'Per 1 portion' : 'Định mức (x1)'}</th>
              <th className="px-4 py-3 text-right">
                {isEn ? `Need (x${multiplier})` : `Tổng cần (x${multiplier})`}
              </th>
              <th className="px-4 py-3 text-right">{isEn ? 'In Stock' : 'Tồn khả dụng'}</th>
              <th className="px-4 py-3 text-right">{isEn ? 'Status' : 'Trạng thái'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--qros-line)]">
            {rows.map((row) => {
              let badgeClass =
                'border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/30 text-[var(--qros-forest)] dark:text-[var(--qros-lime)]';
              let badgeLabel = isEn ? 'Sufficient' : 'Đủ dùng';

              if (!row.hasStockInfo) {
                badgeClass =
                  'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]';
                badgeLabel = isEn ? 'N/A' : 'Chưa rõ';
              } else if (row.isOutOfStock) {
                badgeClass =
                  'border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]';
                badgeLabel = isEn ? 'Out of stock' : 'Hết kho';
              } else if (row.isInsufficientStock) {
                badgeClass =
                  'border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]';
                badgeLabel = isEn ? 'Shortage' : 'Thiếu hàng';
              } else if (row.isLowStock) {
                badgeClass =
                  'border border-amber-400/50 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
                badgeLabel = isEn ? 'Low stock' : 'Sắp hết';
              }

              return (
                <tr
                  key={`${row.id}-${row.inventoryItemId}`}
                  className={`transition-colors hover:bg-[var(--qros-cream)]/45 ${
                    row.isInsufficientStock || row.isOutOfStock
                      ? 'bg-[var(--qros-orange)]/[0.05]'
                      : ''
                  }`}
                >
                  <td className="px-4 py-3 font-bold text-[var(--qros-ink)]">
                    {row.inventoryItemName || `#${row.inventoryItemId}`}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[var(--qros-muted)]">
                    {formatNumber(row.quantityRequired)} {row.unit}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-black text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                    {formatNumber(row.scaledQuantity)} {row.unit}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[var(--qros-ink)]">
                    {row.hasStockInfo
                      ? `${formatNumber(row.availableQuantity)} ${row.unit}`
                      : EMPTY_VALUE}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BomRecipeTable;
