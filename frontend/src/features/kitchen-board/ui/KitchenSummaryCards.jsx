import { createElement } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, Flame } from 'lucide-react';
import { formatElapsedDuration, formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const ICON_TONES = {
  hot: 'qros-ic-1',
  cooking: 'qros-ic-2',
  finished: 'qros-ic-3',
  overdue: 'qros-ic-2',
  wait: 'qros-ic-4',
};

const SummaryCard = ({ label, value, icon, tone, isHot = false, highlightDanger = false, tag, foot }) => {
  const iconToneClass = ICON_TONES[tone] || ICON_TONES.wait;

  return (
    <div className={`qros-admin-kpi ${isHot ? 'qros-admin-kpi--hot' : ''}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="qros-admin-lbl truncate">{label}</div>
          <div
            className={`qros-admin-kpi-num mt-1 ${
              !isHot && highlightDanger ? '!text-[var(--qros-orange)]' : ''
            }`}
          >
            {value}
          </div>
        </div>
        <div className={`qros-admin-ic ${iconToneClass}`}>
          {createElement(icon, { size: 21 })}
        </div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">{tag}</span>
        <span>{foot}</span>
      </div>
    </div>
  );
};

const KitchenSummaryCards = ({ summary, overdueMinutes }) => {
  const { isEn, language } = useTranslation('kitchen');

  return (
    <section
      className="qros-admin-kpis min-[1200px]:!grid-cols-5"
      aria-label={isEn ? 'Kitchen summary' : 'Tổng quan bếp'}
    >
      <SummaryCard
        label={isEn ? 'Pending' : 'Chờ nấu'}
        value={formatNumber(summary.pending)}
        icon={Clock3}
        tone="hot"
        isHot
        tag={isEn ? 'Queue' : 'Hàng đợi'}
        foot={isEn ? 'Waiting to fire' : 'Chờ bếp nhận món'}
      />
      <SummaryCard
        label={isEn ? 'Cooking' : 'Đang nấu'}
        value={formatNumber(summary.cooking)}
        icon={Flame}
        tone="cooking"
        tag={isEn ? 'Active' : 'Đang chế biến'}
        foot={isEn ? 'On the line' : 'Bếp đang xử lý'}
      />
      <SummaryCard
        label={isEn ? 'Finished' : 'Vừa hoàn thành'}
        value={formatNumber(summary.finished)}
        icon={CheckCircle2}
        tone="finished"
        tag={isEn ? 'Ready' : 'Sẵn sàng'}
        foot={isEn ? 'Pass / serve' : 'Chờ ra bàn'}
      />
      <SummaryCard
        label={
          isEn
            ? `Overdue (${formatElapsedDuration(overdueMinutes, { language, compact: true, isMinutes: true })})`
            : `Quá ${formatElapsedDuration(overdueMinutes, { language, isMinutes: true })}`
        }
        value={formatNumber(summary.overdue)}
        icon={AlertTriangle}
        tone="overdue"
        highlightDanger={summary.overdue > 0}
        tag={isEn ? 'Overdue' : 'Quá giờ'}
        foot={summary.overdue > 0 ? (isEn ? 'Needs priority' : 'Cần ưu tiên ngay') : isEn ? 'On track' : 'Trong ngưỡng'}
      />
      <SummaryCard
        label={isEn ? 'Average wait' : 'Chờ trung bình'}
        value={formatElapsedDuration(summary.averageWait, {
          language,
          compact: true,
          isMinutes: true,
        })}
        icon={Clock3}
        tone="wait"
        tag={isEn ? 'Pace' : 'Nhịp bếp'}
        foot={isEn ? 'Average turnaround' : 'Thời gian trung bình'}
      />
    </section>
  );
};

export default KitchenSummaryCards;
