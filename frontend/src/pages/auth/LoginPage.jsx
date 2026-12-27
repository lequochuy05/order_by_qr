import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, useAuth } from '@entities/session';
import { LoginCredentialsForm, LoginTwoFactorForm } from '@features/auth';
import { formatDurationSeconds, formatElapsedDuration } from '@shared/lib';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { showSuccessToast } from '@shared/lib/toast.js';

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

  const [twoFactorData, setTwoFactorData] = useState(null);
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  const [rateLimitCooldown, setRateLimitCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (twoFactorData && twoFactorData.twoFactorMethod !== 'TOTP' && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [twoFactorData, resendCooldown]);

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

      if (data?.requires2fa) {
        const method = data.twoFactorMethod || 'EMAIL_OTP';
        setTwoFactorData({
          preAuthToken: data.preAuthToken,
          email: data.email,
          twoFactorMethod: method,
        });
        setOtp('');
        setResendCooldown(method === 'TOTP' ? 0 : 60);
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
        setError(buildErrorMessage(err, { includeDetails: false }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedOtp = otp.trim();
    const isTotpTicket = twoFactorData?.twoFactorMethod === 'TOTP';
    const isValidFormat = isTotpTicket
      ? /^([0-9]{6}|[A-Za-z0-9]{4}[\s-]?[A-Za-z0-9]{4})$/.test(trimmedOtp)
      : /^[0-9]{6}$/.test(trimmedOtp);
    if (!trimmedOtp || !isValidFormat) {
      setError(
        isTotpTicket
          ? 'Vui lòng nhập mã 6 chữ số hoặc mã khôi phục hợp lệ (XXXX-XXXX)'
          : 'Vui lòng nhập đủ 6 chữ số mã OTP',
      );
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
        setError(buildErrorMessage(err, { includeDetails: false }));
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
      setError(buildErrorMessage(err, { includeDetails: false }));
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
    <LoginTwoFactorForm
      email={twoFactorData.email}
      twoFactorMethod={twoFactorData.twoFactorMethod}
      otp={otp}
      onOtpChange={(nextOtp) => {
        setOtp(nextOtp);
        if (error) setError('');
      }}
      error={error}
      resendCooldown={resendCooldown}
      rateLimitCooldown={rateLimitCooldown}
      isSubmitting={isSubmitting}
      isResending={isResending}
      onBack={handleBackToLogin}
      onResendOtp={handleResendOtp}
      onSubmit={handleVerify2fa}
    />
  ) : (
    <LoginCredentialsForm
      credentials={credentials}
      setCredentials={setCredentials}
      rememberMe={rememberMe}
      setRememberMe={setRememberMe}
      showPassword={showPassword}
      onTogglePassword={() => setShowPassword((prev) => !prev)}
      error={error}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
};

export default LoginPage;
