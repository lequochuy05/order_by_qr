import { Lock } from 'lucide-react';

import { FormError } from '@shared/ui';

const ProfilePasswordField = ({ label, value, visible, error, onChange }) => (
  <label className="min-w-0 space-y-2">
    <span className="text-sm font-bold text-[var(--qros-ink)]">{label}</span>
    <div className="relative">
      <Lock
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
        size={18}
      />
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full rounded-2xl border bg-[var(--qros-white)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--qros-ink)] outline-none transition-all focus:ring-2 focus:ring-[var(--qros-orange)]/20 ${
          error
            ? 'border-rose-300 focus:border-rose-500'
            : 'border-[var(--qros-line)] focus:border-[var(--qros-orange)]'
        }`}
      />
    </div>
    {error && <FormError message={error} />}
  </label>
);

export default ProfilePasswordField;
