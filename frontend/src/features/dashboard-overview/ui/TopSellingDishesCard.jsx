import React from 'react';
import { formatCurrency, formatItemCount } from '@shared/lib';

const TopSellingDishesCard = ({ topDishes, isEn }) => {
  const maxTopDishRevenue = topDishes[0]?.totalRevenue || 1;

  return (
    <div className="qros-admin-tray">
      <div className="mb-4">
        <h3 className="qros-admin-sh-title">{isEn ? 'Top selling dishes' : 'Top món bán chạy'}</h3>
        <p className="qros-admin-sh-sc">{isEn ? 'Top 5 in 7 days' : '5 món nổi bật'}</p>
      </div>

      <div className="space-y-3">
        {topDishes.map((dish, idx) => {
          const barPercent = Math.min(
            100,
            Math.round((dish.totalRevenue / maxTopDishRevenue) * 100),
          );

          return (
            <div key={dish.menuItemId ?? dish.id ?? `${dish.name}-${idx}`} className="qros-admin-item">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="qros-admin-rk">{idx + 1}</span>
                  <div className="min-w-0">
                    <p
                      className="truncate text-[13px] font-extrabold text-[var(--qros-ink)]"
                      title={dish.name}
                    >
                      {dish.name}
                    </p>
                    <p className="text-xs text-[var(--qros-muted)]">
                      {isEn ? 'Sold:' : 'Đã bán:'}{' '}
                      <b className="text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                        {formatItemCount(dish.totalQty, isEn ? 'en' : 'vi')}
                      </b>
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-xs font-extrabold text-[var(--qros-orange)]">
                    {formatCurrency(dish.totalRevenue)}
                  </p>
                </div>
              </div>

              <div className="qros-admin-bar">
                <i style={{ width: `${barPercent}%` }} />
              </div>
            </div>
          );
        })}

        {topDishes.length === 0 && (
          <div className="py-8 text-center text-xs text-[var(--qros-muted)]">
            {isEn ? 'No dishes recorded yet.' : 'Chưa có món nào được ghi nhận bán ra.'}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopSellingDishesCard;
