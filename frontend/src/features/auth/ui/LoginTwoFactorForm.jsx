import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { formatDurationSeconds } from '@shared/lib';

const normalizeCodeInput = (value, isRecoveryMode) => {
  if (isRecoveryMode) {
    return value
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 9);
  }
  return value.replace(/\D/g, '').slice(0, 6);
};

const isCodeComplete = (value, isRecoveryMode) => {
  const trimmed = value.trim();
  if (isRecoveryMode) {
    return /^[A-Za-z0-9]{8}$/.test(trimmed.replace(/[\s-]/g, ''));
  }
  return /^[0-9]{6}$/.test(trimmed);
};

const LoginTwoFactorForm = ({
  email,
  twoFactorMethod = 'EMAIL_OTP',
  otp,
  onOtpChange,
  error,
  resendCooldown,
  rateLimitCooldown,
  isSubmitting,
  isResending,
  onBack,
  onResendOtp,
  onSubmit,
}) => {
  const isTotp = twoFactorMethod === 'TOTP';
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const recoveryActive = isTotp && useRecoveryCode;

  const handleToggleRecovery = () => {
    setUseRecoveryCode((prev) => !prev);
    onOtpChange('');
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[var(--qros-forest-ink)] transition-opacity hover:underline"
      >
        <ArrowLeft size={16} /> Quay lại đăng nhập
      </button>

      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[var(--qros-orange)] text-white shadow-md">
          {isTotp ? <Smartphone size={34} /> : <ShieldCheck size={34} />}
        </div>
        <h1 className="qros-auth-title">Xác Thực 2 Bước</h1>
        <p className="qros-auth-script">Bảo mật tài khoản quản trị</p>
        {isTotp ? (
          <p className="qros-auth-sub">
            {recoveryActive
              ? 'Nhập một trong các mã khôi phục dùng một lần (dạng XXXX-XXXX) cho tài khoản:'
              : 'Mở ứng dụng Authenticator và nhập mã 6 chữ số cho tài khoản:'}{' '}
            <span className="mt-1 inline-block font-mono font-semibold text-[var(--qros-ink)]">
              {email || 'email quản trị'}
            </span>
          </p>
        ) : (
          <p className="qros-auth-sub">
            Hệ thống đã gửi mã OTP 6 chữ số tới:{' '}
            <span className="mt-1 inline-block font-mono font-semibold text-[var(--qros-ink)]">
              {email || 'email quản trị'}
            </span>
          </p>
        )}
      </div>

      {error && (
        <div
          id="login-2fa-error"
          role="alert"
          className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit}>
        <label
          htmlFor="otp"
          className="mb-2 block text-center text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--qros-ink)]"
        >
          {recoveryActive
            ? 'Nhập mã khôi phục (XXXX-XXXX)'
            : isTotp
              ? 'Nhập mã Authenticator (6 chữ số)'
              : 'Nhập mã OTP (6 chữ số)'}
        </label>
        <div className="qros-auth-field">
          <KeyRound className="qros-auth-field-icon" size={18} />
          <input
            id="otp"
            type="text"
            inputMode={recoveryActive ? 'text' : 'numeric'}
            autoComplete="one-time-code"
            maxLength={recoveryActive ? 9 : 6}
            pattern={recoveryActive ? undefined : '[0-9]*'}
            autoFocus
            value={otp}
            onChange={(e) => onOtpChange(normalizeCodeInput(e.target.value, recoveryActive))}
            className={`qros-auth-input text-center font-mono font-bold ${
              recoveryActive ? 'text-xl uppercase tracking-[0.18em]' : 'text-2xl tracking-[0.35em]'
            }`}
            placeholder={recoveryActive ? 'XXXX-XXXX' : '••••••'}
          />
        </div>

        <div className="mb-4 flex items-center justify-between px-1 text-xs text-[var(--qros-muted)]">
          <span>
            {isTotp
              ? recoveryActive
                ? 'Mỗi mã chỉ dùng được 1 lần'
                : 'Mã thay đổi mỗi 30 giây'
              : 'Hết hạn trong 5 phút'}
          </span>
          {isTotp ? (
            <button
              type="button"
              onClick={handleToggleRecovery}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--qros-orange)] hover:underline"
            >
              {recoveryActive ? 'Dùng mã Authenticator' : 'Dùng mã khôi phục'}
            </button>
          ) : resendCooldown > 0 ? (
            <span className="font-medium opacity-80">
              Gửi lại mã ({formatDurationSeconds(resendCooldown, { compact: true })})
            </span>
          ) : (
            <button
              type="button"
              onClick={onResendOtp}
              disabled={isResending}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--qros-orange)] hover:underline"
            >
              {isResending ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RefreshCw size={13} />
              )}
              Gửi lại mã OTP
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isCodeComplete(otp, recoveryActive) || rateLimitCooldown > 0}
          className="qros-auth-btn"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin text-white" size={20} />
          ) : rateLimitCooldown > 0 ? (
            <span>
              Thử lại sau ({formatDurationSeconds(rateLimitCooldown, { compact: true })})
            </span>
          ) : (
            <span>Xác nhận đăng nhập</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default LoginTwoFactorForm;
