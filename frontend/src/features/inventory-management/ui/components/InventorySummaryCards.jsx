import { AlertTriangle, Boxes, PackageCheck, Scale } from 'lucide-react';
import { formatNumber } from '@shared/lib';

import SummaryCard from './SummaryCard.jsx';

const InventorySummaryCards = ({ summary }) => (
  <section className="qros-admin-kpis" aria-label="Tổng quan tồn kho">
    <SummaryCard
      icon={Boxes}
      label="Nguyên liệu"
      value={formatNumber(summary?.totalItems || 0)}
      isHot
      tag="Danh mục kho"
      foot="Tổng nguyên vật liệu"
    />
    <SummaryCard
      icon={PackageCheck}
      label="Đang dùng"
      value={formatNumber(summary?.activeItems || 0)}
      tone="green"
      tag="Active"
      foot="Đang theo dõi tồn kho"
    />
    <SummaryCard
      icon={AlertTriangle}
      label="Sắp hết"
      value={formatNumber(summary?.lowStockItems || 0)}
      tone="amber"
      tag="Cảnh báo"
      foot="Dưới ngưỡng tối thiểu"
    />
    <SummaryCard
      icon={Scale}
      label="Hết hàng"
      value={formatNumber(summary?.outOfStockItems || 0)}
      tone="red"
      highlightDanger={Number(summary?.outOfStockItems || 0) > 0}
      tag="Khẩn cấp"
      foot="Cần nhập bổ sung"
    />
  </section>
);

export default InventorySummaryCards;
