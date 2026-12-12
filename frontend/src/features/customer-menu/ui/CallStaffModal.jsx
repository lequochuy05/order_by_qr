import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock3,
  Droplets,
  HandHelping,
  Loader2,
  MessageSquarePlus,
  ReceiptText,
  Sparkles,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react';

import {
  getServiceRequestReasonMeta,
  MAX_SERVICE_REQUEST_NOTE_LENGTH,
  SERVICE_REQUEST_REASONS,
  SERVICE_REQUEST_STATUSES,
} from '@entities/service-request';
import { formatDurationSeconds, formatTime } from '@shared/lib';
import { SharedModal } from '@shared/ui';

const REASON_ICONS = {
  Droplets,
  Utensils,
  Sparkles,
  HandHelping,
  ReceiptText,
  MessageSquarePlus,
  BellRing,
};

const renderReasonIcon = (iconName, size = 20) => {
  const Icon = REASON_ICONS[iconName] || BellRing;
  return <Icon size={size} strokeWidth={2} className="shrink-0" />;
};

const CallStaffModal = ({
  isOpen,
  onClose,
  selectedReason,
  onSelectReason,
  note,
  onChangeNote,
  validationError,
  openRequests = [],
  recentClosedRequests = [],
  activeReasons = [],
  openCount = 0,
  maxOpenRequests = 3,
  cooldownSeconds = 0,
  isSubmitting = false,
  cancellingId = null,
  wsConnected = true,
  onSubmit,
  onCancelRequest,
}) => {
  const activeReasonSet = new Set(activeReasons);
  const reachedOpenLimit = openCount >= maxOpenRequests;
  const allReasonsActive = SERVICE_REQUEST_REASONS.every((reason) =>
    activeReasonSet.has(reason.code),
  );
  const submitDisabled =
    isSubmitting ||
    cooldownSeconds > 0 ||
    reachedOpenLimit ||
    allReasonsActive ||
    activeReasonSet.has(selectedReason);

  const visibleRequests = [...openRequests, ...recentClosedRequests];

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      placement="bottom"
      closeOnBackdrop={true}
      ariaLabel="Gọi nhân viên hỗ trợ"
      backdropClassName="bg-[var(--qros-forest)]/55 backdrop-blur-[8px] !p-0 transition-opacity"
      className="qros-menu !max-h-[calc(100dvh-64px)] sm:!max-h-[calc(100dvh-80px)] !w-full !max-w-[430px] md:!max-w-[390px] !rounded-t-[22px] !rounded-b-none !border-0 !bg-[var(--qros-cream)] !p-0 !ring-0 !shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:!bg-[var(--qros-cream)]"
    >
      {/* Top dark-green header strip: height ~56, 1px lime top border, 44x44 close button on right */}
      <div className="flex h-[56px] shrink-0 items-center justify-end rounded-t-[22px] border-t border-[var(--qros-lime)] bg-[var(--qros-forest)] px-[16px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại gọi nhân viên"
          className="flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/35 bg-white/10 text-white transition-transform active:scale-95"
        >
          <X size={20} strokeWidth={2.2} />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="qros-menu-no-scrollbar flex-1 overflow-y-auto px-[20px] pt-[14px] pb-[10px]">
        {/* Centered Heading */}
        <div className="text-center">
          <h2 className="qros-menu-condensed text-[40px] uppercase leading-[1.02] text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
            GỌI NHÂN VIÊN
          </h2>
          <p className="qros-menu-lobster -mt-[2px] text-[34px] leading-[1.12] text-[var(--qros-orange)]">
            Hỗ trợ ngay
          </p>
          <p className="mx-auto mt-[4px] max-w-[320px] text-[15px] font-medium leading-[1.32] text-[var(--qros-muted)]">
            Chọn nhu cầu bên dưới để phục vụ đến hỗ trợ ngay.
          </p>
        </div>

        {!wsConnected && (
          <div className="mt-[12px] flex items-center gap-2 rounded-[14px] border border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] px-3 py-2 text-[12px] font-semibold text-[var(--qros-danger-ink)]">
            <WifiOff size={15} className="shrink-0" />
            <span>
              Kết nối trực tiếp đang gián đoạn. Vui lòng kéo làm mới để cập nhật trạng thái.
            </span>
          </div>
        )}

        {/* Active / recent requests tracker */}
        {visibleRequests.length > 0 && (
          <div className="mt-[12px] space-y-2">
            <span className="block text-[12px] font-bold uppercase tracking-wider text-[var(--qros-muted)]">
              Yêu cầu của bàn ({openCount}/{maxOpenRequests} đang mở)
            </span>
            <div className="space-y-2">
              {visibleRequests.map((req) => {
                const reasonMeta = getServiceRequestReasonMeta(req.reason, 'vi');
                const isPending = req.status === SERVICE_REQUEST_STATUSES.PENDING;
                const isClaimed = req.status === SERVICE_REQUEST_STATUSES.CLAIMED;
                const isResolved = req.status === SERVICE_REQUEST_STATUSES.RESOLVED;

                return (
                  <div
                    key={req.id}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--qros-line)] bg-white p-3 text-[12px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-bold text-[var(--qros-ink)]">
                        <span className="text-[var(--qros-forest-ink)]">
                          {renderReasonIcon(reasonMeta.icon, 14)}
                        </span>
                        <span className="truncate">{reasonMeta.label}</span>
                        {req.createdAt && (
                          <span className="text-[10px] font-medium text-[var(--qros-muted)]">
                            • {formatTime(req.createdAt)}
                          </span>
                        )}
                      </div>
                      {req.note && (
                        <p className="mt-1 line-clamp-2 text-[11px] text-[var(--qros-muted)]">
                          “{req.note}”
                        </p>
                      )}
                      <p
                        className={`mt-1.5 flex items-center gap-1 text-[11px] font-semibold ${
                          isPending
                            ? 'text-[var(--qros-orange)]'
                            : isClaimed || isResolved
                              ? 'text-[var(--qros-forest-ink)]'
                              : 'text-[var(--qros-muted)]'
                        }`}
                      >
                        {isPending && (
                          <>
                            <Clock3 size={12} />
                            <span>Đang chờ nhân viên tiếp nhận...</span>
                          </>
                        )}
                        {isClaimed && (
                          <>
                            <CheckCircle2 size={12} />
                            <span>
                              {req.claimedByName
                                ? `Nhân viên ${req.claimedByName} đang đến bàn bạn.`
                                : 'Nhân viên đang đến hỗ trợ bàn bạn.'}
                            </span>
                          </>
                        )}
                        {isResolved && (
                          <>
                            <CheckCircle2 size={12} />
                            <span>Nhân viên đã hỗ trợ xong.</span>
                          </>
                        )}
                        {!isPending && !isClaimed && !isResolved && (
                          <span>Yêu cầu đã được hủy.</span>
                        )}
                      </p>
                    </div>
                    {isPending && (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(req.id)}
                        disabled={cancellingId === req.id}
                        className="relative shrink-0 cursor-pointer rounded-xl border border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] px-3 py-1.5 text-[11px] font-bold text-[var(--qros-danger-ink)] transition active:scale-95 disabled:opacity-50 before:absolute before:-inset-y-[6px] before:inset-x-0 before:content-['']"
                      >
                        {cancellingId === req.id ? 'Đang hủy...' : 'Hủy'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick reasons: 2x3 grid */}
        <div className="mt-[14px]">
          <p className="mb-[10px] text-[20px] font-bold uppercase leading-[1.2] text-[var(--qros-forest)] dark:text-[var(--qros-ink)]">
            CHỌN LÝ DO NHANH
          </p>

          <div className="grid grid-cols-2 gap-[10px]">
            {SERVICE_REQUEST_REASONS.map((reason) => {
              const isSelected = selectedReason === reason.code;
              const alreadyOpen = activeReasonSet.has(reason.code);

              return (
                <button
                  key={reason.code}
                  type="button"
                  disabled={alreadyOpen || isSubmitting}
                  onClick={() => onSelectReason(reason.code)}
                  aria-pressed={isSelected && !alreadyOpen}
                  className={`relative flex min-h-[86px] cursor-pointer flex-col items-center justify-center gap-[8px] rounded-[16px] border-[1.5px] bg-white px-[8px] py-[10px] text-center transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[var(--qros-white)] ${
                    isSelected && !alreadyOpen
                      ? 'border-[var(--qros-orange)] shadow-[0_2px_10px_rgba(196,71,26,0.12)]'
                      : 'border-[var(--qros-line)]'
                  }`}
                >
                  <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)]">
                    {renderReasonIcon(reason.icon, 20)}
                  </span>

                  <span className="text-[13px] font-bold leading-[1.2] text-[var(--qros-ink)]">
                    {reason.labelVi}
                  </span>

                  {alreadyOpen && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-[var(--qros-soldout-bg)] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--qros-danger-ink)]">
                      Đang chờ
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedReason === 'REQUEST_BILL' && (
            <p className="mt-2 rounded-[12px] border border-[var(--qros-line)] bg-white/80 px-3 py-1.5 text-[11px] font-medium text-[var(--qros-muted)] dark:border-[var(--qros-line)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-muted)]">
              Nhân viên sẽ tới bàn hỗ trợ thanh toán (không tự khóa việc gọi thêm món).
            </p>
          )}
        </div>

        {/* Note textarea */}
        <div className="mt-[12px]">
          <div className="mb-[6px] flex items-center justify-between gap-2">
            <label
              htmlFor="service-request-note-v2"
              className="text-[14px] font-bold leading-tight text-[var(--qros-ink)]"
            >
              Ghi chú thêm{' '}
              <span className="font-semibold">
                {selectedReason === 'OTHER'
                  ? '(bắt buộc tối thiểu 2 ký tự)'
                  : `(tùy chọn · tối đa ${MAX_SERVICE_REQUEST_NOTE_LENGTH} ký tự)`}
              </span>
            </label>
          </div>
          <textarea
            id="service-request-note-v2"
            rows={2}
            maxLength={MAX_SERVICE_REQUEST_NOTE_LENGTH}
            value={note}
            onChange={(event) => onChangeNote(event.target.value)}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'service-request-note-error' : undefined}
            placeholder="Ví dụ: Xin thêm 2 chén và ít khăn giấy..."
            className={`h-[60px] w-full resize-none rounded-[12px] border bg-white px-[14px] py-[10px] text-[13px] font-medium text-[var(--qros-ink)] outline-none transition-colors placeholder:text-[var(--qros-muted)]/60 dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)] dark:placeholder:text-[var(--qros-muted)]/60 ${
              validationError
                ? 'border-[var(--qros-orange)] focus:border-[var(--qros-orange)]'
                : 'border-[var(--qros-line)] focus:border-[var(--qros-forest)] dark:border-[var(--qros-line)] dark:focus:border-[var(--qros-lime)]'
            }`}
          />
          {validationError && (
            <p
              id="service-request-note-error"
              role="alert"
              className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-[var(--qros-orange)]"
            >
              <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </p>
          )}
        </div>

        {reachedOpenLimit && (
          <div className="mt-2 flex items-center gap-2 rounded-[14px] border border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] px-3 py-2 text-[12px] font-semibold text-[var(--qros-danger-ink)]">
            <AlertCircle size={15} className="shrink-0" />
            <span>Bàn đang có tối đa {maxOpenRequests} yêu cầu chờ xử lý.</span>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div
        className="shrink-0 bg-[var(--qros-cream)] px-[20px] pt-[10px] dark:bg-[var(--qros-cream)]"
        style={{ paddingBottom: 'calc(14px + var(--safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          disabled={submitDisabled}
          onClick={onSubmit}
          className="qros-menu-condensed flex h-[56px] min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qros-orange)] px-4 text-[20px] uppercase tracking-[0.03em] text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Đang gửi yêu cầu...</span>
            </>
          ) : cooldownSeconds > 0 ? (
            <>
              <Clock3 size={18} />
              <span>Gửi lại sau {formatDurationSeconds(cooldownSeconds, { compact: true })}</span>
            </>
          ) : (
            <span>GỬI YÊU CẦU NGAY</span>
          )}
        </button>
      </div>
    </SharedModal>
  );
};

export default CallStaffModal;
