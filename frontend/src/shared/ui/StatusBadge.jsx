import { createElement } from 'react';

const TONE_CLASSES = {
  neutral: 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]',
  muted: 'border-transparent bg-[var(--qros-surface-muted)] text-[var(--qros-muted)]',
  brand: 'border-[var(--qros-forest)]/45 bg-[var(--qros-white)] text-[var(--qros-forest-ink)]',
  accent:
    'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/30 text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
  'solid-accent': 'border-transparent bg-[var(--qros-lime)] text-[var(--qros-forest)]',
  'solid-brand': 'border-transparent bg-[var(--qros-forest)] text-[var(--qros-lime)]',
  'solid-warning': 'border-transparent bg-[var(--qros-orange)] text-[var(--qros-on-dark)]',
  danger:
    'border-[var(--qros-orange)]/35 bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)] dark:text-[var(--qros-orange)]',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  warning:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  info: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
  cancelled:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  expired:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
};

const SIZE_CLASSES = {
  xs: 'px-2.5 py-0.5 text-[10px] font-bold',
  sm: 'px-2.5 py-0.5 text-[11px] font-extrabold',
  md: 'px-3 py-1 text-[11px] font-extrabold',
};

/**
 * Shared semantic status pill / badge across tables, cards, and headers.
 */
const StatusBadge = ({
  tone = 'neutral',
  size = 'sm',
  icon,
  className = '',
  children,
  ...props
}) => {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.neutral;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border leading-tight ${toneClass} ${sizeClass} ${className}`}
      {...props}
    >
      {icon && createElement(icon, { size: 12, className: 'shrink-0' })}
      {children}
    </span>
  );
};

export default StatusBadge;
