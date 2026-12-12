import React from 'react';
import { Banknote, ShoppingBag, TrendingUp, UtensilsCrossed } from 'lucide-react';
import { formatCurrency, formatNumber, formatPercent } from '@shared/lib';

const DashboardKpiCards = ({ todayRevenue, todayOrders, tablesContext, avgOrderValue, isEn }) => {
  const occupancyPercent =
    tablesContext.total > 0 ? (tablesContext.occupied / tablesContext.total) * 100 : 0;

  return (
    <section className="qros-admin-kpis" aria-label={isEn ? 'Key metrics' : 'Chỉ số tổng quan'}>
      {/* KPI 1: Doanh thu hôm nay (Hot Card) */}
      <div className="qros-admin-kpi qros-admin-kpi--hot">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="qros-admin-lbl">{isEn ? 'Revenue today' : 'Doanh thu hôm nay'}</div>
            <div className="qros-admin-kpi-num mt-1">{formatCurrency(todayRevenue)}</div>
          </div>
          <div className="qros-admin-ic qros-ic-1">
            <TrendingUp size={22} />
          </div>
        </div>
        <div className="qros-admin-kpi-foot">
          <span className="qros-admin-tag">{isEn ? 'By shift' : 'Theo ca bán'}</span>
          <span>{isEn ? 'Since 00:00' : 'Tính từ 00:00'}</span>
        </div>
      </div>

      {/* KPI 2: Đơn hàng hôm nay */}
      <div className="qros-admin-kpi">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="qros-admin-lbl">{isEn ? 'Orders today' : 'Đơn hàng hôm nay'}</div>
            <div className="qros-admin-kpi-num mt-1">{formatNumber(todayOrders.total)}</div>
          </div>
          <div className="qros-admin-ic qros-ic-2">
            <ShoppingBag size={22} />
          </div>
        </div>
        <div className="qros-admin-kpi-foot">
          <span className="qros-admin-tag">
            {formatNumber(todayOrders.completed)} {isEn ? 'completed' : 'hoàn thành'}
          </span>
          <span>
            {formatNumber(Math.max(0, todayOrders.total - todayOrders.completed))}{' '}
            {isEn ? 'processing' : 'đang xử lý'}
          </span>
        </div>
      </div>

      {/* KPI 3: Bàn đang phục vụ */}
      <div className="qros-admin-kpi">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="qros-admin-lbl">{isEn ? 'Tables serving' : 'Bàn đang phục vụ'}</div>
            <div className="qros-admin-kpi-num mt-1">
              {formatNumber(tablesContext.occupied)}
              <small className="ml-1 text-[14px] font-semibold text-[var(--qros-muted)]">
                / {formatNumber(tablesContext.total)}
              </small>
            </div>
          </div>
          <div className="qros-admin-ic qros-ic-3">
            <UtensilsCrossed size={22} />
          </div>
        </div>
        <div className="qros-admin-kpi-foot">
          <span className="qros-admin-tag">
            {formatPercent(occupancyPercent)} {isEn ? 'occupancy' : 'công suất'}
          </span>
          <span>{isEn ? 'Currently occupied' : 'Đang có khách ngồi'}</span>
        </div>
      </div>

      {/* KPI 4: Giá trị TB / đơn */}
      <div className="qros-admin-kpi">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="qros-admin-lbl">
              {isEn ? 'Average order value' : 'Giá trị trung bình / đơn'}
            </div>
            <div className="qros-admin-kpi-num mt-1">{formatCurrency(avgOrderValue)}</div>
          </div>
          <div className="qros-admin-ic qros-ic-4">
            <Banknote size={22} />
          </div>
        </div>
        <div className="qros-admin-kpi-foot">
          <span className="qros-admin-tag">{isEn ? 'Average' : 'Bình quân'}</span>
          <span>{isEn ? 'Customer spend' : 'Chi tiêu khách hàng'}</span>
        </div>
      </div>
    </section>
  );
};

export default DashboardKpiCards;
