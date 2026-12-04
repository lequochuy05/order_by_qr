import { AlertTriangle, Boxes, PackageCheck, Scale } from 'lucide-react';
import { formatNumber } from '@shared/lib';

import SummaryCard from './SummaryCard.jsx';

const InventorySummaryCards = ({ summary }) => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
    <SummaryCard icon={Boxes} label="Nguyên liệu" value={formatNumber(summary?.totalItems || 0)} />
    <SummaryCard
      icon={PackageCheck}
      label="Đang dùng"
      value={formatNumber(summary?.activeItems || 0)}
      tone="green"
    />
    <SummaryCard
      icon={AlertTriangle}
      label="Sắp hết"
      value={formatNumber(summary?.lowStockItems || 0)}
      tone="amber"
    />
    <SummaryCard
      icon={Scale}
      label="Hết hàng"
      value={formatNumber(summary?.outOfStockItems || 0)}
      tone="red"
    />
  </div>
);

export default InventorySummaryCards;
