import { formatCurrency, formatElapsedDuration, formatNumber } from '@shared/lib';

const AiSummaryMetricsGrid = ({ metrics, deltaText, isEn, language }) => (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
    <div className="qros-admin-stat">
      <p className="qros-admin-lbl">{isEn ? 'Period revenue' : 'Doanh thu kỳ'}</p>
      <p className="qros-admin-stat-val mt-1">{formatCurrency(metrics.revenue)}</p>
      {deltaText && (
        <p
          className={`mt-0.5 text-[11px] font-bold ${
            metrics.revenueChangePercent >= 0
              ? 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
              : 'text-[var(--qros-orange)]'
          }`}
        >
          {deltaText} {isEn ? 'vs prev' : 'so kỳ trước'}
        </p>
      )}
    </div>

    <div className="qros-admin-stat">
      <p className="qros-admin-lbl">{isEn ? 'Orders (Done / Cancel)' : 'Đơn (Xong / Hủy)'}</p>
      <p className="qros-admin-stat-val mt-1">
        {formatNumber(metrics.completedOrders)}{' '}
        <span className="text-sm opacity-50">/</span>{' '}
        <span className={metrics.cancelledOrders > 0 ? 'text-[var(--qros-orange)]' : ''}>
          {formatNumber(metrics.cancelledOrders)}
        </span>
      </p>
      <p className="mt-0.5 text-[11px] font-semibold text-[var(--qros-muted)]">
        {isEn ? 'Average:' : 'Trung bình:'} {formatCurrency(metrics.averageOrderValue)}
      </p>
    </div>

    <div className="qros-admin-stat">
      <p className="qros-admin-lbl">
        {isEn ? 'Kitchen (>20m late)' : 'Bếp (Chờ / Trễ >20p)'}
      </p>
      <p className="qros-admin-stat-val mt-1">
        {formatNumber(metrics.activeKitchenItems)}{' '}
        <span className="text-sm opacity-50">/</span>{' '}
        <span className={metrics.overdueKitchenItems > 0 ? 'text-[var(--qros-orange)]' : ''}>
          {formatNumber(metrics.overdueKitchenItems)}
        </span>
      </p>
      <p className="mt-0.5 text-[11px] text-[var(--qros-muted)]">
        {isEn ? 'Max wait:' : 'Lâu nhất:'}{' '}
        {formatElapsedDuration(metrics.maxKitchenWaitMinutes, {
          language,
          compact: true,
          isMinutes: true,
        })}
      </p>
    </div>

    <div className="qros-admin-stat">
      <p className="qros-admin-lbl">
        {isEn ? 'Table requests (>5 mins)' : 'Yêu cầu bàn (>5 phút)'}
      </p>
      <p className="qros-admin-stat-val mt-1">
        {formatNumber(metrics.totalServiceRequests)}{' '}
        <span className="text-sm opacity-50">/</span>{' '}
        <span className={metrics.overdueServiceRequests > 0 ? 'text-[var(--qros-orange)]' : ''}>
          {formatNumber(metrics.overdueServiceRequests)}
        </span>
      </p>
      <p className="mt-0.5 text-[11px] text-[var(--qros-muted)]">
        {isEn ? 'Open:' : 'Đang mở:'} {formatNumber(metrics.openServiceRequests)}
      </p>
    </div>

    <div className="qros-admin-stat col-span-2 sm:col-span-1">
      <p className="qros-admin-lbl">{isEn ? 'Low / Out stock' : 'Kho (Thấp / Hết)'}</p>
      <p className="qros-admin-stat-val mt-1">
        <span className={metrics.lowStockItems > 0 ? 'text-[var(--qros-orange)]' : ''}>
          {formatNumber(metrics.lowStockItems)}
        </span>{' '}
        <span className="text-sm opacity-50">/</span>{' '}
        <span className={metrics.outOfStockItems > 0 ? 'text-[var(--qros-orange)]' : ''}>
          {formatNumber(metrics.outOfStockItems)}
        </span>
      </p>
      <p className="mt-0.5 truncate text-[11px] text-[var(--qros-muted)]">
        {metrics.lowStockItemNames[0] || (isEn ? 'Inventory healthy' : 'Tồn kho ổn định')}
      </p>
    </div>
  </div>
);

export default AiSummaryMetricsGrid;
