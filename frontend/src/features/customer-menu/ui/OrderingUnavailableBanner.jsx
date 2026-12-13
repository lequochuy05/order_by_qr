import { AlertTriangle } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';

const OrderingUnavailableBanner = ({ maintenanceMode, invalidQr = false, tableInactive = false }) => {
  const { t } = useTranslation('customerMenu');

  let message = t('orderingPausedNotice');
  if (invalidQr) {
    message = t('invalidQrNotice');
  } else if (tableInactive) {
    message = t('inactiveTableNotice');
  } else if (maintenanceMode) {
    message = t('maintenanceNotice');
  }

  const isCritical = invalidQr || tableInactive;

  return (
    <div
      role="alert"
      className={`mx-4 mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold ${
        isCritical
          ? 'border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] text-[#9A2E0D] dark:border-[var(--qros-orange)]/50 dark:bg-[#3A1610] dark:text-[#FFD6CB]'
          : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
      }`}
    >
      <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
};

export default OrderingUnavailableBanner;
