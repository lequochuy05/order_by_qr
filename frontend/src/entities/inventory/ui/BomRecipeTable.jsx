import { Package } from 'lucide-react';
import { EMPTY_VALUE, formatNumber } from '@shared/lib';
import { DataTable, StatusBadge } from '@shared/ui';

/**
 * Shared read-only BOM ingredient & stock availability table for dish recipes.
 */
const BomRecipeTable = ({ rows, multiplier, isEn }) => {
  const columns = [
    { key: 'ingredient', label: isEn ? 'Ingredient' : 'Nguyên liệu', className: 'px-4 py-3' },
    {
      key: 'perPortion',
      label: isEn ? 'Per 1 portion' : 'Định mức (x1)',
      align: 'right',
      className: 'px-4 py-3',
    },
    {
      key: 'need',
      label: isEn ? `Need (x${multiplier})` : `Tổng cần (x${multiplier})`,
      align: 'right',
      className: 'px-4 py-3',
    },
    {
      key: 'stock',
      label: isEn ? 'Available (excl. reserved)' : 'Khả dụng (đã trừ giữ chỗ)',
      title: isEn
        ? 'Available stock = on-hand minus reserved for active orders'
        : 'Tồn khả dụng = tồn thực tế trừ phần đang giữ chỗ cho đơn mở',
      align: 'right',
      className: 'px-4 py-3',
    },
    { key: 'status', label: isEn ? 'Status' : 'Trạng thái', align: 'right', className: 'px-4 py-3' },
  ];

  return (
    <DataTable
      variant="card"
      columns={columns}
      isEmpty={!rows || rows.length === 0}
      emptyIcon={Package}
      emptyMessage={
        isEn
          ? 'No recipe ingredients configured for this dish.'
          : 'Món này chưa được thiết lập định lượng nguyên liệu.'
      }
      emptyDescription={
        isEn
          ? 'Managers can configure recipe_items in Inventory Management.'
          : 'Quản lý có thể cấu hình công thức trong mục Quản lý Kho.'
      }
      emptyCompact
      tableClassName="w-full text-left text-sm"
      tbodyClassName="divide-y divide-[var(--qros-line)]"
    >
      {(rows || []).map((row) => {
        let badgeTone = 'accent';
        let badgeLabel = isEn ? 'Sufficient' : 'Đủ dùng';

        if (!row.hasStockInfo) {
          badgeTone = 'neutral';
          badgeLabel = isEn ? 'N/A' : 'Chưa rõ';
        } else if (row.isOutOfStock) {
          badgeTone = 'danger';
          badgeLabel = isEn ? 'Out of stock' : 'Hết kho';
        } else if (row.isInsufficientStock) {
          badgeTone = 'danger';
          badgeLabel = isEn ? 'Shortage' : 'Thiếu hàng';
        } else if (row.isLowStock) {
          badgeTone = 'warning';
          badgeLabel = isEn ? 'Low stock' : 'Sắp hết';
        }

        return (
          <tr
            key={`${row.id}-${row.inventoryItemId}`}
            className={`transition-colors hover:bg-[var(--qros-cream)]/45 ${
              row.isInsufficientStock || row.isOutOfStock ? 'bg-[var(--qros-orange)]/[0.05]' : ''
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
              {row.hasStockInfo ? `${formatNumber(row.availableQuantity)} ${row.unit}` : EMPTY_VALUE}
            </td>
            <td className="px-4 py-3 text-right">
              <StatusBadge tone={badgeTone} size="sm">
                {badgeLabel}
              </StatusBadge>
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
};

export default BomRecipeTable;
