import React from 'react';
import { Award, UtensilsCrossed } from 'lucide-react';
import { formatCurrency, formatItemCount, formatNumber, formatPercent } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { DataTable, StatusBadge } from '@shared/ui';

const RANK_COLORS = [
  'bg-[var(--qros-orange)] text-[var(--qros-on-dark)] shadow-sm',
  'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm',
  'bg-[var(--qros-cream)] text-[var(--qros-ink)] border border-[var(--qros-line)] shadow-sm',
];

const TopDishesTableSection = ({
  dishes,
  paginatedDishes,
  maxQty,
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
}) => {
  const { copy: analyticsCopy } = useTranslation('analytics');
  const header = (
    <div className="flex items-center justify-between border-b border-[var(--qros-line)] p-6">
      <div className="flex items-center gap-2.5">
        <span className="qros-admin-ic qros-ic-1 !h-9 !w-9 !rounded-xl">
          <Award size={18} />
        </span>
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-[var(--qros-ink)]">
            Bảng xếp hạng toàn bộ món ăn
          </h3>
          <p className="text-xs text-[var(--qros-muted)]">
            Danh sách tổng hợp sản lượng và doanh thu gộp từng món (đơn đã hoàn tất &amp; thanh toán)
          </p>
        </div>
      </div>
      <StatusBadge tone="neutral" size="sm" className="!px-3 !py-1 !text-xs !font-bold !text-[var(--qros-ink)]">
        {formatItemCount(dishes.length)}
      </StatusBadge>
    </div>
  );

  const columns = [
    { key: 'rank', label: '#', align: 'center', className: 'w-16 p-4' },
    { key: 'image', label: 'Hình', className: 'w-16 p-4' },
    { key: 'name', label: 'Tên món', className: 'p-4' },
    { key: 'category', label: 'Danh mục', className: 'p-4' },
    { key: 'qty', label: 'Số lượng đã bán', align: 'center', className: 'p-4' },
    {
      key: 'revenue',
      label: analyticsCopy.grossRevenueCol,
      title: analyticsCopy.grossItemRevenueHelp,
      align: 'right',
      className: 'p-4',
    },
    { key: 'share', label: 'Tỉ trọng bán', className: 'w-44 p-4 pr-6' },
  ];

  return (
    <DataTable
      variant="tray"
      header={header}
      columns={columns}
      isEmpty={dishes.length === 0}
      emptyIcon={UtensilsCrossed}
      emptyMessage="Không có dữ liệu món ăn trong khoảng thời gian đã chọn."
      theadClassName="border-b border-[var(--qros-line)] bg-[var(--qros-cream)] text-xs font-bold uppercase tracking-wider text-[var(--qros-muted)]"
      tbodyClassName="divide-y divide-[var(--qros-line)] text-sm"
      pagination={{
        currentPage,
        totalPages,
        totalElements: dishes.length,
        itemLabel: 'món',
        onPageChange,
      }}
    >
      {paginatedDishes.map((dish, idx) => {
        const rank = currentPage * itemsPerPage + idx + 1;
        const percentOfTop = Math.min(100, Math.round((dish.totalQty / maxQty) * 100));

        const rankBadge =
          rank <= 3 ? (
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${RANK_COLORS[rank - 1]}`}
            >
              {rank}
            </span>
          ) : (
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] text-xs font-bold text-[var(--qros-muted)]">
              {rank}
            </span>
          );

        return (
          <tr
            key={`dish-${dish.menuItemId || rank}`}
            className="transition-colors hover:bg-[var(--qros-cream)]/60"
          >
            <td className="p-4 text-center">{rankBadge}</td>

            <td className="p-4">
              {dish.img ? (
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="h-11 w-11 rounded-xl border border-[var(--qros-line)] object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]">
                  <UtensilsCrossed size={18} />
                </div>
              )}
            </td>

            <td className="p-4">
              <p className="line-clamp-1 font-bold text-[var(--qros-ink)]" title={dish.name}>
                {dish.name}
              </p>
            </td>

            <td className="p-4">
              <StatusBadge
                tone="neutral"
                size="sm"
                className="!px-2.5 !py-1 !text-xs !font-semibold !text-[var(--qros-forest-ink)]"
              >
                {dish.categoryName || dish.category || 'Khác'}
              </StatusBadge>
            </td>

            <td className="p-4 text-center">
              <StatusBadge
                tone="accent"
                size="sm"
                className="border-transparent !px-3 !py-1 font-mono !text-xs !font-black"
              >
                {formatNumber(dish.totalQty)}
              </StatusBadge>
            </td>

            <td className="p-4 text-right font-mono font-black text-[var(--qros-ink)]">
              {formatCurrency(dish.totalRevenue)}
            </td>

            <td className="p-4 pr-6">
              <div className="flex w-full items-center gap-2">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--qros-cream)]">
                  <div
                    className="h-full rounded-full bg-[var(--qros-orange)] transition-all duration-700 ease-out"
                    style={{ width: `${percentOfTop}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-[10px] font-bold text-[var(--qros-muted)]">
                  {formatPercent(percentOfTop)}
                </span>
              </div>
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
};

export default TopDishesTableSection;
