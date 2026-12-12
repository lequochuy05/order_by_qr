import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@entities/session';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { formatRole } from '@shared/lib';
import { adminWsService } from '@shared/lib/websocket.js';
import { LogOut, Maximize2, Menu, Minimize2, Search } from 'lucide-react';
import { getFlatAccessibleRoutes } from '../lib/adminNavigation.js';
import { AdminNavIcon } from './AdminNavIcon.jsx';

const AdminHeader = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const [preferences] = useAdminPreferences();
  const navigate = useNavigate();
  const isEn = preferences.language === 'en';
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [wsConnected, setWsConnected] = useState(() => adminWsService.isConnected());
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    return adminWsService.addConnectListener((connected) => {
      setWsConnected(connected);
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const accessibleRoutes = useMemo(
    () => getFlatAccessibleRoutes(user, preferences.language),
    [user, preferences.language],
  );

  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return accessibleRoutes
      .filter(
        (route) =>
          route.title.toLowerCase().includes(q) ||
          route.groupLabel.toLowerCase().includes(q) ||
          route.keywords.some((kw) => kw.toLowerCase().includes(q)),
      )
      .slice(0, 6);
  }, [accessibleRoutes, searchQuery]);

  const handleSelectRoute = (path) => {
    setSearchQuery('');
    setSearchFocused(false);
    navigate(path);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && filteredRoutes.length > 0) {
      e.preventDefault();
      handleSelectRoute(filteredRoutes[0].path);
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  };

  const initial = (user?.fullName?.trim() || 'Q').charAt(0).toUpperCase();
  const showAvatarImg = Boolean(user?.avatarUrl && failedAvatarUrl !== user.avatarUrl);

  return (
    <header className="relative sticky top-0 z-30 flex min-w-0 shrink-0 items-center gap-3 px-6 pt-4 pb-2">
      <button
        type="button"
        onClick={toggleSidebar}
        className="qros-admin-burger shrink-0 cursor-pointer"
        aria-label={isEn ? 'Toggle sidebar' : 'Chuyển đổi menu thanh bên'}
      >
        <Menu size={20} />
      </button>

      {/* Search Bar */}
      <div className="qros-admin-search" ref={searchBoxRef}>
        <Search
          size={19}
          className="pointer-events-none absolute top-3.5 left-3.5 text-[var(--qros-forest-ink)]"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setSearchFocused(true);
          }}
          onFocus={() => setSearchFocused(true)}
          onKeyDown={handleSearchKeyDown}
          placeholder={isEn ? 'Search navigation search...' : 'Tìm kiếm nhanh chức năng...'}
          aria-label={isEn ? 'Quick navigation search' : 'Tìm nhanh chức năng'}
          className="qros-admin-search-input"
        />

        {searchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-xl">
            {filteredRoutes.length > 0 ? (
              filteredRoutes.map((item, idx) => (
                <button
                  key={`${item.path}-${idx}`}
                  type="button"
                  onClick={() => handleSelectRoute(item.path)}
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-xs transition-colors hover:bg-[var(--qros-cream)]"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]">
                    <AdminNavIcon iconKey={item.iconKey} size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-[var(--qros-ink)]">{item.title}</p>
                    <p className="truncate text-[10px] font-semibold text-[var(--qros-muted)]">
                      {item.groupLabel}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-3 text-xs text-[var(--qros-muted)]">
                {isEn ? 'No matching section found.' : 'Không tìm thấy mục phù hợp.'}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Live WebSocket Badge */}
      <div
        className={`qros-admin-pill ${wsConnected ? '' : 'qros-admin-pill--offline'}`}
        title={wsConnected ? 'WebSocket connected' : 'WebSocket disconnected'}
      >
        <span>
          {wsConnected ? (isEn ? 'Online' : 'Trực tuyến') : isEn ? 'Offline' : 'Ngoại tuyến'}
        </span>
      </div>

      {/* User Pill */}
      <Link to="/admin/profile" className="qros-admin-user">
        <div className="qros-admin-av">
          {showAvatarImg ? (
            <img
              src={user.avatarUrl}
              alt="Avatar"
              onError={() => setFailedAvatarUrl(user.avatarUrl)}
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <div className="hidden min-w-0 sm:block">
          <b className="block max-w-36 truncate text-[13px] font-extrabold text-[var(--qros-ink)]">
            {user?.fullName || (isEn ? 'User' : 'Người dùng')}
          </b>
          <small className="block text-[11px] font-extrabold uppercase text-[var(--qros-orange)]">
            {formatRole(user?.role, preferences.language)}
          </small>
        </div>
      </Link>

      {/* Fullscreen & Logout */}
      <button
        type="button"
        onClick={toggleFullscreen}
        className="qros-admin-burger hidden cursor-pointer lg:inline-flex"
        title={
          isEn
            ? isFullscreen
              ? 'Minimize'
              : 'Fullscreen'
            : isFullscreen
              ? 'Thu nhỏ'
              : 'Toàn màn hình'
        }
      >
        {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>

      <button
        type="button"
        onClick={logout}
        className="qros-admin-burger cursor-pointer hover:text-rose-600"
        title={isEn ? 'Sign out' : 'Đăng xuất'}
        aria-label={isEn ? 'Sign out' : 'Đăng xuất'}
      >
        <LogOut size={18} />
      </button>
    </header>
  );
};

export default AdminHeader;
