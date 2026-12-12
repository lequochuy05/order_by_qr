import { createElement } from 'react';

const TONE_CONFIG = {
  orange: 'qros-ic-1',
  green: 'qros-ic-3',
  amber: 'qros-ic-2',
  red: 'qros-ic-4',
};

const SummaryCard = ({
  icon,
  label,
  value,
  tone = 'orange',
  isHot = false,
  highlightDanger = false,
  tag = 'Kho',
  foot = 'Trạng thái hiện tại',
}) => {
  const icTone = TONE_CONFIG[tone] || TONE_CONFIG.orange;

  return (
    <div className={`qros-admin-kpi ${isHot ? 'qros-admin-kpi--hot' : ''}`}>
      <div className="mb-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="qros-admin-lbl truncate">{label}</div>
          <div
            className={`qros-admin-kpi-num mt-1 ${
              !isHot && highlightDanger ? '!text-[var(--qros-orange)]' : ''
            }`}
          >
            {value}
          </div>
        </div>
        <div className={`qros-admin-ic ${icTone}`}>{createElement(icon, { size: 22 })}</div>
      </div>
      <div className="qros-admin-kpi-foot">
        <span className="qros-admin-tag">{tag}</span>
        <span>{foot}</span>
      </div>
    </div>
  );
};

export default SummaryCard;
