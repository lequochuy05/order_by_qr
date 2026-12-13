import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { QrosBrandLogo } from '@shared/ui';
import leafTopLeft from '@shared/assets/login/leaf-top-left.webp';
import leafBottomRight from '@shared/assets/login/leaf-bottom-right.webp';
import heroFood from '@shared/assets/login/hero-food.webp';
import mobilePlate from '@shared/assets/login/mobile-plate.webp';

export { QrosBrandLogo };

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
