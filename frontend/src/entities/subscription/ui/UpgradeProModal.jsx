import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Crown, Loader2, Lock, Sparkles } from 'lucide-react';

import { useTranslation } from '@shared/lib/i18n';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { ModalHeader, SharedModal } from '@shared/ui';
import { useActivateTrialMutation } from '../api/subscriptionMutations.js';
import { getFeaturePaywallCopy } from '../lib/subscriptionHelpers.js';
import { useSubscription } from '../model/useSubscription.js';

const PRO_HIGHLIGHTS = [
  {
    vi: 'Trọn bộ AI Vận hành: Tóm tắt ca, Quét hóa đơn Vision, Dự báo nhập kho, Gợi ý định mức/Giá vốn, Cảnh báo dị ứng & Đề xuất Combo',
    en: 'Full Operations AI: Executive summaries, Vision invoice scan, Recipe-based restock, AI recipe suggestions, Allergy triage & Combo ideas',
  },
  {
    vi: 'Trợ lý AI Khách hàng tư vấn & đặt món trực tiếp 1 chạm trên QR Menu',
    en: 'Customer AI Chat Assistant with 1-tap cart ordering on QR Menu',
  },
  {
    vi: 'Không giới hạn số lượng bàn ăn & tài khoản nhân sự vận hành',
    en: 'Unlimited dining tables and internal staff accounts',
  },
];

const UpgradeProModal = ({ isOpen, onClose, feature, isAdmin = false, canViewBilling = false }) => {
  const navigate = useNavigate();
  const { language, isEn } = useTranslation();
  const { trialUsed } = useSubscription({ enabled: Boolean(isOpen) });
  const { mutateAsync: activateTrial, isPending: isActivatingTrial } = useActivateTrialMutation();

  if (!isOpen) return null;

  const copy = getFeaturePaywallCopy(feature, language);

  const handleStartTrial = async () => {
    if (!isAdmin || isActivatingTrial) return;
    try {
      await activateTrial();
      showSuccessToast(
        isEn
          ? '14-day QROS Pro trial activated! All Pro features are now unlocked.'
          : 'Đã kích hoạt dùng thử QROS Pro 14 ngày! Toàn bộ tính năng Pro đã được mở khóa.',
      );
      onClose?.();
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleGoBilling = () => {
    onClose?.();
    navigate('/admin/billing');
  };

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={() => {
        if (!isActivatingTrial) onClose?.();
      }}
      className="max-w-lg !p-0"
      ariaLabel={copy.title}
    >
      <ModalHeader
        title={copy.title}
        subtitle={isEn ? 'QROS Pro Subscription' : 'Gói dịch vụ QROS Pro'}
        icon={Crown}
        onClose={() => {
          if (!isActivatingTrial) onClose?.();
        }}
        disabled={isActivatingTrial}
      />

      <div className="space-y-5 bg-[var(--qros-white)] p-6">
        <div className="flex items-start gap-3.5 rounded-[20px] border border-[var(--qros-forest)]/25 bg-[var(--qros-cream)] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
            <Crown size={20} />
          </div>
          <p className="text-xs font-semibold leading-relaxed text-[var(--qros-ink)]">
            {copy.description}
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="qros-admin-lbl">
            {isEn ? 'Included in QROS Pro' : 'Quyền lợi mở khóa trong gói Pro'}
          </p>
          <ul className="space-y-2">
            {PRO_HIGHLIGHTS.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs font-semibold text-[var(--qros-ink)]"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
                />
                <span>{isEn ? item.en : item.vi}</span>
              </li>
            ))}
          </ul>
        </div>

        {!isAdmin && (
          <div className="flex items-start gap-2.5 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 p-3 text-xs font-medium text-[var(--qros-muted)]">
            <Lock size={14} className="mt-0.5 shrink-0 text-[var(--qros-orange)]" />
            <span>
              {isEn
                ? 'Only the Restaurant Owner (Admin) can activate the free trial or upgrade the subscription plan.'
                : 'Chỉ Chủ nhà hàng (Admin) mới có quyền kích hoạt dùng thử hoặc thanh toán nâng cấp gói Pro.'}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/75 px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isActivatingTrial}
          className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] disabled:opacity-50"
        >
          {isEn ? 'Later' : 'Để sau'}
        </button>

        {isAdmin && !trialUsed && (
          <button
            type="button"
            onClick={handleStartTrial}
            disabled={isActivatingTrial}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--qros-forest)] px-5 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 disabled:opacity-50"
          >
            {isActivatingTrial ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
            <span>{isEn ? 'Start 14-Day Free Trial' : 'Dùng thử 14 ngày miễn phí'}</span>
          </button>
        )}

        {(isAdmin || canViewBilling) && (
          <button
            type="button"
            onClick={handleGoBilling}
            disabled={isActivatingTrial}
            className="qros-admin-btn-pri !min-h-[42px] !px-5 !text-sm"
          >
            <span>{isEn ? 'View Plans & Upgrade' : 'Xem gói & Nâng cấp'}</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>
    </SharedModal>
  );
};

export default UpgradeProModal;
