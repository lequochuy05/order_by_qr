import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '@entities/session';
import { QrosBrandLogo } from '@features/auth';
import { formatDurationSeconds } from '@shared/lib';
import { Mail, ArrowLeft, ArrowRight, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Vui lòng nhập email');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      if (err.data?.details?.retryAfterSeconds) {
        setError(
          `Vui lòng thử lại sau ${formatDurationSeconds(err.data.details.retryAfterSeconds)}`,
        );
      } else if (err.status === 429) {
        setError('Gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau.');
      } else {
        setError(err.message || 'Gửi yêu cầu thất bại');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return sent ? (
    <div className="text-center">
      <div className="mx-auto mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-md">
        <CheckCircle size={34} />
      </div>
      <h1 className="qros-auth-title">Yêu cầu đã gửi</h1>
      <p className="qros-auth-script">Kiểm tra hộp thư của bạn</p>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--qros-muted)]">
        Nếu địa chỉ email{' '}
        <span className="font-mono font-semibold text-[var(--qros-ink)]">{email}</span> tồn tại
        trong hệ thống QROS, liên kết đặt lại mật khẩu đã được gửi về hộp thư của bạn.
      </p>
      <p className="mt-2 text-[12px] text-[var(--qros-muted)]">
        Vui lòng kiểm tra hộp thư đến (bao gồm cả thư mục Thư rác/Spam) trong vài phút.
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setError('');
          }}
          className="cursor-pointer text-[13px] font-extrabold text-[var(--qros-orange)] hover:underline"
        >
          Gửi lại email khác
        </button>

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
    </div>
  ) : (
    <div>
      {/* Logo & Header */}
      <QrosBrandLogo className="qros-auth-logo qros-auth-web" />
      <h1 className="qros-auth-title">Quên mật khẩu</h1>
      <p className="qros-auth-script">Khôi phục quyền truy cập</p>
      <p className="qros-auth-sub">Nhập email đăng ký để nhận liên kết đặt lại mật khẩu</p>

      {error && (
        <div
          id="forgot-password-error"
          role="alert"
          className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="qros-auth-field">
          <Mail className="qros-auth-field-icon" size={18} />
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            aria-label="Email"
            value={email}
            className="qros-auth-input"
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <p className="mb-5 text-[12px] leading-relaxed text-[var(--qros-muted)]">
          <span className="font-bold text-[var(--qros-orange)]">Lưu ý:</span> Để bảo mật thông
          tin, nếu email tồn tại trong hệ thống thì liên kết đặt lại mật khẩu sẽ được gửi về hộp
          thư của bạn.
        </p>

        <button type="submit" disabled={isSubmitting} className="qros-auth-btn">
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin text-white" size={18} />
              <span>Đang gửi...</span>
            </>
          ) : (
            <>
              <span>Gửi yêu cầu</span>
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

export default ForgotPasswordPage;
