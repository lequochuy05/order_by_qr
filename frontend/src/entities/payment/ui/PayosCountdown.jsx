import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { formatCountdown } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { calculatePayosTimeLeft } from '../lib/paymentExpiry.js';

/**
 * Isolated 1-second countdown badge for PayOS VietQR expiration.
 * Keeping the 1s tick inside this leaf component prevents parent payment modals
 * and customer order sheets from re-rendering every second.
 */
const PayosCountdown = ({ expiresAt, active = false, onExpire, language }) => {
  const { isEn: contextIsEn } = useTranslation('common');
  const isEn = language ? language === 'en' : contextIsEn;

  const [timeLeft, setTimeLeft] = useState(() =>
    expiresAt ? calculatePayosTimeLeft(expiresAt) : 0,
  );
  const expiredNotifiedRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    expiredNotifiedRef.current = false;
    if (!active || !expiresAt) {
      return undefined;
    }

    const tick = () => {
      const remaining = calculatePayosTimeLeft(expiresAt);
      setTimeLeft(remaining);
      if (remaining <= 0 && !expiredNotifiedRef.current) {
        expiredNotifiedRef.current = true;
        onExpireRef.current?.();
      }
    };

    const immediateTimer = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(immediateTimer);
      window.clearInterval(intervalId);
    };
  }, [active, expiresAt]);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold tabular-nums ${
        timeLeft < 60
          ? 'animate-pulse border-[var(--qros-orange)]/30 bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)]'
          : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]'
      }`}
    >
      <Loader2 size={12} className={active ? 'animate-spin' : ''} />
      {isEn ? 'Expires in:' : 'Hết hạn sau:'} {formatCountdown(timeLeft)}
    </span>
  );
};

export default PayosCountdown;
