import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '@entities/session';
import {
  ProBadge,
  useActivateTrialMutation,
  useCreateSubscriptionCheckoutMutation,
  useSubscription,
  useSubscriptionInvoicesQuery,
  useSubscriptionPlansQuery,
  useSyncSubscriptionInvoiceMutation,
} from '@entities/subscription';
import { useTranslation } from '@shared/lib/i18n';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import CurrentSubscriptionCard from './components/CurrentSubscriptionCard.jsx';
import InvoiceHistoryTable from './components/InvoiceHistoryTable.jsx';
import PlanSelectorSection from './components/PlanSelectorSection.jsx';
import ResourceQuotaGrid from './components/ResourceQuotaGrid.jsx';
import SubscriptionQrModal from './modals/SubscriptionQrModal.jsx';

const BillingManagement = () => {
  const { user } = useAuth();
  const { language, isEn } = useTranslation();
  const isAdmin = user?.role === 'ADMIN';

  const {
    isLoading: isSubLoading,
    isError: isSubError,
    refetch: refetchSubscription,
    isPro,
    status,
    billingCycle,
    expiresAt,
    trialUsed,
    usage,
    remainingDays,
  } = useSubscription();

  const {
    data: plans = [],
    isLoading: isPlansLoading,
    refetch: refetchPlans,
  } = useSubscriptionPlansQuery();

  const [invoicePage, setInvoicePage] = useState(0);
  const invoicePageSize = 10;

  const {
    data: invoicePageData,
    isLoading: isInvoicesLoading,
    refetch: refetchInvoices,
  } = useSubscriptionInvoicesQuery({ page: invoicePage, size: invoicePageSize });

  const invoices = invoicePageData?.content || [];
  const totalInvoicePages = invoicePageData?.totalPages || 0;
  const totalInvoices = invoicePageData?.totalElements ?? invoices.length;

  const { mutateAsync: activateTrial, isPending: isActivatingTrial } = useActivateTrialMutation();
  const { mutateAsync: createCheckout, isPending: isCreatingCheckout } =
    useCreateSubscriptionCheckoutMutation();
  const { mutateAsync: syncInvoice, isPending: isSyncingRow } =
    useSyncSubscriptionInvoiceMutation();

  const [activeInvoice, setActiveInvoice] = useState(null);
  const [checkoutCycleLoading, setCheckoutCycleLoading] = useState(null);

  const liveActiveInvoice = activeInvoice
    ? invoices.find((inv) => inv.id === activeInvoice.id) || activeInvoice
    : null;

  const handleRefreshAll = () => {
    refetchSubscription();
    refetchPlans();
    refetchInvoices();
  };

  const handleStartTrial = async () => {
    if (!isAdmin || isActivatingTrial) return;
    try {
      await activateTrial();
      showSuccessToast(
        isEn
          ? '14-day QROS Pro trial activated! All AI features and unlimited scaling are unlocked.'
          : 'Đã kích hoạt dùng thử QROS Pro 14 ngày! Toàn bộ tính năng AI và mở rộng không giới hạn đã được mở khóa.',
      );
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleCheckout = async (cycle) => {
    if (!isAdmin || isCreatingCheckout) return;
    setCheckoutCycleLoading(cycle);
    try {
      const idempotencyKey = `sub-${cycle.toLowerCase()}-${Date.now()}`;
      const invoice = await createCheckout({
        billingCycle: cycle,
        returnPath: '/admin/billing',
        idempotencyKey,
      });
      setActiveInvoice(invoice);
    } catch (error) {
      showErrorToast(error);
    } finally {
      setCheckoutCycleLoading(null);
    }
  };

  const handleRowSync = async (invoiceId) => {
    try {
      const updated = await syncInvoice(invoiceId);
      if (updated?.status === 'PAID') {
        showSuccessToast(
          isEn ? 'Invoice confirmed as PAID!' : 'Đã xác nhận thanh toán thành công!',
        );
      } else {
        showSuccessToast(
          isEn ? 'Synced latest payment status.' : 'Đã đồng bộ trạng thái thanh toán mới nhất.',
        );
      }
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="qros-admin-tray qros-tk-ph flex-wrap">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">
            {isEn ? 'Plan & Entitlements' : 'Tài khoản & Nâng cấp'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1>{isEn ? 'Subscription & Billing' : 'Gói dịch vụ & Nâng cấp Pro'}</h1>
            {isPro && <ProBadge label={status === 'TRIALING' ? 'PRO TRIAL' : 'PRO'} />}
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefreshAll}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 text-xs font-bold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)] hover:text-[var(--qros-forest-ink)]"
        >
          <RefreshCw size={15} />
          <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
        </button>
      </section>

      {isSubError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} />
            <span>
              {isEn
                ? 'Unable to load current subscription status.'
                : 'Không thể tải thông tin gói dịch vụ hiện tại.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
          >
            {isEn ? 'Retry' : 'Thử lại'}
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <CurrentSubscriptionCard
          isSubLoading={isSubLoading}
          isPro={isPro}
          status={status}
          billingCycle={billingCycle}
          expiresAt={expiresAt}
          trialUsed={trialUsed}
          remainingDays={remainingDays}
          isAdmin={isAdmin}
          isEn={isEn}
          language={language}
          isActivatingTrial={isActivatingTrial}
          onStartTrial={handleStartTrial}
        />
        <ResourceQuotaGrid isPro={isPro} usage={usage} isEn={isEn} language={language} />
      </section>

      <PlanSelectorSection
        plans={plans}
        isPlansLoading={isPlansLoading}
        isPro={isPro}
        billingCycle={billingCycle}
        isAdmin={isAdmin}
        isCreatingCheckout={isCreatingCheckout}
        checkoutCycleLoading={checkoutCycleLoading}
        isEn={isEn}
        onCheckout={handleCheckout}
      />

      <InvoiceHistoryTable
        invoices={invoices}
        isInvoicesLoading={isInvoicesLoading}
        invoicePage={invoicePage}
        totalInvoicePages={totalInvoicePages}
        totalInvoices={totalInvoices}
        isAdmin={isAdmin}
        isSyncingRow={isSyncingRow}
        isEn={isEn}
        language={language}
        onPageChange={setInvoicePage}
        onOpenQr={setActiveInvoice}
        onSyncRow={handleRowSync}
      />

      {liveActiveInvoice && (
        <SubscriptionQrModal
          invoice={liveActiveInvoice}
          onClose={() => setActiveInvoice(null)}
          onInvoiceUpdated={(updated) => {
            if (updated?.status === 'PAID') {
              setActiveInvoice(null);
            } else {
              setActiveInvoice(updated);
            }
          }}
        />
      )}
    </div>
  );
};

export default BillingManagement;
