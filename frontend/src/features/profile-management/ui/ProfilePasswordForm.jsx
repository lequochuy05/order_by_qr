import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';

import ProfilePasswordField from './ProfilePasswordField.jsx';

const ProfilePasswordForm = ({
  passwordForm,
  setPasswordForm,
  errors,
  savingPassword,
  showPasswords,
  setShowPasswords,
  strength,
  passwordRules,
  onSubmit,
}) => (
  <section className="qros-admin-tray min-w-0 transition-all duration-300">
    <div className="mb-6 flex min-w-0 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="qros-admin-ic qros-ic-2 !h-12 !w-12 shrink-0 !rounded-2xl">
          <Lock size={22} />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-black tracking-tight text-[var(--qros-ink)]">Đổi mật khẩu</h2>
          <p className="text-sm font-medium text-[var(--qros-muted)]">
            Yêu cầu mật khẩu hiện tại để bảo vệ tài khoản.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowPasswords((prev) => !prev)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition-all hover:border-[var(--qros-forest)] hover:text-[var(--qros-forest-ink)] active:scale-95"
        title={showPasswords ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>

    <form onSubmit={onSubmit} className="grid gap-5 lg:grid-cols-3">
      <ProfilePasswordField
        label="Mật khẩu hiện tại"
        value={passwordForm.currentPassword}
        visible={showPasswords}
        error={errors.currentPassword}
        onChange={(value) => setPasswordForm((prev) => ({ ...prev, currentPassword: value }))}
      />
      <ProfilePasswordField
        label="Mật khẩu mới"
        value={passwordForm.newPassword}
        visible={showPasswords}
        error={errors.newPassword}
        onChange={(value) => setPasswordForm((prev) => ({ ...prev, newPassword: value }))}
      />
      <ProfilePasswordField
        label="Xác nhận mật khẩu"
        value={passwordForm.confirmPassword}
        visible={showPasswords}
        error={errors.confirmPassword}
        onChange={(value) => setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))}
      />

      <div className="lg:col-span-3">
        <div className="mb-6 grid gap-3 md:grid-cols-[260px_1fr]">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span className="text-[var(--qros-muted)]">Độ mạnh mật khẩu</span>
              <span className={strength.meta.textClass}>
                {passwordForm.newPassword ? strength.meta.label : 'Chưa nhập'}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--qros-cream)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${strength.meta.barClass}`}
                style={{
                  width: `${Math.max(strength.passed, passwordForm.newPassword ? 1 : 0) * 25}%`,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {passwordRules.map((rule) => {
              const passed = rule.test(passwordForm.newPassword);
              return (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                    passed
                      ? 'border-[var(--qros-forest)]/30 bg-[var(--qros-lime)]/30 text-[var(--qros-forest-ink)]'
                      : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                  }`}
                >
                  <CheckCircle2 size={13} />
                  {rule.label}
                </span>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="qros-admin-btn-pri !px-6 !py-3 !text-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {savingPassword ? <Loader2 className="animate-spin" size={17} /> : <Lock size={17} />}
          Cập nhật mật khẩu
        </button>
      </div>
    </form>
  </section>
);

export default ProfilePasswordForm;
