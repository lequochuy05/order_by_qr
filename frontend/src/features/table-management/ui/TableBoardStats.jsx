import { BarChart3, LayoutGrid, TicketIcon, Users } from 'lucide-react';
import { formatCurrency, formatNumber } from '@shared/lib';

const TableBoardStats = ({ tableStats, isEn, ariaLabel }) => (
  <section className="qros-admin-kpis" aria-label={ariaLabel}>
    <div className="qros-admin-kpi qros-admin-kpi--hot">
      <div className="mb-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="qros-admin-lbl">{isEn ? 'Total tables' : 'Tổng số bàn'}</div>
          <div className="qros-admin-kpi-num mt-1">
            {formatNumber(tableStats.totalCount)}
            <small className="ml-1 text-[14px] font-semibold opacity-80">
              {isEn ? 'tables' : 'bàn'}
            </small>
          </div>
        </div>
        <div className="qros-admin-ic qros-ic-1">
          <LayoutGrid size={22} />
        </div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">
          {isEn ? 'Available' : 'Bàn trống'}: {formatNumber(tableStats.availableCount)}
        </span>
        <span>{isEn ? 'Ready for guests' : 'Sẵn sàng đón khách'}</span>
      </div>
    </div>

    <div className="qros-admin-kpi">
      <div className="mb-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="qros-admin-lbl">{isEn ? 'Occupied' : 'Đang có khách'}</div>
          <div className="qros-admin-kpi-num mt-1">{formatNumber(tableStats.occupiedCount)}</div>
        </div>
        <div className="qros-admin-ic qros-ic-2">
          <Users size={22} />
        </div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">{isEn ? 'Dine-in' : 'Đang phục vụ'}</span>
        <span>{isEn ? 'Active sessions' : 'Bàn đang mở phiên'}</span>
      </div>
    </div>

    <div className="qros-admin-kpi">
      <div className="mb-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="qros-admin-lbl">{isEn ? 'Awaiting payment' : 'Chờ thanh toán'}</div>
          <div className="qros-admin-kpi-num mt-1">
            {formatNumber(tableStats.awaitingPaymentCount)}
          </div>
        </div>
        <div className="qros-admin-ic qros-ic-3">
          <TicketIcon size={22} />
        </div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">{isEn ? 'Unpaid' : 'Cần thu tiền'}</span>
        <span>{isEn ? 'Tap to settle' : 'Bấm thanh toán'}</span>
      </div>
    </div>

    <div className="qros-admin-kpi">
      <div className="mb-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="qros-admin-lbl">{isEn ? 'Open table total' : 'Tạm tính tại bàn'}</div>
          <div className="qros-admin-kpi-num mt-1">
            {formatCurrency(tableStats.activeRevenue)}
          </div>
        </div>
        <div className="qros-admin-ic qros-ic-4">
          <BarChart3 size={22} />
        </div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">
          {isEn ? 'Active orders' : 'Đơn mở'}: {formatNumber(tableStats.activeOrdersCount)}
        </span>
        <span>{isEn ? 'Live dine-in' : 'Đang phục vụ'}</span>
      </div>
    </div>
  </section>
);

export default TableBoardStats;
