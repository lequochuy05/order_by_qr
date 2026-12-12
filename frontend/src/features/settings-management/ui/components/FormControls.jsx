import { createElement } from 'react';

import { TextField as SharedTextField } from '@shared/ui';

export const SectionHeader = ({ icon, title, subtitle }) => (
  <div className="mb-6 flex min-w-0 items-start gap-3.5">
    <div className="qros-admin-ic qros-ic-1 !h-12 !w-12 shrink-0 !rounded-2xl">
      {createElement(icon, { size: 22 })}
    </div>
    <div className="min-w-0">
      <h2 className="text-xl font-black tracking-tight text-[var(--qros-ink)]">{title}</h2>
      <p className="mt-0.5 text-sm font-medium text-[var(--qros-muted)]">{subtitle}</p>
    </div>
  </div>
);

export const SettingsGroup = ({ title, description, children, className = '' }) => (
  <div
    className={`min-w-0 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-5 ${className}`}
  >
    {(title || description) && (
      <div className="mb-4">
        {title && (
          <h3 className="text-sm font-black tracking-tight text-[var(--qros-ink)]">{title}</h3>
        )}
        {description && (
          <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">{description}</p>
        )}
      </div>
    )}
    {children}
  </div>
);

export const TextField = ({
  label,
  description,
  value,
  onChange,
  error,
  className = '',
  inputClassName = '',
  ...props
}) => (
  <div className={`min-w-0 space-y-2 ${className}`}>
    {label && <span className="block text-sm font-bold text-[var(--qros-ink)]">{label}</span>}
    {description && (
      <span className="block text-xs font-medium text-[var(--qros-muted)]">{description}</span>
    )}
    <SharedTextField
      value={value}
      onChange={(nextValue) => onChange?.(nextValue)}
      error={error}
      inputClassName={`h-11 rounded-2xl bg-[var(--qros-white)] px-3.5 ${inputClassName}`}
      {...props}
    />
  </div>
);

export const ToggleRow = ({ icon, title, description, checked, onChange }) => (
  <label className="flex min-w-0 cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 transition-all duration-200 hover:border-[var(--qros-orange)]/60 hover:bg-[var(--qros-cream)]/40">
    <span className="flex min-w-0 items-start gap-3.5">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--qros-cream)] text-[var(--qros-forest-ink)] border border-[var(--qros-line)]">
        {createElement(icon, { size: 18 })}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-[var(--qros-ink)]">{title}</span>
        <span className="text-xs font-medium text-[var(--qros-muted)] mt-0.5 block">
          {description}
        </span>
      </span>
    </span>
    <input
      type="checkbox"
      checked={Boolean(checked)}
      onChange={(event) => onChange(event.target.checked)}
      className="h-5 w-5 shrink-0 accent-[var(--qros-orange)] cursor-pointer"
    />
  </label>
);
