import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import leafTopLeft from '@shared/assets/login/leaf-top-left.webp';
import leafBottomRight from '@shared/assets/login/leaf-bottom-right.webp';
import heroFood from '@shared/assets/login/hero-food.webp';
import mobilePlate from '@shared/assets/login/mobile-plate.webp';

export const QrosBrandLogo = ({ className }) => (
  <svg className={className} viewBox="0 0 64 64" role="img" aria-label="QROS">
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
);

export const QrosAuthShell = ({ children }) => {
  const location = useLocation();

  return (
    <div className="qros-auth-page">
      {/* Decorative Corner Leaves (Desktop) */}
      <img className="qros-auth-leaf qros-auth-leaf-1" alt="" src={leafTopLeft} />
      <img className="qros-auth-leaf qros-auth-leaf-2" alt="" src={leafBottomRight} />

      {/* Left Food Illustration (Desktop) */}
      <div className="qros-auth-art" aria-hidden="true">
        <img alt="" src={heroFood} />
      </div>

      {/* Top Plate Illustration (Mobile) */}
      <img className="qros-auth-plate" alt="" src={mobilePlate} />

      {/* Main Card */}
      <main className="qros-auth-card">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm font-medium text-[var(--qros-muted)]">
              Đang tải...
            </div>
          }
        >
          <div key={location.pathname} className="qros-auth-panel-enter">
            {children ?? <Outlet />}
          </div>
        </Suspense>
      </main>
    </div>
  );
};

export default QrosAuthShell;
