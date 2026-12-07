import { Link } from 'react-router-dom';
import { LogIn, QrCode, ScanLine } from 'lucide-react';

const LandingPage = () => (
  <div className="qros-login-shell safe-top safe-bottom relative min-h-screen overflow-x-hidden">
    {/* Decorative Background Rings */}
    <span
      className="qros-login-ring -top-[180px] -right-[160px] h-[520px] w-[520px]"
      aria-hidden="true"
    />
    <span
      className="qros-login-ring -top-[110px] -right-[90px] h-[380px] w-[380px]"
      aria-hidden="true"
    />
    <span
      className="qros-login-ring -bottom-[200px] -left-[170px] h-[460px] w-[460px]"
      aria-hidden="true"
    />

    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col px-6 py-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg className="h-10 w-10 shrink-0" viewBox="0 0 64 64" role="img" aria-label="QROS">
            <rect width="64" height="64" rx="18" fill="#B8321F" />
            <circle cx="29" cy="29" r="17" fill="none" stroke="#FBF5E6" strokeWidth="8" />
            <rect x="22" y="22" width="7" height="7" rx="2" fill="#FBF5E6" />
            <rect x="31" y="22" width="7" height="7" rx="2" fill="#FBF5E6" />
            <rect x="22" y="31" width="7" height="7" rx="2" fill="#FBF5E6" />
            <rect x="31" y="31" width="7" height="7" rx="2" fill="#FFC23C" />
            <path
              d="M41 37l12 12M36 42l12 12"
              stroke="#FFC23C"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="text-2xl tracking-[0.04em] text-[var(--qros-cream)]"
            style={{ fontFamily: 'var(--qros-font-head)' }}
          >
            QROS
          </span>
        </div>
        <Link
          to="/login"
          className="flex h-10 items-center justify-center gap-2 rounded-full border border-[rgba(195,214,47,0.35)] bg-white/10 px-4 text-xs font-semibold text-[var(--qros-cream)] transition-all hover:bg-white/20 active:scale-95"
          aria-label="Đăng nhập"
          title="Đăng nhập"
        >
          <LogIn size={16} />
          <span>Đăng nhập</span>
        </Link>
      </div>

      {/* Main Hero QR Prompt */}
      <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
        <div className="qros-login-card relative mb-8 flex h-44 w-44 items-center justify-center border-2 border-[var(--qros-line)] bg-[var(--qros-cream)] p-4">
          <QrCode className="text-[var(--qros-forest)]" size={116} strokeWidth={1.75} />
          <div className="absolute -top-3 -right-3 flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-[var(--qros-orange)] text-white shadow-lg ring-4 ring-[var(--qros-lime)]/40">
            <ScanLine size={24} />
          </div>
        </div>
        <h1
          className="text-[36px] leading-[1.1] tracking-[0.02em] uppercase text-[var(--qros-cream)]"
          style={{ fontFamily: 'var(--qros-font-head)' }}
        >
          Quét mã QR trên bàn
        </h1>
        <p className="mt-2 text-[24px] text-[var(--qros-lime)]" style={{ fontFamily: 'var(--qros-font-script)' }}>
          Quét mã, gọi món, ăn ngon
        </p>
        <p className="mt-3 max-w-xs text-[13px] font-medium leading-relaxed text-[var(--qros-cream)]/80">
          Mở camera điện thoại quét mã QR tại bàn để khám phá thực đơn và đặt món nhanh chóng.
        </p>
      </div>

      {/* Footer Info */}
      <div className="rounded-2xl border border-[rgba(195,214,47,0.28)] bg-black/20 p-4 text-center text-xs font-medium leading-5 text-[var(--qros-cream)]/85 backdrop-blur-sm">
        Nếu bạn là nhân viên hoặc quản lý, hãy bấm vào nút{' '}
        <span className="font-semibold text-[var(--qros-lime)]">Đăng nhập</span> ở góc trên để vào
        hệ thống vận hành.
      </div>
    </div>
  </div>
);

export default LandingPage;
