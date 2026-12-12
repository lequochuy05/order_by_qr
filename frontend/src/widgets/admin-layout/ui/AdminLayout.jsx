import React, { useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '@entities/session';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import AdminFooter from './AdminFooter';
import AdminMobileBottomNav from './AdminMobileBottomNav.jsx';
import AdminMobileHeader from './AdminMobileHeader.jsx';
import { ErrorBoundary } from '@shared/ui';

const getViewportWidth = () => {
  if (typeof window === 'undefined') return 1024;

  return Math.min(
    window.innerWidth || Number.POSITIVE_INFINITY,
    window.visualViewport?.width || Number.POSITIVE_INFINITY,
    document.documentElement.clientWidth || Number.POSITIVE_INFINITY,
    window.screen?.width || Number.POSITIVE_INFINITY,
  );
};

const AdminLayoutContent = () => {
  const { user } = useAuth();
  const [preferences] = useAdminPreferences();
  const isEn = preferences.language === 'en';
  const [viewportWidth, setViewportWidth] = useState(getViewportWidth);
  const isMobileViewport = viewportWidth <= 860;
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => getViewportWidth() >= 1024);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  useEffect(() => {
    const syncViewport = () => {
      const nextViewportWidth = getViewportWidth();
      const mobile = nextViewportWidth <= 860;
      setViewportWidth(nextViewportWidth);

      if (mobile) {
        setIsSidebarOpen(false);
      }
    };

    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.visualViewport?.addEventListener('resize', syncViewport);

    return () => {
      window.removeEventListener('resize', syncViewport);
      window.visualViewport?.removeEventListener('resize', syncViewport);
    };
  }, []);

  return (
    <div
      className={`qros-admin-shell relative flex h-dvh min-h-dvh w-full max-w-full overflow-hidden transition-colors ${
        isMobileViewport ? 'safe-top safe-right safe-bottom safe-left' : ''
      }`}
      style={
        isMobileViewport
          ? { width: `${viewportWidth}px`, maxWidth: `${viewportWidth}px` }
          : undefined
      }
    >
      {/* Desktop Sidebar */}
      {!isMobileViewport && <AdminSidebar isOpen={isSidebarOpen} isCompactViewport={false} />}

      {/* Main Container */}
      <div
        className={`relative z-10 flex h-full min-h-0 min-w-0 max-w-full flex-1 flex-col transition-[padding] duration-300 ${
          isMobileViewport ? 'pl-0' : isSidebarOpen ? 'pl-64' : 'pl-20'
        }`}
      >
        {!isMobileViewport && (
          <AdminHeader toggleSidebar={toggleSidebar} isCompactViewport={false} />
        )}

        <div className="flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto">
          {isMobileViewport && <AdminMobileHeader />}

          <main
            className={`min-w-0 flex-1 overflow-x-clip transition-colors ${
              isMobileViewport ? 'qros-admin-main-mobile' : 'px-6 pt-2 pb-12'
            }`}
          >
            <div className="admin-content mx-auto w-full min-w-0 max-w-7xl">
              {user?.mustChangePassword && (
                <div className="mb-4 flex shrink-0 items-center justify-between gap-3 rounded-2xl border border-[var(--qros-orange)]/40 bg-[var(--qros-white)] px-4 py-2.5 text-xs text-[var(--qros-ink)] sm:text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 rounded-lg bg-[var(--qros-orange)]/15 p-1 text-[var(--qros-orange)]">
                      <AlertTriangle className="h-4 w-4" />
                    </span>
                    <span className="truncate font-semibold">
                      {isEn
                        ? 'Your account is using a temporary password. Please change your password to protect the system.'
                        : 'Tài khoản của bạn đang dùng mật khẩu tạm thời. Vui lòng đổi mật khẩu để bảo vệ hệ thống.'}
                    </span>
                  </div>
                  <Link
                    to="/admin/profile?forceChangePassword=true"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[var(--qros-orange)] underline underline-offset-2 hover:no-underline"
                  >
                    {isEn ? 'Change password now' : 'Đổi mật khẩu ngay'}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              <ErrorBoundary fullScreen={false}>
                <Outlet />
              </ErrorBoundary>
            </div>
          </main>

          {!isMobileViewport && <AdminFooter />}
        </div>
      </div>

      {isMobileViewport && <AdminMobileBottomNav />}
    </div>
  );
};

const AdminLayout = () => (
  <ErrorBoundary>
    <AdminLayoutContent />
  </ErrorBoundary>
);

export default AdminLayout;
