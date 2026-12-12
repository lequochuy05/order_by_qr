import { CheckCircle2, Loader2, QrCode } from 'lucide-react';
import { BILLING_CYCLES } from '@entities/subscription';
import { formatCurrency, formatNumber } from '@shared/lib';

const PlanSelectorSection = ({
  plans,
  isPlansLoading,
  isPro,
  billingCycle,
  isAdmin,
  isCreatingCheckout,
  checkoutCycleLoading,
  isEn,
  onCheckout,
}) => (
  <section className="space-y-3">
    <h2 className="text-base font-black text-[var(--qros-ink)]">
      {isEn ? 'Choose Your Plan' : 'So sánh & Nâng cấp gói dịch vụ'}
    </h2>

    {isPlansLoading ? (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-72 animate-pulse rounded-[24px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-6"
          />
        ))}
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isFreeCard = plan.planTier === 'FREE';
          const isCurrentCard =
            (isFreeCard && !isPro) ||
            (!isFreeCard && isPro && billingCycle === plan.billingCycle);

          const bullets = isFreeCard
            ? [
                isEn
                  ? `Up to ${plan.maxTables ?? 10} active dining tables`
                  : `Tối đa ${plan.maxTables ?? 10} bàn đang hoạt động`,
                isEn
                  ? `Up to ${plan.maxUsers ?? 5} active staff accounts`
                  : `Tối đa ${plan.maxUsers ?? 5} tài khoản nhân sự`,
                isEn
                  ? 'QR Menu, 3-stage Kitchen board, Cash & VietQR at counter'
                  : 'Thực đơn QR, Bảng bếp 3 trạng thái, Tiền mặt & VietQR tại quầy',
                isEn
                  ? 'Full manual Inventory, Stock-in & Dish recipes'
                  : 'Quản lý kho, nhập kho/kiểm kê & định mức nguyên liệu thủ công đầy đủ',
              ]
            : [
                isEn
                  ? 'All AI Operations: Insights, Restock, Vision Invoice Scan, AI Recipe Suggestions, Allergy Triage, Combos'
                  : 'Trọn bộ AI Vận hành: Tóm tắt ca, Dự báo kho, Quét hóa đơn Vision, Gợi ý định mức/Giá vốn, Dị ứng, Combo',
                isEn
                  ? 'Customer AI Chat Assistant with 1-tap cart ordering'
                  : 'Trợ lý AI Khách hàng đặt món trực tiếp 1 chạm',
                isEn
                  ? 'All manual inventory, Counter & Kitchen features included'
                  : 'Bao gồm toàn bộ tính năng vận hành, Quầy thu ngân, Bếp & Định mức kho',
                isEn
                  ? 'Unlimited dining tables & staff accounts'
                  : 'Không giới hạn số bàn & tài khoản nhân sự',
              ];

          return (
            <div
              key={plan.code}
              className={`flex flex-col justify-between rounded-[24px] border p-6 transition ${
                plan.recommended
                  ? 'border-2 border-[var(--qros-orange)] bg-[var(--qros-cream)]/45 shadow-md'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-[var(--qros-ink)]">
                    {isFreeCard
                      ? isEn
                        ? 'Free Basic'
                        : 'Gói Cơ bản (Free)'
                      : plan.billingCycle === BILLING_CYCLES.YEARLY
                        ? isEn
                          ? 'Pro Yearly'
                          : 'Pro Theo Năm'
                        : isEn
                          ? 'Pro Monthly'
                          : 'Pro Theo Tháng'}
                  </h3>
                  {plan.recommended && (
                    <span className="rounded-full bg-[var(--qros-orange)] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                      {isEn ? 'Best Value' : 'Tiết kiệm nhất'}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-black tabular-nums text-[var(--qros-ink)]">
                    {Number(plan.priceVnd || 0) === 0
                      ? isEn
                        ? 'Free'
                        : 'Miễn phí'
                      : formatCurrency(plan.priceVnd)}
                  </span>
                  {plan.durationDays && (
                    <span className="text-xs font-semibold text-[var(--qros-muted)]">
                      / {formatNumber(plan.durationDays)} {isEn ? 'days' : 'ngày'}
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5">
                  {bullets.map((text, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs font-medium text-[var(--qros-muted)]"
                    >
                      <CheckCircle2
                        size={15}
                        className={`mt-0.5 shrink-0 ${
                          isFreeCard ? 'text-[var(--qros-muted)]' : 'text-[var(--qros-forest-ink)]'
                        }`}
                      />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                {isFreeCard ? (
                  <div className="flex h-10 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] text-xs font-bold text-[var(--qros-muted)]">
                    {isCurrentCard
                      ? isEn
                        ? 'Current Plan'
                        : 'Đang sử dụng'
                      : isEn
                        ? 'Included by default'
                        : 'Mặc định cơ bản'}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCheckout(plan.billingCycle)}
                    disabled={!isAdmin || isCreatingCheckout}
                    className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      plan.recommended
                        ? 'bg-[var(--qros-orange)] text-white shadow-sm hover:opacity-90'
                        : 'bg-[var(--qros-forest)] text-[var(--qros-lime)] hover:opacity-90'
                    }`}
                  >
                    {checkoutCycleLoading === plan.billingCycle ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <QrCode size={15} />
                    )}
                    <span>
                      {isPro
                        ? isEn
                          ? 'Extend via VietQR (PayOS)'
                          : 'Gia hạn qua VietQR (PayOS)'
                        : isEn
                          ? 'Upgrade via VietQR (PayOS)'
                          : 'Nâng cấp qua VietQR (PayOS)'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </section>
);

export default PlanSelectorSection;
