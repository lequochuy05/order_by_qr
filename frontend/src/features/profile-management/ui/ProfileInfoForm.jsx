import { Mail, Phone, ShieldCheck, User } from 'lucide-react';

import { formatRole } from '@shared/lib';
import { FormError, SaveButton } from '@shared/ui';

const ProfileInfoForm = ({
  profile,
  setProfile,
  errors,
  savingProfile,
  profileChanged,
  onSubmit,
  disabled = false,
}) => (
  <section className="qros-admin-tray min-w-0 transition-all duration-300">
    <div className="mb-6 flex min-w-0 items-center gap-3.5">
      <div className="qros-admin-ic qros-ic-1 !h-12 !w-12 shrink-0 !rounded-2xl">
        <User size={22} />
      </div>
      <div className="min-w-0">
        <h2 className="text-lg font-black tracking-tight text-[var(--qros-ink)]">
          Thông tin cá nhân
        </h2>
        <p className="text-sm font-medium text-[var(--qros-muted)]">
          Cập nhật thông tin hiển thị trong hệ thống quản trị.
        </p>
      </div>
    </div>

    <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2">
      <label className="space-y-2">
        <span className="text-sm font-bold text-[var(--qros-ink)]">Họ và tên</span>
        <div className="relative">
          <User
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={18}
          />
          <input
            value={profile.fullName}
            disabled={disabled}
            onChange={(event) => setProfile((prev) => ({ ...prev, fullName: event.target.value }))}
            className={`w-full rounded-2xl border bg-[var(--qros-white)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--qros-ink)] outline-none transition-all focus:ring-2 focus:ring-[var(--qros-orange)]/20 ${
              errors.fullName
                ? 'border-rose-300 focus:border-rose-500'
                : 'border-[var(--qros-line)] focus:border-[var(--qros-orange)]'
            }`}
          />
        </div>
        {errors.fullName && <FormError message={errors.fullName} />}
      </label>

      <label className="space-y-2">
        <span className="text-sm font-bold text-[var(--qros-ink)]">Số điện thoại</span>
        <div className="relative">
          <Phone
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={18}
          />
          <input
            value={profile.phone}
            disabled={disabled}
            onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))}
            placeholder="VD: 0912345678"
            className={`w-full rounded-2xl border bg-[var(--qros-white)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--qros-ink)] outline-none transition-all focus:ring-2 focus:ring-[var(--qros-orange)]/20 ${
              errors.phone
                ? 'border-rose-300 focus:border-rose-500'
                : 'border-[var(--qros-line)] focus:border-[var(--qros-orange)]'
            }`}
          />
        </div>
        {errors.phone && <FormError message={errors.phone} />}
      </label>

      <label className="space-y-2">
        <span className="text-sm font-bold text-[var(--qros-ink)]">Email đăng nhập</span>
        <div className="relative">
          <Mail
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={18}
          />
          <input
            value={profile.email}
            disabled
            className="w-full cursor-not-allowed rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--qros-muted)] outline-none"
          />
        </div>
      </label>

      <label className="space-y-2">
        <span className="text-sm font-bold text-[var(--qros-ink)]">Vai trò</span>
        <div className="relative">
          <ShieldCheck
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
            size={18}
          />
          <input
            value={formatRole(profile.role)}
            disabled
            className="w-full cursor-not-allowed rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)] py-3 pl-11 pr-4 text-sm font-medium text-[var(--qros-muted)] outline-none"
          />
        </div>
      </label>

      <div className="md:col-span-2">
        <SaveButton
          type="submit"
          saving={savingProfile}
          disabled={disabled || savingProfile || !profileChanged}
        />
      </div>
    </form>
  </section>
);

export default ProfileInfoForm;
