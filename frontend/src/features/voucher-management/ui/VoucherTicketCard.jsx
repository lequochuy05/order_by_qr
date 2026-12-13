import { useState } from 'react';
import { Check, Copy, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { VOUCHER_STATUSES } from '@entities/voucher';
import { formatDate, formatNumber, formatPercent, formatUnlimited, parseBusinessDate } from '@shared/lib';
import { showSuccessToast } from '@shared/lib/toast.js';

const getRelativeDaysText = (validTo) => {
  const end = parseBusinessDate(validTo);
  if (!end) return '';
  const diffDays = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays > 0) return `Còn ${formatNumber(diffDays)} ngày`;
  if (diffDays === 0) return 'Hết hạn hôm nay';
  return `Quá hạn ${formatNumber(Math.abs(diffDays))} ngày`;
};

const VoucherTicketCard = ({
  voucher,
  statusInfo,
  onToggleActive,
  onEdit,
  onDuplicate,
  onDelete,
  isToggling = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isActive = statusInfo.value === VOUCHER_STATUSES.ACTIVE;
  const isMuted = !isActive;
  const isPercent = Boolean(voucher.discountPercent);
  const used = Number(voucher.usedCount || 0);
  const limit = Number(voucher.usageLimit || 0);
  const remaining = limit > 0 ? Math.max(0, limit - used) : null;
  const usagePercent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const relativeDays = getRelativeDaysText(voucher.validTo);

  const stubClass = isMuted
    ? 'bg-[var(--qros-surface-muted)] text-[var(--qros-muted)]'
    : isPercent
      ? 'bg-[var(--qros-orange)] text-white'
      : 'bg-[var(--qros-forest)] text-[var(--qros-lime)]';

  const statusPillClass = isActive
    ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
    : statusInfo.value === VOUCHER_STATUSES.INACTIVE
      ? 'bg-[var(--qros-cream)] text-[var(--qros-muted)]'
      : 'bg-[var(--qros-orange)] text-white';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard?.writeText(voucher.code);
      setCopied(true);
      showSuccessToast(`Đã sao chép mã ${voucher.code}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showSuccessToast(`Mã voucher: ${voucher.code}`);
    }
  };

  return (
    <article className="relative flex min-w-0 overflow-hidden rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-[0_4px_14px_rgba(23,72,42,0.05)] transition hover:shadow-[0_10px_24px_rgba(23,72,42,0.09)]">
      {/* Left Discount Stub */}
      <div
        className={`relative flex w-[114px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-[var(--qros-cream)] px-2.5 py-4 text-center sm:w-[132px] ${stubClass}`}
      >
        {/* Ticket notches */}
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[var(--qros-cream)]"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-[var(--qros-cream)]"
        />

        <span className="[font-family:var(--qros-font-script)] text-base leading-none opacity-90 sm:text-lg">
          Giảm
        </span>
        <span className="mt-1 [font-family:var(--qros-font-head)] text-[28px] leading-none tracking-tight sm:text-[32px]">
          {isPercent
            ? formatPercent(voucher.discountPercent)
            : formatNumber(voucher.discountAmount)}
        </span>
        <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider opacity-90">
          {isPercent ? 'TỔNG BILL' : 'VND'}
        </span>
      </div>

      {/* Right Ticket Body */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4">
        {/* Row 1: Status badge + relative days + kebab */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${statusPillClass}`}
            >
              {statusInfo.text}
            </span>
            {relativeDays && (
              <span className="truncate text-[11px] font-bold text-[var(--qros-muted)]">
                {relativeDays}
              </span>
            )}
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`Tùy chọn cho ${voucher.code}`}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]"
            >
              <MoreVertical size={15} />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 z-40 w-40 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(voucher);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                  >
                    <Pencil size={13} />
                    <span>Chỉnh sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDuplicate?.(voucher);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                  >
                    <Copy size={13} />
                    <span>Nhân bản</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete?.(voucher.id);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] hover:bg-[var(--qros-soldout-bg)]"
                  >
                    <Trash2 size={13} />
                    <span>Xóa voucher</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Row 2: Voucher code + Copy */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 px-3 py-1 font-mono text-sm font-black uppercase tracking-wider text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            {voucher.code}
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]"
          >
            {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
            <span>{copied ? 'Đã chép' : 'Chép'}</span>
          </button>
        </div>

        {/* Row 3: Usage Progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--qros-muted)]">
            <span>
              Đã dùng{' '}
              <strong className="font-extrabold text-[var(--qros-ink)]">
                {formatNumber(used)}
              </strong>{' '}
              {limit > 0 ? `/ ${formatNumber(limit)} lượt` : 'lượt · Không giới hạn'}
            </span>
            {remaining !== null && (
              <span>
                Còn <strong className="text-[var(--qros-ink)]">{formatNumber(remaining)}</strong>
              </span>
            )}
          </div>
          {limit > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
              <div
                className={`h-full rounded-full transition-all ${
                  isMuted
                    ? 'bg-[var(--qros-muted)]/50'
                    : usagePercent >= 90
                      ? 'bg-[var(--qros-orange)]'
                      : 'bg-[var(--qros-forest)]'
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          )}
        </div>

        {/* Row 4: Expiry + Toggle Switch + Edit */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-medium text-[var(--qros-muted)]">
            Hạn dùng{' '}
            <strong className="font-extrabold text-[var(--qros-ink)]">
              {formatDate(voucher.validTo, { fallback: formatUnlimited() })}
            </strong>
          </span>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(voucher.active)}
                disabled={isToggling}
                onClick={() => onToggleActive?.(voucher)}
                aria-label={`${voucher.code}: ${voucher.active ? 'Bật' : 'Tắt'}`}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:opacity-50 ${
                  voucher.active
                    ? 'bg-[var(--qros-forest)]'
                    : 'bg-[var(--qros-cream)] ring-1 ring-[var(--qros-line)]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full shadow-xs transition-transform ${
                    voucher.active ? 'translate-x-5 bg-[var(--qros-lime)]' : 'translate-x-0 bg-white'
                  }`}
                />
              </button>
              <span className="text-[11px] font-extrabold text-[var(--qros-ink)]">
                {voucher.active ? 'Bật' : 'Tắt'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onEdit?.(voucher)}
              className="inline-flex h-8 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)]"
            >
              Sửa
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default VoucherTicketCard;
