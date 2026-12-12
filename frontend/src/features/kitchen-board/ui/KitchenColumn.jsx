import React from 'react';
import { ChefHat } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';
import KitchenCard from './KitchenCard';
import { getAvailabilityTargetKey } from '../model/useKitchenOrders.js';

const toneClasses = {
  orange: {
    column: 'border-[var(--qros-orange)]/25 bg-[var(--qros-orange)]/[0.04]',
    icon: 'bg-[var(--qros-orange)] text-white shadow-xs',
    count:
      'border border-[var(--qros-orange)]/25 bg-[var(--qros-orange)]/15 font-mono text-[var(--qros-orange)]',
    title: 'text-[var(--qros-orange)]',
  },
  blue: {
    column: 'border-[var(--qros-forest)]/25 bg-[var(--qros-white)]/85',
    icon: 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs',
    count:
      'border border-[var(--qros-forest)]/20 bg-[var(--qros-forest)]/10 font-mono text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
    title: 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
  },
  green: {
    column: 'border-[var(--qros-line)] bg-[var(--qros-cream)]/65',
    icon: 'bg-[var(--qros-lime)] text-[var(--qros-forest)] shadow-xs',
    count:
      'border border-[var(--qros-forest)]/20 bg-[var(--qros-lime)]/35 font-mono text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
    title: 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
  },
};

const KitchenColumn = ({
  title,
  subtitle,
  status,
  items,
  icon,
  tone,
  onUpdateStatus,
  onCancelItem,
  onOpenRecipe,
  onToggleAvailability,
  processingItems,
  togglingAvailabilityKeys = new Set(),
}) => {
  const { isEn } = useTranslation('kitchen');
  const classes = toneClasses[tone] || toneClasses.blue;
  const overdueCount = items.filter((item) => item.isOverdue).length;

  return (
    <section
      className={`flex min-h-[520px] flex-col overflow-hidden rounded-[26px] border shadow-[0_6px_18px_rgba(23,72,42,0.05)] ${classes.column}`}
    >
      <header className="sticky top-0 z-10 border-b border-[var(--qros-line)] bg-[var(--qros-white)] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${classes.icon}`}
            >
              {React.createElement(icon, { size: 20 })}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`[font-family:var(--qros-font-head)] text-xl uppercase tracking-[0.02em] ${classes.title}`}
                >
                  {title}
                </h2>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${classes.count}`}>
                  {items.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-[var(--qros-muted)]">{subtitle}</p>
            </div>
          </div>

          {overdueCount > 0 && (
            <span className="rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/15 px-2.5 py-1 text-[11px] font-extrabold text-[var(--qros-orange)]">
              {overdueCount} {isEn ? 'overdue' : 'trễ'}
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
        {items.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-[22px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-4 text-center">
            <span
              className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${classes.icon}`}
            >
              <ChefHat size={24} />
            </span>
            <p className="text-sm font-extrabold text-[var(--qros-ink)]">
              {isEn ? 'No items in this column' : 'Không có món trong cột này'}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'List updates automatically as orders change.'
                : 'Danh sách sẽ tự cập nhật khi có thay đổi.'}
            </p>
          </div>
        ) : (
          items.map((item) => {
            const availabilityKey = getAvailabilityTargetKey(item);
            return (
              <KitchenCard
                key={item.id}
                item={item}
                status={status}
                onUpdateStatus={onUpdateStatus}
                onCancelItem={onCancelItem}
                onOpenRecipe={onOpenRecipe}
                onToggleAvailability={onToggleAvailability}
                isProcessing={processingItems.has(item.id)}
                isTogglingAvailability={Boolean(
                  availabilityKey && togglingAvailabilityKeys.has(availabilityKey),
                )}
              />
            );
          })
        )}
      </div>
    </section>
  );
};

export default KitchenColumn;
