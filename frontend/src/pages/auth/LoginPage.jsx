import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@entities/session';
import { authService } from '@entities/session';
import { formatDurationSeconds, formatElapsedDuration } from '@shared/lib';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { showSuccessToast } from '@shared/lib/toast.js';
import { QrosBrandLogo } from '@features/auth';
import {
  Lock,
  Mail,
  Loader2,
  AlertCircle,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
  QrCode,
} from 'lucide-react';

const REMEMBERED_EMAIL_KEY = 'qros_remembered_email';

const readRememberedEmail = () => {
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
};

const LoginPage = () => {
  const [credentials, setCredentials] = useState(() => ({
    email: readRememberedEmail(),
    password: '',
  }));
  const [rememberMe, setRememberMe] = useState(() => Boolean(readRememberedEmail()));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 2FA State for ADMIN
  const [twoFactorData, setTwoFactorData] = useState(null); // { preAuthToken, email }
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  const [rateLimitCooldown, setRateLimitCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Cooldown countdown for resending 2FA OTP
  useEffect(() => {
    let timer;
    if (twoFactorData && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [twoFactorData, resendCooldown]);

  // Rate limit cooldown countdown for 2FA verification attempts
  useEffect(() => {
    let timer;
    if (rateLimitCooldown > 0) {
      timer = setInterval(() => {
        setRateLimitCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [rateLimitCooldown]);

  const handleLoginSuccess = (data) => {
    login(data);
    if (data?.mustChangePassword) {
      navigate('/admin/profile?forceChangePassword=true');
    } else if (data?.role === 'CHEF') {
      navigate('/admin/kitchen');
    } else if (data?.role === 'STAFF' || data?.role === 'CASHIER') {
      navigate('/admin/tables');
    } else {
      navigate('/admin/dashboard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!credentials.email || !credentials.password) {
      setError('Vui lòng nhập đầy đủ Email và Mật khẩu');
      setIsSubmitting(false);
      return;
    }

    try {
      const data = await authService.login(credentials.email, credentials.password);

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, credentials.email.trim());
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
      }

      // Nếu tài khoản ADMIN yêu cầu xác thực 2 bước
      if (data?.requires2fa) {
        setTwoFactorData({
          preAuthToken: data.preAuthToken,
          email: data.email,
        });
        setOtp('');
        setResendCooldown(60);
        return;
      }

      handleLoginSuccess(data);
    } catch (err) {
      const retrySec = Number(err.data?.details?.retryAfterSeconds);
      if (err.data?.code === 'ACCOUNT_LOCKED' || err.status === 423) {
        const remainingMinutes = Math.max(1, Math.ceil((retrySec || 900) / 60));
        setError(
          `Tài khoản bị tạm khóa do nhập sai mật khẩu quá 5 lần. Vui lòng thử lại sau ${formatElapsedDuration(remainingMinutes, { isMinutes: true })}.`,
        );
      } else if (retrySec > 0 || err.status === 429) {
        setError(
          `Thao tác quá nhanh. Vui lòng thử lại sau ${formatDurationSeconds(retrySec || 60)}.`,
        );
      } else {
        const msg = buildErrorMessage(err, { includeDetails: false });
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedOtp = otp.trim();
    if (!trimmedOtp || trimmedOtp.length !== 6) {
      setError('Vui lòng nhập đủ 6 chữ số mã OTP');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await authService.verify2fa(twoFactorData.preAuthToken, trimmedOtp);
      showSuccessToast('Xác thực bảo mật 2FA thành công!');
      handleLoginSuccess(data);
    } catch (err) {
      const retrySec = Number(err.data?.details?.retryAfterSeconds);
      if (retrySec > 0 || err.status === 429) {
        const cooldown = Math.ceil(retrySec || 60);
        setRateLimitCooldown(cooldown);
        setError(
          `Bạn đã thử xác thực quá nhiều lần. Vui lòng chờ ${formatDurationSeconds(cooldown)} trước khi thử lại.`,
        );
      } else {
        const msg = buildErrorMessage(err, { includeDetails: false });
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError('');

    try {
      await authService.resend2fa(twoFactorData.preAuthToken);
      setResendCooldown(60);
      showSuccessToast('Mã OTP mới đã được gửi về email của bạn');
    } catch (err) {
      const msg = buildErrorMessage(err, { includeDetails: false });
      setError(msg);
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    setTwoFactorData(null);
    setOtp('');
    setError('');
    setResendCooldown(60);
    setRateLimitCooldown(0);
  };

  return twoFactorData ? (
    <div>
      <button
        type="button"
        onClick={handleBackToLogin}
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[var(--qros-forest)] transition-opacity hover:underline"
      >
        <ArrowLeft size={16} /> Quay lại đăng nhập
      </button>

      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[var(--qros-orange)] text-white shadow-md">
          <ShieldCheck size={34} />
        </div>
        <h1 className="qros-auth-title">Xác Thực 2 Bước</h1>
        <p className="qros-auth-script">Bảo mật tài khoản quản trị</p>
        <p className="qros-auth-sub">
          Hệ thống đã gửi mã OTP 6 chữ số tới:{' '}
          <span className="mt-1 inline-block font-mono font-semibold text-[var(--qros-ink)]">
            {twoFactorData.email || 'email quản trị'}
          </span>
        </p>
      </div>

      {/* Hiển thị lỗi */}
      {error && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleVerify2fa}>
        <label
          htmlFor="otp"
          className="mb-2 block text-center text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--qros-ink)]"
        >
          Nhập mã OTP (6 chữ số)
        </label>
        <div className="qros-auth-field">
          <KeyRound className="qros-auth-field-icon" size={18} />
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]*"
            autoFocus
            value={otp}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setOtp(val);
              if (error) setError('');
            }}
            className="qros-auth-input text-center font-mono text-2xl font-bold tracking-[0.35em]"
            placeholder="••••••"
          />
        </div>

        {/* Countdown / Resend OTP */}
        <div className="mb-4 flex items-center justify-between px-1 text-xs text-[var(--qros-muted)]">
          <span>Hết hạn trong 5 phút</span>
          {resendCooldown > 0 ? (
            <span className="font-medium opacity-80">
              Gửi lại mã ({formatDurationSeconds(resendCooldown, { compact: true })})
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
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

        {/* Nút xác nhận 2FA */}
        <button
          type="submit"
          disabled={isSubmitting || otp.trim().length !== 6 || rateLimitCooldown > 0}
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
  ) : (
    <div>
      {/* Logo & Header */}
      <QrosBrandLogo className="qros-auth-logo qros-auth-web" />
      <h1 className="qros-auth-title">
        <span className="qros-auth-web">Chào mừng trở lại</span>
        <span className="qros-auth-mob">Đăng nhập</span>
      </h1>
      <p className="qros-auth-script">Quét mã, gọi món, ăn ngon</p>
      <p className="qros-auth-sub qros-auth-web">Đăng nhập vào hệ thống gọi món QROS</p>
      <div className="qros-auth-mob h-6" aria-hidden="true" />

      {/* Hiển thị lỗi */}
      {error && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Email Input */}
        <div className="qros-auth-field">
          <Mail className="qros-auth-field-icon" size={18} />
          <input
            id="email"
            type="email"
            autoComplete="username"
            aria-label="Email"
            className="qros-auth-input"
            placeholder="Email"
            value={credentials.email}
            onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
          />
        </div>

        {/* Password Input */}
        <div className="qros-auth-field">
          <Lock className="qros-auth-field-icon" size={18} />
          <input
            id="pw"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-label="Mật khẩu"
            className="qros-auth-input"
            placeholder="Mật khẩu"
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
          />
          <button
            type="button"
            className="qros-auth-eye"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* Remember Me & Forgot Password Row */}
        <div className="qros-auth-row">
          <label className="qros-auth-chk">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span className="qros-auth-web">Ghi nhớ đăng nhập</span>
            <span className="qros-auth-mob">Ghi nhớ tôi</span>
          </label>
          <Link to="/forgot-password" className="qros-auth-forgot">
            Quên mật khẩu?
          </Link>
        </div>

        {/* Nút Đăng nhập */}
        <button type="submit" disabled={isSubmitting} className="qros-auth-btn">
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin text-white" size={18} />
              <span>Đang xác thực...</span>
            </>
          ) : (
            <>
              <span>Đăng nhập</span>
              <ArrowRight className="qros-auth-web" size={20} strokeWidth={2.4} />
            </>
          )}
        </button>
      </form>

      <div className="qros-auth-or qros-auth-web">
        <span>Hoặc</span>
      </div>
      <div className="qros-auth-divider" />
      <Link to="/" className="qros-auth-alt">
        <QrCode className="qros-auth-alt-ic" size={18} />
        <QrosBrandLogo className="qros-auth-alt-lg" />
        <span>Về trang quét mã QR</span>
      </Link>
    </div>
  );
};

export default LoginPage;
