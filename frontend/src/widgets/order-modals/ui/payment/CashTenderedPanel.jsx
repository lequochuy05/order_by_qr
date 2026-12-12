import React, { useMemo } from 'react';
import { Banknote, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatCompactCurrency, formatCurrency } from '@shared/lib';

const QUICK_DENOMINATIONS = [50000, 100000, 200000, 500000];

/**
 * Calculates smart rounding options for cash payments.
 * For example, if amount is 135,000:
 * - Next 10k: 140,000
 * - Next 50k: 150,000
 * - Next 100k: 200,000
 */
const getSmartSuggestions = (amount) => {
  if (!amount || amount <= 0) return [];
  const suggestions = new Set();

  // Round up to next 10,000
  const next10k = Math.ceil(amount / 10000) * 10000;
  if (next10k > amount) suggestions.add(next10k);

  // Round up to next 50,000
  const next50k = Math.ceil(amount / 50000) * 50000;
  if (next50k > amount && next50k !== next10k) suggestions.add(next50k);

  // Round up to next 100,000
  const next100k = Math.ceil(amount / 100000) * 100000;
  if (next100k > amount && !suggestions.has(next100k)) suggestions.add(next100k);

  return Array.from(suggestions).slice(0, 3);
};

const CashTenderedPanel = ({ finalAmount = 0, cashReceived = '', onChangeCashReceived }) => {
  const numericCash = Number(cashReceived) || 0;
  const isInsufficient = numericCash > 0 && numericCash < finalAmount;
  const changeAmount = Math.max(0, numericCash - finalAmount);
  const smartSuggestions = useMemo(() => getSmartSuggestions(finalAmount), [finalAmount]);

  const handleSelectDenomination = (value) => {
    onChangeCashReceived(value);
  };

  const handleAddDenomination = (denom) => {
    onChangeCashReceived((prev) => (Number(prev) || 0) + denom);
  };

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-sm transition-colors">
      <div className="flex items-center justify-between">
        <label
          htmlFor="cash-tendered-input"
          className="flex items-center gap-2 text-sm font-extrabold text-[var(--qros-ink)]"
        >
          <Banknote size={18} className="text-[var(--qros-forest-ink)]" />
          Tiền khách đưa
        </label>
        {numericCash > 0 && (
          <button
            type="button"
            onClick={() => onChangeCashReceived('')}
            className="text-xs font-bold text-[var(--qros-muted)] transition hover:text-[var(--qros-orange)]"
          >
            Nhập lại
          </button>
        )}
      </div>

      {/* Main input for cash handed */}
      <div className="relative">
        <input
          id="cash-tendered-input"
          type="number"
          min="0"
          step="1000"
          value={cashReceived}
          onChange={(e) => onChangeCashReceived(e.target.value)}
          placeholder={`Mặc định: ${formatCurrency(finalAmount)}`}
          className={`w-full rounded-2xl border bg-[var(--qros-cream)]/60 py-3 pl-4 pr-14 font-mono text-lg font-black tracking-wide text-[var(--qros-ink)] transition-all [appearance:textfield] placeholder:font-sans placeholder:text-sm placeholder:font-semibold placeholder:tracking-normal placeholder:text-[var(--qros-muted)]/70 focus:outline-none focus:ring-2 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
            isInsufficient
              ? 'border-[var(--qros-orange)] focus:border-[var(--qros-orange)] focus:ring-[var(--qros-orange)]/25'
              : 'border-[var(--qros-line)] focus:border-[var(--qros-forest)] focus:ring-[var(--qros-lime)]/40'
          }`}
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black tracking-wider text-[var(--qros-muted)]">
          VND
        </span>
      </div>

      {/* Quick Denomination Buttons */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSelectDenomination(finalAmount)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${
              numericCash === finalAmount
                ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm'
                : 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
            }`}
          >
            Đủ tiền ({formatCurrency(finalAmount)})
          </button>

          {smartSuggestions.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleSelectDenomination(amount)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                numericCash === amount
                  ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm'
                  : 'border border-[var(--qros-forest)]/25 bg-[var(--qros-white)] text-[var(--qros-forest-ink)] hover:bg-[var(--qros-cream)]'
              }`}
            >
              {formatCurrency(amount)}
            </button>
          ))}
        </div>

        {/* Standard VN Currency Quick Keys */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-bold text-[var(--qros-muted)]">Thêm:</span>
          {QUICK_DENOMINATIONS.map((denom) => (
            <button
              key={denom}
              type="button"
              onClick={() => handleAddDenomination(denom)}
              className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-2.5 py-1 text-[11px] font-extrabold text-[var(--qros-ink)] transition-colors hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-forest-ink)]"
            >
              +{formatCompactCurrency(denom)}
            </button>
          ))}
        </div>
      </div>

      {/* Change / Warning feedback */}
      {numericCash > 0 && (
        <div
          className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-colors ${
            isInsufficient
              ? 'border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)]'
              : 'border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/20 text-[var(--qros-forest-ink)]'
          }`}
        >
          <div className="flex items-center gap-2">
            {isInsufficient ? (
              <AlertCircle size={18} className="shrink-0 text-[var(--qros-orange)]" />
            ) : (
              <CheckCircle2 size={18} className="shrink-0 text-[var(--qros-forest-ink)]" />
            )}
            <span className="text-xs font-extrabold uppercase tracking-wider">
              {isInsufficient ? 'Khách đưa thiếu' : 'Tiền thừa trả khách'}
            </span>
          </div>
          <span
            className={`font-mono text-base font-black ${
              isInsufficient
                ? 'text-[var(--qros-orange)]'
                : 'text-[var(--qros-forest-ink)]'
            }`}
          >
            {isInsufficient
              ? formatCurrency(finalAmount - numericCash)
              : formatCurrency(changeAmount)}
          </span>
        </div>
      )}
    </div>
  );
};

export default CashTenderedPanel;
