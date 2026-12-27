import { useCallback, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  KeyRound,
  Loader2,
  ShieldCheck,
  ShieldOff,
  Smartphone,
} from 'lucide-react';

import { authService } from '@entities/session';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const ProfileTotpSection = ({ role }) => {
  const isAdmin = role === 'ADMIN';
  const [status, setStatus] = useState({
    loading: true,
    totpEnabled: false,
    enrolledAt: null,
    remainingRecoveryCodes: 0,
  });
  const [mode, setMode] = useState('idle'); // 'idle' | 'setup-password' | 'setup-verify' | 'recovery' | 'disable'
  const [currentPassword, setCurrentPassword] = useState('');
  const [setupData, setSetupData] = useState(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [disableCode, setDisableCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  const loadStatus = useCallback(async () => {
    if (!isAdmin) return;
    setStatus((prev) => ({ ...prev, loading: true }));
    try {
      const data = await authService.get2faStatus();
      setStatus({
        loading: false,
        totpEnabled: Boolean(data?.totpEnabled),
        enrolledAt: data?.enrolledAt || null,
        remainingRecoveryCodes: Number(data?.remainingRecoveryCodes || 0),
      });
    } catch (err) {
      setStatus((prev) => ({ ...prev, loading: false }));
      showErrorToast(err);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  if (!isAdmin) {
    return null;
  }

  const resetFlow = () => {
    setMode('idle');
    setCurrentPassword('');
    setSetupData(null);
    setConfirmCode('');
    setDisableCode('');
    setError('');
  };

  const handleStartSetup = async (e) => {
    e.preventDefault();
    setError('');
    if (!currentPassword) {
      setError('Vui lòng nhập mật khẩu hiện tại để tiếp tục.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await authService.setupTotp(currentPassword);
      setSetupData(data);
      setCurrentPassword('');
      setConfirmCode('');
      setMode('setup-verify');
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSetup = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = confirmCode.trim();
    if (!/^[0-9]{6}$/.test(trimmed)) {
      setError('Vui lòng nhập đủ 6 chữ số từ ứng dụng Authenticator.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await authService.confirmTotp(trimmed);
      setRecoveryCodes(Array.isArray(data?.recoveryCodes) ? data.recoveryCodes : []);
      setSetupData(null);
      setConfirmCode('');
      setMode('recovery');
      showSuccessToast('Đã kích hoạt xác thực 2 bước bằng Authenticator.');
      await loadStatus();
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();
    setError('');
    if (!currentPassword) {
      setError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    const trimmed = disableCode.trim();
    if (!/^([0-9]{6}|[A-Za-z0-9]{4}[\s-]?[A-Za-z0-9]{4})$/.test(trimmed)) {
      setError('Vui lòng nhập mã 6 chữ số hoặc mã khôi phục hợp lệ (XXXX-XXXX).');
      return;
    }
    setSubmitting(true);
    try {
      await authService.disableTotp(currentPassword, trimmed);
      showSuccessToast('Đã tắt Authenticator. Hệ thống sẽ dùng lại OTP qua Email.');
      resetFlow();
      await loadStatus();
    } catch (err) {
      setError(buildErrorMessage(err, { includeDetails: false }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyText = async (text, onCopied) => {
    try {
      await navigator.clipboard.writeText(text);
      onCopied(true);
      setTimeout(() => onCopied(false), 2000);
    } catch {
      showErrorToast('Không thể sao chép vào bộ nhớ tạm.');
    }
  };

  const handleDownloadCodes = () => {
    const content = [
      'QROS - Ma khoi phuc xac thuc 2 buoc (TOTP)',
      'Moi ma chi duoc su dung mot lan. Hay luu tru o noi an toan.',
      '',
      ...recoveryCodes,
      '',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qros-recovery-codes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="admin-totp-section"
      className="qros-admin-tray min-w-0 transition-all duration-300"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="qros-admin-ic qros-ic-1 !h-12 !w-12 shrink-0 !rounded-2xl">
            <Smartphone size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-black tracking-tight text-[var(--qros-ink)]">
              Xác thực 2 bước (Authenticator)
            </h2>
            <p className="text-sm font-medium text-[var(--qros-muted)]">
              Dùng Google Authenticator / Authy / 1Password để đăng nhập không phụ thuộc email.
            </p>
          </div>
        </div>

        {!status.loading && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              status.totpEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]'
            }`}
          >
            {status.totpEnabled ? <ShieldCheck size={14} /> : <KeyRound size={14} />}
            {status.totpEnabled ? 'Đang bật Authenticator' : 'Đang dùng OTP Email'}
          </span>
        )}
      </div>

      {status.loading ? (
        <div className="flex items-center gap-2 text-sm text-[var(--qros-muted)]">
          <Loader2 className="animate-spin" size={16} /> Đang tải trạng thái bảo mật 2FA...
        </div>
      ) : (
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700"
            >
              <AlertTriangle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'idle' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-4">
              <div className="space-y-1 text-sm text-[var(--qros-muted)]">
                {status.totpEnabled ? (
                  <>
                    <p className="font-semibold text-[var(--qros-ink)]">
                      Tài khoản đã được bảo vệ bằng ứng dụng Authenticator.
                    </p>
                    <p>
                      Số mã khôi phục còn lại:{' '}
                      <strong className="text-[var(--qros-ink)]">
                        {status.remainingRecoveryCodes}
                      </strong>
                    </p>
                  </>
                ) : (
                  <p>
                    Khuyến nghị bật Authenticator để không bị gián đoạn khi dịch vụ gửi email lỗi
                    hoặc bị chặn.
                  </p>
                )}
              </div>

              {status.totpEnabled ? (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('disable');
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50"
                >
                  <ShieldOff size={16} />
                  Tắt Authenticator
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('setup-password');
                  }}
                  className="qros-admin-btn-pri !px-5 !py-2.5 !text-sm"
                >
                  <ShieldCheck size={16} />
                  Thiết lập Authenticator
                </button>
              )}
            </div>
          )}

          {mode === 'setup-password' && (
            <form
              onSubmit={handleStartSetup}
              className="space-y-4 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/50 p-4"
            >
              <div>
                <label
                  htmlFor="totp-setup-password"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--qros-ink)]"
                >
                  Xác nhận mật khẩu hiện tại
                </label>
                <input
                  id="totp-setup-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị"
                  className="w-full max-w-md rounded-xl border border-[var(--qros-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--qros-ink)] outline-none focus:border-[var(--qros-orange)]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="qros-admin-btn-pri !px-5 !py-2.5 !text-sm disabled:opacity-60"
                >
                  {submitting && <Loader2 className="animate-spin" size={16} />}
                  Tạo mã QR thiết lập
                </button>
                <button
                  type="button"
                  onClick={resetFlow}
                  className="cursor-pointer rounded-full border border-[var(--qros-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--qros-muted)] hover:text-[var(--qros-ink)]"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {mode === 'setup-verify' && setupData && (
            <form
              onSubmit={handleConfirmSetup}
              className="grid gap-6 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/50 p-5 md:grid-cols-[auto_1fr]"
            >
              <div className="mx-auto flex flex-col items-center gap-2 rounded-2xl border border-[var(--qros-line)] bg-white p-3">
                <QRCodeSVG value={setupData.otpauthUri} size={184} level="M" includeMargin />
                <span className="text-[11px] font-medium text-[var(--qros-muted)]">
                  Quét bằng ứng dụng Authenticator
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-bold text-[var(--qros-ink)]">
                    Bước 1: Thêm khóa vào ứng dụng
                  </p>
                  <p className="mt-1 text-xs text-[var(--qros-muted)]">
                    Nếu không quét được mã QR, nhập thủ công khóa bí mật bên dưới:
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="rounded-lg border border-[var(--qros-line)] bg-white px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-[var(--qros-ink)]">
                      {setupData.secretBase32}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyText(setupData.secretBase32, setCopiedSecret)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--qros-line)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--qros-ink)] hover:border-[var(--qros-orange)]"
                    >
                      {copiedSecret ? <Check size={14} /> : <Copy size={14} />}
                      {copiedSecret ? 'Đã chép' : 'Sao chép'}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="totp-confirm-code"
                    className="mb-1.5 block text-sm font-bold text-[var(--qros-ink)]"
                  >
                    Bước 2: Nhập mã 6 chữ số để xác nhận
                  </label>
                  <input
                    id="totp-confirm-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={confirmCode}
                    onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-48 rounded-xl border border-[var(--qros-line)] bg-white px-3.5 py-2.5 text-center font-mono text-lg font-bold tracking-[0.28em] text-[var(--qros-ink)] outline-none focus:border-[var(--qros-orange)]"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={submitting || confirmCode.length !== 6}
                    className="qros-admin-btn-pri !px-5 !py-2.5 !text-sm disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="animate-spin" size={16} />}
                    Xác nhận &amp; Bật 2FA
                  </button>
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="cursor-pointer rounded-full border border-[var(--qros-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--qros-muted)] hover:text-[var(--qros-ink)]"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            </form>
          )}

          {mode === 'recovery' && (
            <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="flex items-start gap-2.5 text-amber-900">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-700" />
                <div>
                  <p className="text-sm font-bold">
                    Lưu ngay 10 mã khôi phục dùng một lần (chỉ hiển thị lần này)
                  </p>
                  <p className="text-xs text-amber-800/90">
                    Dùng các mã này để đăng nhập nếu bạn mất điện thoại hoặc không mở được ứng dụng
                    Authenticator.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {recoveryCodes.map((code) => (
                  <code
                    key={code}
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-2 text-center font-mono text-xs font-bold tracking-wider text-[var(--qros-ink)]"
                  >
                    {code}
                  </code>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyText(recoveryCodes.join('\n'), setCopiedCodes)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-white px-4 py-2 text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-orange)]"
                >
                  {copiedCodes ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCodes ? 'Đã sao chép' : 'Sao chép tất cả'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCodes}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-white px-4 py-2 text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-orange)]"
                >
                  <Download size={14} />
                  Tải file .txt
                </button>
                <button
                  type="button"
                  onClick={resetFlow}
                  className="qros-admin-btn-pri !px-5 !py-2 !text-xs"
                >
                  Tôi đã lưu mã an toàn
                </button>
              </div>
            </div>
          )}

          {mode === 'disable' && (
            <form
              onSubmit={handleDisable}
              className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50/50 p-4"
            >
              <p className="text-xs font-semibold text-rose-800">
                Khi tắt Authenticator, hệ thống sẽ quay về dùng OTP qua Email khi đăng nhập quản
                trị.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="totp-disable-password"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--qros-ink)]"
                  >
                    Mật khẩu hiện tại
                  </label>
                  <input
                    id="totp-disable-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Nhập mật khẩu quản trị"
                    className="w-full rounded-xl border border-[var(--qros-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--qros-ink)] outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="totp-disable-code"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--qros-ink)]"
                  >
                    Mã Authenticator hoặc mã khôi phục
                  </label>
                  <input
                    id="totp-disable-code"
                    type="text"
                    maxLength={9}
                    value={disableCode}
                    onChange={(e) =>
                      setDisableCode(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9-]/g, '')
                          .slice(0, 9),
                      )
                    }
                    placeholder="123456 hoặc XXXX-XXXX"
                    className="w-full rounded-xl border border-[var(--qros-line)] bg-white px-3.5 py-2.5 font-mono text-sm font-bold tracking-wider text-[var(--qros-ink)] outline-none focus:border-rose-400"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="animate-spin" size={16} />}
                  Xác nhận tắt 2FA
                </button>
                <button
                  type="button"
                  onClick={resetFlow}
                  className="cursor-pointer rounded-full border border-[var(--qros-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--qros-muted)] hover:text-[var(--qros-ink)]"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
};

export default ProfileTotpSection;
