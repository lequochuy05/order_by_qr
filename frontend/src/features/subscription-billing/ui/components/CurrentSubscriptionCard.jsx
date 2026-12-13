import { Calendar, Crown, Loader2, Lock, Sparkles } from 'lucide-react';
import { formatBillingCycleLabel, ProBadge } from '@entities/subscription';
import { EMPTY_VALUE, formatDateTime, formatNumber } from '@shared/lib';

const CurrentSubscriptionCard = ({
  isSubLoading,
  isPro,
  status,
  billingCycle,
  expiresAt,
  trialUsed,
  remainingDays,
  isAdmin,
  isEn,
  language,
  isActivatingTrial,
  onStartTrial,
}) => (
  <div className="qros-admin-tray lg:col-span-7">
    {isSubLoading ? (
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-48 rounded-lg bg-[var(--qros-cream)]" />
        <div className="h-4 w-72 rounded-lg bg-[var(--qros-cream)]" />
        <div className="h-10 w-44 rounded-full bg-[var(--qros-cream)]" />
      </div>
    ) : (
      <div className="flex h-full flex-col justify-between gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isPro
                  ? 'bg-[var(--qros-orange)] text-white shadow-sm'
                  : 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]'
              }`}
            >
              <Crown size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-black text-[var(--qros-ink)]">
                  {isPro
                    ? formatBillingCycleLabel(billingCycle, language)
                    : isEn
                      ? 'QROS Free Plan'
                      : 'Gói QROS Miễn phí (Free)'}
                </h2>
                {isPro && <ProBadge label={status === 'TRIALING' ? 'PRO TRIAL' : 'PRO'} />}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isPro
                      ? 'bg-[var(--qros-lime)]/40 text-[var(--qros-forest-ink)]'
                      : status === 'EXPIRED'
                        ? 'border border-rose-200 bg-rose-50 text-rose-700'
                        : 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                  }`}
                >
                  {isPro
                    ? status === 'TRIALING'
                      ? isEn
                        ? 'Trialing'
                        : 'Đang dùng thử'
                      : isEn
                        ? 'Active'
                        : 'Đang hoạt động'
                    : status === 'EXPIRED'
                      ? isEn
                        ? 'Pro Expired (Free active)'
                        : 'Hết hạn Pro (Về gói Free)'
                      : isEn
                        ? 'Basic Active'
                        : 'Gói cơ bản'}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--qros-muted)]">
                <Calendar size={13} />
                {expiresAt ? (
                  <span>
                    {isEn ? 'Valid until:' : 'Hiệu lực đến:'}{' '}
                    <strong className="font-mono text-[var(--qros-ink)]">
                      {formatDateTime(expiresAt, { fallback: EMPTY_VALUE })}
                    </strong>
                    {remainingDays != null && isPro && (
                      <span className="ml-1.5 font-bold text-[var(--qros-orange)]">
                        ({formatNumber(remainingDays)} {isEn ? 'days left' : 'ngày còn lại'})
                      </span>
                    )}
                  </span>
                ) : (
                  <span>
                    {isEn
                      ? 'No expiration on basic operations.'
                      : 'Không giới hạn thời gian với các tính năng bán hàng cơ bản.'}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && !isPro && !trialUsed && (
            <button
              type="button"
              onClick={onStartTrial}
              disabled={isActivatingTrial}
              className="qros-admin-btn-pri !h-10 !px-5 !text-xs disabled:opacity-50"
            >
              {isActivatingTrial ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Sparkles size={15} />
              )}
              <span>
                {isEn ? 'Activate 14-Day Free Pro Trial' : 'Dùng thử Pro 14 ngày miễn phí'}
              </span>
            </button>
          )}

          {!isAdmin && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3.5 py-2 text-xs font-medium text-[var(--qros-muted)]">
              <Lock size={14} className="text-[var(--qros-muted)]" />
              <span>
                {isEn
                  ? 'Manager view only. Contact Admin to activate trial or pay via VietQR.'
                  : 'Chế độ xem của Quản lý. Liên hệ Chủ quán (Admin) để kích hoạt dùng thử hoặc thanh toán nâng cấp.'}
              </span>
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);

export default CurrentSubscriptionCard;
