import { CheckCircle2, Tag } from 'lucide-react';
import { formatCurrency } from '@shared/lib';

const VoucherBox = ({
  voucherCode,
  onInputChange,
  onApply,
  loading,
  error,
  voucherValid,
  voucherRequiresApply,
  discountAmount,
  disabled = false,
}) => (
  <div className="space-y-2.5 animate-in slide-in-from-bottom-2 duration-300">
    <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
      Ưu đãi & Khuyến mãi
    </label>
    <div className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Tag
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
          size={16}
        />
        <input
          type="text"
          disabled={disabled || loading}
          className="w-full min-w-0 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2.5 pl-10 pr-3 text-sm font-bold uppercase text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/60 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 disabled:cursor-not-allowed disabled:opacity-60 sm:pr-4"
          placeholder="NHẬP MÃ GIẢM GIÁ"
          value={voucherCode}
          onChange={onInputChange}
        />
      </div>
      <button
        type="button"
        onClick={onApply}
        disabled={disabled || loading || !voucherCode.trim()}
        className="shrink-0 rounded-full bg-[var(--qros-forest)] px-4 text-xs font-extrabold text-[var(--qros-lime)] shadow-sm transition-all hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:shadow-none sm:px-5"
      >
        Áp dụng
      </button>
    </div>
    {error && <p className="ml-1 text-xs font-bold text-[var(--qros-orange)]">{error}</p>}
    {voucherRequiresApply && !error && (
      <p className="ml-1 text-xs font-bold text-[var(--qros-orange)]">
        Mã voucher chưa được áp dụng.
      </p>
    )}
    {voucherValid && voucherCode && !voucherRequiresApply && (
      <p className="ml-1 flex items-center gap-1 font-mono text-xs font-extrabold text-[var(--qros-forest-ink)]">
        <CheckCircle2 size={13} /> Voucher hợp lệ: -{formatCurrency(discountAmount)}
      </p>
    )}
  </div>
);

export default VoucherBox;
