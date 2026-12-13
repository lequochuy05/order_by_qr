import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authService } from '@entities/session';
import { QrosBrandLogo } from '@features/auth';
import { formatDurationSeconds, validatePasswordPolicy } from '@shared/lib';
import {
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Token không hợp lệ. Vui lòng sử dụng link trong email.');
      return;
    }

    if (!password.trim() || !confirmPassword.trim()) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const passwordCheck = validatePasswordPolicy(password);
    if (!passwordCheck.valid) {
      setError(passwordCheck.error);
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      if (err.data?.details?.retryAfterSeconds) {
        setError(
          `Vui lòng thử lại sau ${formatDurationSeconds(err.data.details.retryAfterSeconds)}`,
        );
      } else if (err.status === 429) {
        setError('Yêu cầu quá nhiều lần. Vui lòng thử lại sau.');
      } else if (err.message?.includes('expired') || err.message?.includes('invalid')) {
        setError('Link đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.');
      } else {
        setError(err.message || 'Đặt lại mật khẩu thất bại');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[var(--qros-soldout-bg)] text-[var(--qros-danger-ink)] shadow-sm">
          <AlertCircle size={34} />
        </div>
        <h1 className="qros-auth-title">Link không hợp lệ</h1>
        <p className="qros-auth-script">Liên kết đã hết hạn</p>
        <p className="mt-3 text-[13px] leading-relaxed text-[var(--qros-muted)]">
          Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn sử dụng.
        </p>

        <div className="mt-6">
          <div className="qros-auth-or qros-auth-web">
            <span>Thử lại</span>
          </div>
          <div className="qros-auth-divider" />
          <Link to="/forgot-password" className="qros-auth-alt">
            <ArrowLeft className="qros-auth-alt-ic" size={18} />
            <QrosBrandLogo className="qros-auth-alt-lg" />
            <span>Yêu cầu gửi lại link mới</span>
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-md">
          <CheckCircle size={34} />
        </div>
        <h1 className="qros-auth-title">Đặt lại thành công!</h1>
        <p className="qros-auth-script">Mật khẩu đã được cập nhật</p>
        <p className="mt-3 text-[13px] leading-relaxed text-[var(--qros-muted)]">
          Mật khẩu mới đã được cập nhật. Bạn đang được chuyển hướng về trang đăng nhập...
        </p>

        <div className="mt-6">
          <div className="qros-auth-or qros-auth-web">
            <span>Sẵn sàng</span>
          </div>
          <div className="qros-auth-divider" />
          <Link to="/login" className="qros-auth-btn">
            <span>Đăng nhập ngay</span>
            <ArrowRight className="qros-auth-web" size={20} strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <QrosBrandLogo className="qros-auth-logo qros-auth-web" />
      <h1 className="qros-auth-title">Đặt lại mật khẩu</h1>
      <p className="qros-auth-script">Thiết lập mật khẩu mới</p>
      <p className="qros-auth-sub">Nhập mật khẩu mới cho tài khoản quản trị của bạn</p>

      {error && (
        <div
          id="reset-password-error"
          role="alert"
          className="mb-4 flex items-center gap-2.5 rounded-[12px] border border-[var(--qros-orange)]/30 bg-[var(--qros-soldout-bg)] p-3.5 text-xs font-semibold text-[var(--qros-danger-ink)]"
        >
          <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="qros-auth-field">
          <Lock className="qros-auth-field-icon" size={18} />
          <input
            id="reset-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            aria-label="Mật khẩu mới"
            value={password}
            className="qros-auth-input"
            placeholder="Mật khẩu mới"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="qros-auth-eye"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="qros-auth-field mb-5">
          <Lock className="qros-auth-field-icon" size={18} />
          <input
            id="reset-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            aria-label="Xác nhận mật khẩu"
            value={confirmPassword}
            className="qros-auth-input"
            placeholder="Xác nhận mật khẩu"
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={isSubmitting} className="qros-auth-btn">
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin text-white" size={18} />
              <span>Đang cập nhật...</span>
            </>
          ) : (
            <>
              <span>Đặt lại mật khẩu</span>
              <ArrowRight className="qros-auth-web" size={20} strokeWidth={2.4} />
            </>
          )}
        </button>
      </form>

      <div className="qros-auth-or qros-auth-web">
        <span>Hoặc</span>
      </div>
      <div className="qros-auth-divider" />
      <Link to="/login" className="qros-auth-alt">
        <ArrowLeft className="qros-auth-alt-ic" size={18} />
        <QrosBrandLogo className="qros-auth-alt-lg" />
        <span>Quay lại đăng nhập</span>
      </Link>
    </div>
  );
};

export default ResetPasswordPage;
