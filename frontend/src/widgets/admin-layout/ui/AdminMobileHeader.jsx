import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';

import { useAuth } from '@entities/session';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { adminWsService } from '@shared/lib/websocket.js';

import { getAdminRouteTitle } from '../lib/adminRouteMeta.js';
import { QrosAdminLogo } from './AdminNavIcon.jsx';

const AdminMobileHeader = () => {
  const { user, logout } = useAuth();
  const [preferences] = useAdminPreferences();
  const location = useLocation();
  const isEn = preferences.language === 'en';
  const [wsConnected, setWsConnected] = useState(() => adminWsService.isConnected());
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

  useEffect(() => {
    return adminWsService.addConnectListener((connected) => {
      setWsConnected(connected);
    });
  }, []);

  const pageTitle = getAdminRouteTitle(location.pathname, preferences.language);
  const initial = (user?.fullName?.trim() || 'Q').charAt(0).toUpperCase();
  const showAvatarImg = Boolean(user?.avatarUrl && failedAvatarUrl !== user.avatarUrl);

  return (
    <header className="qros-mobile-header shrink-0">
      <div className="relative z-10 flex items-center gap-3">
        <QrosAdminLogo size={44} withLimeBorder />
        <div className="min-w-0">
          <h1 className="qros-admin-head m-0 truncate text-[30px] leading-[1.05] text-white">
            {pageTitle}
          </h1>
        </div>

        <Link
          to="/admin/profile"
          className="qros-admin-av ml-auto border-[3px] border-[var(--qros-lime)]"
          aria-label={isEn ? 'Profile' : 'Hồ sơ'}
        >
          {showAvatarImg ? (
            <img
              src={user.avatarUrl}
              alt="Avatar"
              onError={() => setFailedAvatarUrl(user.avatarUrl)}
            />
          ) : (
            <span>{initial}</span>
          )}
        </Link>
      </div>

      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 text-xs text-white/90">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`qros-admin-pill ${wsConnected ? '' : 'qros-admin-pill--offline'}`}>
            {wsConnected ? (isEn ? 'Online' : 'Trực tuyến') : isEn ? 'Offline' : 'Ngoại tuyến'}
          </span>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          aria-label={isEn ? 'Sign out' : 'Đăng xuất'}
          title={isEn ? 'Sign out' : 'Đăng xuất'}
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
};

export default AdminMobileHeader;
