import React from 'react';
import { formatItemCount } from '@shared/lib';
import { getDemandLevel } from '../lib/forecastUtils.js';

const KitchenPrepSuggestionsCard = ({ popularDishesForecast, isEn, language }) => (
  <div className="qros-admin-tray flex flex-col justify-between">
    <div>
      <div className="mb-0 flex items-center justify-between gap-2">
        <div>
          <h3 className="qros-admin-sh-title">{isEn ? 'Prep suggestions' : 'Chuẩn bị món'}</h3>
          <p className="qros-admin-sh-sc">{isEn ? 'Last 30 days' : '30 ngày qua'}</p>
        </div>
      </div>
      <p className="mt-2 mb-3 text-[12.5px] text-[var(--qros-muted)]">
        {isEn
          ? 'Estimated items to prep ahead to optimize cook time.'
          : 'Số lượng món cần chuẩn bị trước để tối ưu thời gian ra món.'}
      </p>

      <div className="space-y-3">
        {popularDishesForecast.map((dish, idx) => {
          const demand = getDemandLevel(dish.estimatedQty, language);
          const isLow = Number(dish.estimatedQty) < 12;

          return (
            <div key={dish.id || idx} className="qros-admin-item">
              <div className="flex items-center gap-3">
                <span className="qros-admin-rk">{idx + 1}</span>
                <div className="min-w-0 flex-1">
                  <div
                    className="truncate text-[13px] font-extrabold text-[var(--qros-ink)]"
                    title={dish.name}
                  >
                    {dish.name}
                  </div>
                  <div className="text-xs text-[var(--qros-muted)]">
                    {isEn ? 'Est. sold:' : 'Dự kiến bán:'}{' '}
                    <b className="text-[var(--qros-orange)]">
                      {formatItemCount(dish.estimatedQty, language)}
                    </b>
                  </div>
                </div>
                <span
                  className={`ml-auto text-[10px] font-extrabold tracking-[0.08em] uppercase whitespace-nowrap ${
                    isLow ? 'text-[var(--qros-muted)]' : 'text-[var(--qros-orange)]'
                  }`}
                >
                  {demand.label}
                </span>
              </div>

              <div className="qros-admin-bar">
                <i style={{ width: `${Math.min(100, (dish.estimatedQty / 30) * 100)}%` }} />
              </div>
            </div>
          );
        })}

        {popularDishesForecast.length === 0 && (
          <div className="py-8 text-center text-xs text-[var(--qros-muted)]">
            {isEn ? 'No dish forecast data for today.' : 'Chưa có dữ liệu dự báo món ăn hôm nay.'}
          </div>
        )}
      </div>
    </div>
  </div>
);

export default KitchenPrepSuggestionsCard;
