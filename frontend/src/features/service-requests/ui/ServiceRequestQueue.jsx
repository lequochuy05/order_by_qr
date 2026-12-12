import { useMemo, useState } from 'react';
import { AlertCircle, BellRing, WifiOff } from 'lucide-react';

import {
  getServiceRequestReasonMeta,
  isServiceRequestOverdue,
  SERVICE_REQUEST_STATUSES,
} from '@entities/service-request';
import { formatOrderSource } from '@shared/lib';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { AiNoteTriageCard } from '@entities/ai';
import { PLAN_FEATURES, UpgradeProModal, useSubscription } from '@entities/subscription';
import { EmptyState } from '@shared/ui';
import useServiceRequestsQueue from '../model/useServiceRequestsQueue.js';
import ServiceRequestCard from './ServiceRequestCard.jsx';
import ServiceRequestFilters from './ServiceRequestFilters.jsx';

const formatClockFromCreatedAt = (createdAt, nowMs) => {
  if (!createdAt) return '00:00';
  const parsed = new Date(createdAt).getTime();
  if (!Number.isFinite(parsed)) return '00:00';
  const totalSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const categorizeReason = (reason) => {
  if (reason === 'REQUEST_BILL') return 'REQUEST_BILL';
  if (reason === 'WATER_ICE') return 'WATER_ICE';
  if (reason === 'OTHER') return 'OTHER';
  return 'SERVICE';
};

const ServiceRequestQueue = () => {
  const {
    copy,
    language,
    isEn,
    currentUser,
    statusFilter,
    setStatusFilter,
    mineOnly,
    setMineOnly,
    tableIdFilter,
    clearTableFilter,
    requests,
    summary,
    nowMs,
    actingId,
    wsConnected,
    isLoading,
    isFetching,
    isError,
    error,
    handleRefresh,
    handleClaim,
    handleResolve,
    handleCancel,
  } = useServiceRequestsQueue();

  const [reasonFilter, setReasonFilter] = useState('ALL');
  const { hasFeature } = useSubscription();
  const canUseAiOps = hasFeature(PLAN_FEATURES.AI_OPERATIONS_SUITE);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const isAdmin = currentUser?.role === 'ADMIN';
  const canViewBilling = isAdmin || currentUser?.role === 'MANAGER';

  const matchedTableRequest =
    tableIdFilter != null
      ? requests.find((item) => String(item.tableId) === String(tableIdFilter))
      : null;
  const tableFilterLabel =
    tableIdFilter != null
      ? matchedTableRequest
        ? formatOrderSource(matchedTableRequest, { language })
        : `${isEn ? 'Table' : 'Bàn'} #${tableIdFilter}`
      : null;

  const reasonCounts = useMemo(() => {
    const counts = { ALL: requests.length, SERVICE: 0, REQUEST_BILL: 0, WATER_ICE: 0, OTHER: 0 };
    requests.forEach((req) => {
      const cat = categorizeReason(req.reason);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (reasonFilter === 'ALL') return requests;
    return requests.filter((req) => categorizeReason(req.reason) === reasonFilter);
  }, [requests, reasonFilter]);

  const longestWaitRequest = useMemo(() => {
    const openOnly = requests.filter(
      (req) =>
        req.status === SERVICE_REQUEST_STATUSES.PENDING ||
        req.status === SERVICE_REQUEST_STATUSES.CLAIMED,
    );
    const pool = openOnly.length > 0 ? openOnly : requests;
    if (pool.length === 0) return null;
    return [...pool].sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
    )[0];
  }, [requests]);

  const longestTimer = longestWaitRequest
    ? formatClockFromCreatedAt(longestWaitRequest.createdAt, nowMs)
    : '00:00';
  const longestOverdue = longestWaitRequest
    ? isServiceRequestOverdue(longestWaitRequest, nowMs)
    : false;
  const longestReasonLabel = longestWaitRequest
    ? getServiceRequestReasonMeta(longestWaitRequest.reason, language).label
    : '';
  const longestTableLabel = longestWaitRequest
    ? formatOrderSource(longestWaitRequest, { language })
    : '';

  const pendingRequests = useMemo(
    () =>
      filteredRequests.filter((req) => req.status === SERVICE_REQUEST_STATUSES.PENDING),
    [filteredRequests],
  );
  const claimedRequests = useMemo(
    () =>
      filteredRequests.filter((req) => req.status === SERVICE_REQUEST_STATUSES.CLAIMED),
    [filteredRequests],
  );

  const showGroupedSections = statusFilter === 'OPEN';

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up">
      {/* Top Band: Longest Wait Dark Hero + Right Filter Panel */}
      <section className="grid grid-cols-1 gap-3.5 lg:grid-cols-[310px_minmax(0,1fr)]">
        {/* Longest Wait Card */}
        <div className="rounded-[22px] bg-[var(--qros-forest)] p-4 text-white shadow-[0_10px_24px_rgba(23,72,42,0.16)] sm:px-6 sm:py-5">
          {/* Desktop layout */}
          <div className="hidden h-full flex-col justify-between sm:flex">
            <p className="[font-family:var(--qros-font-script)] text-[22px] leading-none text-[var(--qros-lime)]">
              {isEn ? 'Longest wait' : 'Đợi lâu nhất'}
            </p>
            <div className="my-2 flex items-center gap-3">
              <span className="[font-family:var(--qros-font-head)] text-[56px] leading-none tracking-wide">
                {longestTimer}
              </span>
              {longestOverdue && (
                <span className="rounded-full bg-[var(--qros-orange)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  {isEn ? 'OVERDUE' : 'TRỄ'}
                </span>
              )}
            </div>
            <p className="truncate text-sm font-bold text-white/90">
              {longestWaitRequest
                ? `${longestTableLabel} · ${longestReasonLabel}`
                : isEn
                  ? 'No active requests'
                  : 'Không có yêu cầu đang chờ'}
            </p>
          </div>

          {/* Mobile compact layout */}
          <div className="flex items-center justify-between gap-2 sm:hidden">
            <div className="min-w-0">
              <p className="[font-family:var(--qros-font-script)] text-[17px] leading-none text-[var(--qros-lime)]">
                {isEn ? 'Longest wait' : 'Đợi lâu nhất'}
              </p>
              <p className="mt-1 truncate text-xs font-bold text-white/90">
                {longestWaitRequest
                  ? `${longestTableLabel} · ${longestReasonLabel}`
                  : isEn
                    ? 'No active requests'
                    : 'Không có yêu cầu đang chờ'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {longestOverdue && (
                <span className="rounded-full bg-[var(--qros-orange)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  {isEn ? 'OVERDUE' : 'TRỄ'}
                </span>
              )}
              <span className="[font-family:var(--qros-font-head)] text-3xl leading-none tracking-wide">
                {longestTimer}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Card */}
        <ServiceRequestFilters
          copy={copy}
          isEn={isEn}
          statusFilter={statusFilter}
          onSelectStatus={setStatusFilter}
          reasonFilter={reasonFilter}
          onSelectReason={setReasonFilter}
          reasonCounts={reasonCounts}
          mineOnly={mineOnly}
          onToggleMineOnly={setMineOnly}
          tableIdFilter={tableIdFilter}
          tableFilterLabel={tableFilterLabel}
          onClearTableFilter={clearTableFilter}
          summary={summary}
          onRefresh={handleRefresh}
          isFetching={isFetching}
          refreshAriaLabel={isEn ? 'Refresh queue' : 'Làm mới hàng đợi'}
        />
      </section>

      {!wsConnected && (
        <div className="flex items-center gap-2 rounded-[20px] border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-extrabold text-[var(--qros-orange)]">
          <WifiOff size={15} className="shrink-0" />
          <span>{copy.liveDisconnected}</span>
        </div>
      )}

      <AiNoteTriageCard
        namespace="serviceRequests"
        locked={!canUseAiOps}
        onRequestUpgrade={() => setUpgradeOpen(true)}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)]/80"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-[var(--qros-orange)]/40 bg-[var(--qros-white)] p-8 text-center shadow-sm">
          <AlertCircle size={32} className="mb-3 text-[var(--qros-orange)]" />
          <p className="font-['Anton'] text-lg tracking-wide text-[var(--qros-ink)]">
            {copy.loadError}
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--qros-orange)]">
            {buildErrorMessage(error, { includeDetails: false })}
          </p>
          <button
            type="button"
            onClick={handleRefresh}
            className="qros-admin-btn-pri mt-4 !rounded-full !px-5 !py-2 text-xs"
          >
            {isEn ? 'Retry' : 'Thử lại ngay'}
          </button>
        </div>
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          icon={BellRing}
          message={
            statusFilter === 'OPEN' && !mineOnly && !tableIdFilter && reasonFilter === 'ALL'
              ? copy.emptyOpen
              : copy.emptyFiltered
          }
        />
      ) : showGroupedSections ? (
        <div className="space-y-5">
          {pendingRequests.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-2.5 px-1">
                <h2 className="[font-family:var(--qros-font-head)] text-lg font-normal uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {isEn ? 'NEEDS CLAIM' : 'CẦN NHẬN'}
                </h2>
                <span className="hidden text-xs font-medium text-[var(--qros-muted)] sm:inline">
                  {isEn
                    ? 'Sorted by wait time, oldest first'
                    : 'Xếp theo thời gian chờ, trễ nhất lên đầu'}
                </span>
              </div>
              <div className="space-y-2.5">
                {pendingRequests.map((request) => (
                  <ServiceRequestCard
                    key={request.id}
                    request={request}
                    copy={copy}
                    language={language}
                    currentUser={currentUser}
                    nowMs={nowMs}
                    isActing={actingId === request.id}
                    onClaim={handleClaim}
                    onResolve={handleResolve}
                    onCancel={handleCancel}
                  />
                ))}
              </div>
            </section>
          )}

          {claimedRequests.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-2.5 px-1">
                <h2 className="[font-family:var(--qros-font-head)] text-lg font-normal uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {isEn ? 'IN PROGRESS' : 'ĐANG XỬ LÝ'}
                </h2>
                <span className="hidden text-xs font-medium text-[var(--qros-muted)] sm:inline">
                  {isEn
                    ? 'Tap Resolve once service is completed'
                    : 'Bấm Hoàn thành khi đã phục vụ xong'}
                </span>
              </div>
              <div className="space-y-2.5">
                {claimedRequests.map((request) => (
                  <ServiceRequestCard
                    key={request.id}
                    request={request}
                    copy={copy}
                    language={language}
                    currentUser={currentUser}
                    nowMs={nowMs}
                    isActing={actingId === request.id}
                    onClaim={handleClaim}
                    onResolve={handleResolve}
                    onCancel={handleCancel}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredRequests.map((request) => (
            <ServiceRequestCard
              key={request.id}
              request={request}
              copy={copy}
              language={language}
              currentUser={currentUser}
              nowMs={nowMs}
              isActing={actingId === request.id}
              onClaim={handleClaim}
              onResolve={handleResolve}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}

      <UpgradeProModal
        isOpen={upgradeOpen}
        feature={PLAN_FEATURES.AI_OPERATIONS_SUITE}
        isAdmin={isAdmin}
        canViewBilling={canViewBilling}
        onClose={() => setUpgradeOpen(false)}
      />
    </div>
  );
};

export default ServiceRequestQueue;
