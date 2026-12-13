import React from 'react';
import { Award, ChevronLeft, ChevronRight, UtensilsCrossed } from 'lucide-react';
import { formatCurrency, formatItemCount, formatNumber, formatPercent } from '@shared/lib';

const RANK_COLORS = [
  'bg-[var(--qros-orange)] text-white shadow-sm',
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
}) => (
  <div className="qros-admin-tray !p-0 overflow-hidden">
    {/* Table Header */}
    <div className="p-6 border-b border-[var(--qros-line)] flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="qros-admin-ic qros-ic-1 !w-9 !h-9 !rounded-xl">
          <Award size={18} />
        </span>
        <div>
          <h3 className="font-extrabold text-lg text-[var(--qros-ink)] tracking-tight">
            Bảng xếp hạng toàn bộ món ăn
          </h3>
          <p className="text-xs text-[var(--qros-muted)]">
            Danh sách tổng hợp sản lượng và doanh thu từng món
          </p>
        </div>
      </div>
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--qros-cream)] text-[var(--qros-ink)] border border-[var(--qros-line)]">
        {formatItemCount(dishes.length)}
      </span>
    </div>

    {/* Table View */}
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)] text-xs uppercase font-bold tracking-wider">
            <th className="p-4 w-16 text-center">#</th>
            <th className="p-4 w-16">Hình</th>
            <th className="p-4">Tên món</th>
            <th className="p-4">Danh mục</th>
            <th className="p-4 text-center">Số lượng đã bán</th>
            <th className="p-4 text-right">Doanh thu</th>
            <th className="p-4 w-44 pr-6">Tỉ trọng bán</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--qros-line)] text-sm">
          {paginatedDishes.map((dish, idx) => {
            const rank = currentPage * itemsPerPage + idx + 1;
            const percentOfTop = Math.min(100, Math.round((dish.totalQty / maxQty) * 100));

            const rankBadge =
              rank <= 3 ? (
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-black ${RANK_COLORS[rank - 1]}`}
                >
                  {rank}
                </span>
              ) : (
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--qros-cream)] text-[var(--qros-muted)] border border-[var(--qros-line)] text-xs font-bold">
                  {rank}
                </span>
              );

            return (
              <tr
                key={`dish-${dish.menuItemId || rank}`}
                className="hover:bg-[var(--qros-cream)]/60 transition-colors"
              >
                <td className="p-4 text-center">{rankBadge}</td>

                <td className="p-4">
                  {dish.img ? (
                    <img
                      src={dish.img}
                      alt={dish.name}
                      className="w-11 h-11 rounded-xl object-cover border border-[var(--qros-line)] shadow-sm"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[var(--qros-cream)] border border-[var(--qros-line)] flex items-center justify-center text-[var(--qros-muted)]">
                      <UtensilsCrossed size={18} />
                    </div>
                  )}
                </td>

                <td className="p-4">
                  <p className="font-bold text-[var(--qros-ink)] line-clamp-1" title={dish.name}>
                    {dish.name}
                  </p>
                </td>

                <td className="p-4">
                  <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--qros-cream)] text-[var(--qros-forest-ink)] border border-[var(--qros-line)]">
                    {dish.categoryName || dish.category || 'Khác'}
                  </span>
                </td>

                <td className="p-4 text-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black font-mono bg-[var(--qros-lime)]/35 text-[var(--qros-forest-ink)]">
                    {formatNumber(dish.totalQty)}
                  </span>
                </td>

                <td className="p-4 text-right font-black font-mono text-[var(--qros-ink)]">
                  {formatCurrency(dish.totalRevenue)}
                </td>

                <td className="p-4 pr-6">
                  <div className="w-full flex items-center gap-2">
                    <div className="flex-1 bg-[var(--qros-cream)] rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--qros-orange)] transition-all duration-700 ease-out"
                        style={{ width: `${percentOfTop}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[var(--qros-muted)] font-mono w-8 text-right">
                      {formatPercent(percentOfTop)}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}

          {dishes.length === 0 && (
            <tr key="empty-row">
              <td colSpan="7" className="p-12 text-center text-[var(--qros-muted)]">
                <UtensilsCrossed className="w-12 h-12 mx-auto mb-3 opacity-25" />
                <p className="font-semibold text-sm">
                  Không có dữ liệu món ăn trong khoảng thời gian đã chọn.
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Pagination Controls */}
    {totalPages > 1 && (
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4 px-6 border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/50">
        <span className="text-xs font-medium text-[var(--qros-muted)]">
          Hiển thị{' '}
          <span className="font-bold text-[var(--qros-ink)]">
            {formatNumber(currentPage * itemsPerPage + 1)}
          </span>{' '}
          -{' '}
          <span className="font-bold text-[var(--qros-ink)]">
            {formatNumber(Math.min((currentPage + 1) * itemsPerPage, dishes.length))}
          </span>{' '}
          trong tổng số{' '}
          <span className="font-bold text-[var(--qros-ink)]">
            {formatItemCount(dishes.length)}
          </span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 0}
            onClick={() => onPageChange(Math.max(currentPage - 1, 0))}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-forest)] hover:text-[var(--qros-forest-ink)] disabled:opacity-40 transition-all shadow-sm"
          >
            <ChevronLeft size={14} />
            <span>Trước</span>
          </button>

          <span className="px-3.5 py-1 rounded-full text-xs font-bold text-[var(--qros-ink)] bg-[var(--qros-white)] border border-[var(--qros-line)]">
            {currentPage + 1} / {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages - 1}
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages - 1))}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-forest)] hover:text-[var(--qros-forest-ink)] disabled:opacity-40 transition-all shadow-sm"
          >
            <span>Sau</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    )}
  </div>
);

export default TopDishesTableSection;
