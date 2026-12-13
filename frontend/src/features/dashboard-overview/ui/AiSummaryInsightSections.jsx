import { AlertTriangle, CheckCircle2, Lightbulb, ShieldCheck } from 'lucide-react';
import { getSeverityMeta } from '../lib/executiveInsights.js';

const AiSummaryInsightSections = ({ highlights, recommendations, anomalies, isEn, language }) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <div className="space-y-4 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] p-4">
      {highlights.length > 0 && (
        <div>
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            <CheckCircle2 size={14} />
            <span>{isEn ? 'Key highlights' : 'Điểm nhấn chính'}</span>
          </h4>
          <ul className="space-y-1.5">
            {highlights.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-[var(--qros-ink)]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--qros-forest)] dark:bg-[var(--qros-lime)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="border-t border-[var(--qros-line)] pt-3">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
            <Lightbulb size={14} />
            <span>{isEn ? 'Recommended actions' : 'Khuyến nghị hành động'}</span>
          </h4>
          <ul className="space-y-1.5">
            {recommendations.map((rec, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-[var(--qros-ink)]"
              >
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--qros-orange)] text-[10px] font-bold text-white">
                  {idx + 1}
                </span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>

    <div className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] p-4">
      <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--qros-ink)]">
        <AlertTriangle size={14} className="text-[var(--qros-orange)]" />
        <span>{isEn ? 'Operational anomalies' : 'Cảnh báo & bất thường'}</span>
      </h4>

      {anomalies.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-3 text-xs font-semibold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          <ShieldCheck size={16} className="shrink-0" />
          <span>
            {isEn
              ? 'No operational bottlenecks or stock anomalies detected in this period.'
              : 'Chưa ghi nhận điểm nghẽn bếp, yêu cầu quá giờ hay rủi ro kho đáng chú ý trong kỳ này.'}
          </span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {anomalies.map((alert, idx) => {
            const meta = getSeverityMeta(alert.severity, language);
            return (
              <div key={idx} className={`rounded-xl border p-3 ${meta.containerClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[var(--qros-ink)]">
                    {alert.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--qros-muted)]">
                  {alert.detail}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  </div>
);

export default AiSummaryInsightSections;
