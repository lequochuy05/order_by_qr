import {
  BellRing,
  Droplets,
  HandHelping,
  Loader2,
  MessageSquarePlus,
  ReceiptText,
  Sparkles,
  Utensils,
} from 'lucide-react';

import {
  getServiceRequestReasonMeta,
  getServiceRequestStatusMeta,
  getServiceRequestWaitMinutes,
  isServiceRequestOverdue,
  SERVICE_REQUEST_STATUSES,
} from '@entities/service-request';
import { formatDateTime, formatTime } from '@shared/lib';
import { analyzeCustomerNote, NoteSafetyBadges, RISK_LEVELS } from '@entities/ai';
import { extractTableNumberLabel, getTableLabelSizeClass } from '../lib/tableLabel.js';

const REASON_ICONS = {
  Droplets,
  Utensils,
  Sparkles,
  HandHelping,
  ReceiptText,
  MessageSquarePlus,
  BellRing,
};

const formatTimerClock = (createdAt, nowMs) => {
  if (!createdAt) return '00:00';
  const parsed = new Date(createdAt).getTime();
  if (!Number.isFinite(parsed)) return '00:00';
  const totalSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const ServiceRequestCard = ({
  request,
  copy,
  language,
  currentUser,
  nowMs,
  isActing,
  onClaim,
  onResolve,
  onCancel,
}) => {
  const isEn = language === 'en';
  const reasonMeta = getServiceRequestReasonMeta(request.reason, language);
  const statusMeta = getServiceRequestStatusMeta(request.status, language);
  const waitMins = getServiceRequestWaitMinutes(request, nowMs);
  const overdue = isServiceRequestOverdue(request, nowMs);
  const nearOverdue = !overdue && waitMins >= 3;
  const ReasonIcon = REASON_ICONS[reasonMeta.icon] || BellRing;

  const isPending = request.status === SERVICE_REQUEST_STATUSES.PENDING;
  const isClaimed = request.status === SERVICE_REQUEST_STATUSES.CLAIMED;
  const isManagerOrAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER';
  const currentUserId = currentUser?.userId ?? currentUser?.id;
  const isAssignedToCurrentUser =
    request.claimedByUserId != null &&
    currentUserId != null &&
    String(request.claimedByUserId) === String(currentUserId);
  const canManageClaimed = isManagerOrAdmin || isAssignedToCurrentUser;

  const noteSafety = analyzeCustomerNote(request.note);
  const hasAllergyNote = noteSafety.riskLevel === RISK_LEVELS.CRITICAL;
  const timerClock = formatTimerClock(request.createdAt, nowMs);
  const tableLabel = extractTableNumberLabel(request);
  const tableLabelSizeClass = getTableLabelSizeClass(tableLabel);

  const leftStripeClass =
    overdue || hasAllergyNote
      ? 'border-l-[5px] border-l-[var(--qros-orange)]'
      : nearOverdue
        ? 'border-l-[5px] border-l-[var(--qros-lime)]'
        : isPending || isClaimed
          ? 'border-l-[5px] border-l-[var(--qros-forest)]'
          : 'border-l-[5px] border-l-[var(--qros-line)]';

  const iconToneClass =
    overdue || request.reason === 'REQUEST_BILL'
      ? 'bg-[var(--qros-soldout-bg)] text-[var(--qros-orange)]'
      : 'bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]';

  const waitHeading = overdue
    ? isEn
      ? 'WAIT · OVERDUE'
      : 'ĐÃ CHỜ · TRỄ'
    : nearOverdue
      ? isEn
        ? 'WAIT · SOON'
        : 'ĐÃ CHỜ · SẮP TRỄ'
      : isEn
        ? 'WAITING'
        : 'ĐÃ CHỜ';

  const waitHeadingMobile = overdue
    ? isEn
      ? 'OVERDUE'
      : 'TRỄ'
    : nearOverdue
      ? isEn
        ? 'SOON'
        : 'SẮP TRỄ'
      : isEn
        ? 'WAIT'
        : 'ĐÃ CHỜ';

  return (
    <article
      className={`rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-3.5 shadow-[0_4px_14px_rgba(23,72,42,0.05)] transition hover:shadow-[0_10px_24px_rgba(23,72,42,0.09)] sm:px-5 sm:py-3.5 ${leftStripeClass}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Table Badge + Icon + Request Details */}
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="flex min-w-[56px] max-w-[92px] shrink-0 flex-col items-center text-center sm:min-w-[68px]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
              {isEn ? 'TBL' : 'BÀN'}
            </span>
            <span
              title={tableLabel}
              className={`[font-family:var(--qros-font-head)] whitespace-nowrap leading-none text-[var(--qros-forest)] dark:text-[var(--qros-lime)] ${tableLabelSizeClass}`}
            >
              {tableLabel}
            </span>
          </div>

          <div
            className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:flex ${iconToneClass}`}
          >
            <ReasonIcon size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-[var(--qros-ink)] sm:text-[15px]">
                {reasonMeta.label}
              </h3>
              {!isPending && !isClaimed && (
                <span className="rounded-full bg-[var(--qros-cream)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                  {statusMeta.label}
                </span>
              )}
              {request.note && (
                <NoteSafetyBadges
                  note={request.note}
                  safety={noteSafety}
                  language={language}
                  compact
                />
              )}
            </div>

            <p className="mt-0.5 truncate text-xs font-medium text-[var(--qros-muted)]">
              {isClaimed && request.claimedByName ? (
                <>
                  {copy.claimedByPrefix}{' '}
                  <span className="font-extrabold text-[var(--qros-ink)]">
                    {request.claimedByName}
                  </span>
                  {request.createdAt ? ` · ${formatTime(request.createdAt)}` : ''}
                </>
              ) : (
                <>
                  {request.note ? `${request.note} · ` : ''}
                  {request.createdAt ? formatDateTime(request.createdAt) : ''}
                </>
              )}
            </p>
          </div>

          {/* Mobile inline timer on top-right */}
          <div className="shrink-0 text-right sm:hidden">
            <p
              className={`text-[10px] font-extrabold uppercase tracking-wider ${
                overdue ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-muted)]'
              }`}
            >
              {waitHeadingMobile}
            </p>
            <p
              className={`[font-family:var(--qros-font-head)] text-2xl leading-none ${
                overdue
                  ? 'text-[var(--qros-orange)]'
                  : 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
              }`}
            >
              {timerClock}
            </p>
          </div>
        </div>

        {/* Right: Desktop timer + Action buttons */}
        <div className="flex items-center gap-2 sm:shrink-0 sm:gap-3">
          <div className="hidden min-w-[82px] text-right sm:block">
            <p
              className={`text-[10px] font-extrabold uppercase tracking-wider ${
                overdue ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-muted)]'
              }`}
            >
              {waitHeading}
            </p>
            <p
              className={`[font-family:var(--qros-font-head)] text-[28px] leading-none ${
                overdue
                  ? 'text-[var(--qros-orange)]'
                  : 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
              }`}
            >
              {timerClock}
            </p>
          </div>

          {isPending && (
            <>
              <button
                type="button"
                disabled={isActing}
                onClick={() => onClaim(request.id)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--qros-orange)] px-5 text-xs font-extrabold uppercase tracking-wide text-white shadow-xs transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:flex-initial"
              >
                {isActing && <Loader2 size={14} className="animate-spin" />}
                <span>{copy.claimAction}</span>
              </button>
              <button
                type="button"
                disabled={isActing}
                onClick={() => onCancel(request)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-orange)]/45 hover:text-[var(--qros-orange)] disabled:opacity-50"
              >
                {copy.cancelAction}
              </button>
            </>
          )}

          {isClaimed && canManageClaimed && (
            <button
              type="button"
              disabled={isActing}
              onClick={() => onResolve(request.id)}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-5 text-xs font-extrabold uppercase tracking-wide text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:w-auto"
            >
              {isActing && <Loader2 size={14} className="animate-spin" />}
              <span>{copy.resolveAction}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ServiceRequestCard;
