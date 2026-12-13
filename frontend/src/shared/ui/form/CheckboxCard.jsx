const FOREST_TONE = {
  cardActive: 'border-[var(--qros-forest)]/35 bg-[var(--qros-cream)]',
  trackActive: 'bg-[var(--qros-forest)] shadow-xs',
  focusRing: 'peer-focus-visible:ring-[var(--qros-lime)]/40',
};

const TONE_STYLES = {
  forest: FOREST_TONE,
  indigo: FOREST_TONE,
  primary: FOREST_TONE,
  orange: {
    cardActive: 'border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10',
    trackActive: 'bg-[var(--qros-orange)] shadow-xs',
    focusRing: 'peer-focus-visible:ring-[var(--qros-orange)]/25',
  },
  green: {
    cardActive: 'border-[var(--qros-forest)]/35 bg-[var(--qros-lime)]/20',
    trackActive: 'bg-[var(--qros-forest)] shadow-xs',
    focusRing: 'peer-focus-visible:ring-[var(--qros-lime)]/40',
  },
  red: {
    cardActive: 'border-[var(--qros-orange)]/45 bg-[var(--qros-orange)]/12',
    trackActive: 'bg-[var(--qros-orange)] shadow-xs',
    focusRing: 'peer-focus-visible:ring-[var(--qros-orange)]/25',
  },
};

const CheckboxCard = ({
  checked,
  onChange,
  label,
  description,
  tone = 'forest',
  disabled = false,
  className = '',
}) => {
  const isChecked = Boolean(checked);
  const styles = TONE_STYLES[tone] || TONE_STYLES.forest;

  return (
    <label
      className={`flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] border-2 px-4 py-2.5 transition-all select-none ${
        isChecked
          ? styles.cardActive
          : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/45 hover:border-[var(--qros-forest)]/35 hover:bg-[var(--qros-cream)]/75'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''} ${className}`}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={isChecked}
        onChange={(event) => onChange?.(event.target.checked, event)}
        disabled={disabled}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-extrabold tracking-tight text-[var(--qros-ink)]">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[11px] font-medium leading-snug text-[var(--qros-muted)]">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-all duration-200 peer-focus-visible:ring-4 ${styles.focusRing} ${
          isChecked ? styles.trackActive : 'bg-[var(--qros-line)]'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            isChecked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </label>
  );
};

export default CheckboxCard;
