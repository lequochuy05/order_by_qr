import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, QrCode } from 'lucide-react';
import { QrosBrandLogo } from './QrosAuthShell.jsx';

const LoginCredentialsForm = ({
  credentials,
  setCredentials,
  rememberMe,
  setRememberMe,
  showPassword,
  onTogglePassword,
  error,
  isSubmitting,
  onSubmit,
}) => (
  <div>
    <QrosBrandLogo className="qros-auth-logo qros-auth-web" />
    <h1 className="qros-auth-title">
      <span className="qros-auth-web">Chào mừng trở lại</span>
      <span className="qros-auth-mob">Đăng nhập</span>
    </h1>
    <p className="qros-auth-script">Quét mã, gọi món, ăn ngon</p>
    <p className="qros-auth-sub qros-auth-web">Đăng nhập vào hệ thống gọi món QROS</p>
    <div className="qros-auth-mob h-6" aria-hidden="true" />

    {error && (
      <div
        id="login-credentials-error"
        role="alert"
        className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700"
      >
        <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </div>
    )}

    <form onSubmit={onSubmit}>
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
          onClick={onTogglePassword}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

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

export default LoginCredentialsForm;
