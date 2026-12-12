import { Table, Users } from 'lucide-react';
import { getUsagePercent } from '@entities/subscription';
import { formatNumber, formatUnlimited } from '@shared/lib';

const ResourceQuotaGrid = ({ isPro, usage, isEn, language }) => {
  const tablesPercent = getUsagePercent(usage?.activeTables, usage?.maxTables);
  const usersPercent = getUsagePercent(usage?.activeUsers, usage?.maxUsers);

  return (
    <div className="qros-admin-tray lg:col-span-5">
      <h3 className="text-sm font-black text-[var(--qros-ink)]">
        {isEn ? 'Resource Usage' : 'Mức sử dụng tài nguyên'}
      </h3>
      <p className="mt-0.5 text-xs text-[var(--qros-muted)]">
        {isPro
          ? isEn
            ? 'Unlimited tables and staff accounts unlocked.'
            : 'Đã mở không giới hạn bàn ăn và tài khoản nhân sự.'
          : isEn
            ? 'Free plan limits active tables and staff accounts.'
            : 'Hạn mức đang áp dụng cho gói Miễn phí.'}
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[var(--qros-ink)]">
              <Table size={14} className="text-[var(--qros-orange)]" />
              {isEn ? 'Active Tables' : 'Bàn đang hoạt động'}
            </span>
            <span className="font-mono tabular-nums text-[var(--qros-ink)]">
              {formatNumber(usage?.activeTables ?? 0)} /{' '}
              {usage?.maxTables != null ? formatNumber(usage.maxTables) : formatUnlimited(language)}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--qros-cream)]">
            <div
              className={`h-full rounded-full transition-all ${
                tablesPercent >= 90 ? 'bg-rose-500' : 'bg-[var(--qros-orange)]'
              }`}
              style={{ width: `${usage?.maxTables != null ? tablesPercent : 20}%` }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[var(--qros-ink)]">
              <Users size={14} className="text-[var(--qros-forest-ink)]" />
              {isEn ? 'Active Staff Accounts' : 'Tài khoản nhân sự'}
            </span>
            <span className="font-mono tabular-nums text-[var(--qros-ink)]">
              {formatNumber(usage?.activeUsers ?? 0)} /{' '}
              {usage?.maxUsers != null ? formatNumber(usage.maxUsers) : formatUnlimited(language)}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--qros-cream)]">
            <div
              className={`h-full rounded-full transition-all ${
                usersPercent >= 90 ? 'bg-rose-500' : 'bg-[var(--qros-forest)]'
              }`}
              style={{ width: `${usage?.maxUsers != null ? usersPercent : 20}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceQuotaGrid;
