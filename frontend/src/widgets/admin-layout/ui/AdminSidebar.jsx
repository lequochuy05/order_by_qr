import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@entities/session';
import { useServiceRequestsQueueQuery } from '@entities/service-request';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { useSettingsQuery } from '@entities/settings';
import { useSubscription } from '@entities/subscription';
import { formatNumber } from '@shared/lib';
import { ChevronDown, ChevronRight, Circle, ShieldAlert } from 'lucide-react';
import { getAccessibleNavGroups, getNavItemLabel } from '../lib/adminNavigation.js';
import { AdminNavIcon, QrosAdminLogo } from './AdminNavIcon.jsx';

const ROLE_SCOPED_CHILD_PATHS = {
  '/admin/statistics/revenue': ['ADMIN', 'MANAGER'],
};

const AdminSidebar = ({ isOpen, isCompactViewport = false }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [preferences] = useAdminPreferences();
  const isEn = preferences.language === 'en';

  const { data: settings } = useSettingsQuery({
    enabled: Boolean(user && !user.mustChangePassword),
    staleTime: 5 * 60 * 1000,
  });
  const { isPro } = useSubscription({
    enabled: Boolean(user && !user.mustChangePassword),
  });
  const canSeeServiceRequests = Boolean(
    user?.role &&
      ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'].includes(user.role) &&
      !user.mustChangePassword,
  );
  const { data: openServiceRequests } = useServiceRequestsQueueQuery(
    { status: 'OPEN', mineOnly: false, tableId: null },
    { enabled: canSeeServiceRequests },
  );
  const openServiceRequestCount = Array.isArray(openServiceRequests)
    ? openServiceRequests.length
    : 0;

  const restaurantName = settings?.restaurantName?.trim() || 'QROS';
  const navGroups = useMemo(
    () => getAccessibleNavGroups(user, preferences.language),
    [user, preferences.language],
  );

  const [expandedMenu, setExpandedMenu] = useState(null);

  const toggleSubMenu = (title) => {
    setExpandedMenu((prev) => (prev === title ? null : title));
  };

  useEffect(() => {
    navGroups.forEach((group) => {
      group.items.forEach((item) => {
        if (item.children?.some((child) => child.path === location.pathname)) {
          setExpandedMenu(item.title);
        }
      });
    });
  }, [location.pathname, navGroups]);

  return (
    <aside
      className={`qros-admin-sidebar fixed inset-y-0 left-0 z-40 flex flex-col shadow-2xl transition-all duration-300 ease-in-out ${
        isCompactViewport
          ? isOpen
            ? 'w-64 translate-x-0'
            : 'w-64 -translate-x-full overflow-hidden'
          : isOpen
            ? 'w-64 translate-x-0'
            : 'w-20 translate-x-0 overflow-visible'
      }`}
    >
      {/* Brand Header */}
      <div className="flex shrink-0 items-center gap-3 px-5 pt-5 pb-4">
        <QrosAdminLogo size={44} />
        {isOpen && (
          <div className="min-w-0">
            <span className="qros-admin-head block truncate text-[26px] leading-none tracking-[0.06em] text-white">
              {restaurantName}
            </span>
            <span className="qros-admin-script mt-0.5 block truncate text-[14px] text-[var(--qros-lime)]">
              {isEn ? 'Scan, order & enjoy' : 'Quét mã, gọi món'}
            </span>
          </div>
        )}
      </div>

      {/* Navigation Area */}
      <nav className="flex-1 overflow-y-auto px-3.5 pb-6 scrollbar-thin scrollbar-thumb-white/15">
        {user?.mustChangePassword && isOpen && (
          <div className="mb-3 rounded-2xl border border-[var(--qros-lime)]/40 bg-black/20 p-3 text-xs text-white">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-[var(--qros-lime)]">
              <ShieldAlert size={14} />
              <span>{getNavItemLabel('Yêu cầu bảo mật', null, preferences.language)}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-white/80">
              {isEn
                ? 'You must change your initial password to activate full access.'
                : 'Bạn cần đổi mật khẩu khởi tạo để kích hoạt đầy đủ tính năng.'}
            </p>
          </div>
        )}

        {navGroups.map((group) => (
          <div key={group.id}>
            {isOpen && <div className="qros-admin-grp">{group.label}</div>}

            {group.items.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isParentExpanded = expandedMenu === item.title;
              const isActive = !hasChildren
                ? location.pathname === item.path
                : item.children.some((child) => child.path === location.pathname);
              const itemBadgeCount =
                item.badgeKey === 'serviceRequests' ? openServiceRequestCount : 0;
              const itemLabel = getNavItemLabel(item.title, item.path, preferences.language);

              return (
                <div key={item.title}>
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={() => isOpen && toggleSubMenu(item.title)}
                      className={`qros-admin-nav-link group relative w-full cursor-pointer border-0 text-left ${
                        isActive && !isParentExpanded
                          ? 'on'
                          : isParentExpanded
                            ? 'bg-white/15 font-bold'
                            : 'bg-transparent'
                      } ${!isOpen ? 'justify-center px-0' : ''}`}
                    >
                      <AdminNavIcon iconKey={item.iconKey} size={18} className="shrink-0" />
                      {isOpen && (
                        <>
                          <span className="flex-1 truncate">{itemLabel}</span>
                          <span className="text-white/75">
                            {isParentExpanded ? (
                              <ChevronDown size={14} />
                            ) : (
                              <ChevronRight size={14} />
                            )}
                          </span>
                        </>
                      )}

                      {!isOpen && (
                        <div className="pointer-events-none absolute left-16 z-50 rounded-xl border border-white/15 bg-[var(--qros-forest-deep)] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-2xl transition-opacity group-hover:opacity-100">
                          {itemLabel}
                        </div>
                      )}
                    </button>
                  ) : (
                    <Link
                      to={item.path}
                      className={`qros-admin-nav-link group relative ${isActive ? 'on' : ''} ${
                        !isOpen ? 'justify-center px-0' : ''
                      }`}
                    >
                      <AdminNavIcon iconKey={item.iconKey} size={18} className="shrink-0" />
                      {isOpen && (
                        <>
                          <span className="flex-1 truncate">{itemLabel}</span>
                          {itemBadgeCount > 0 && (
                            <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--qros-lime)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--qros-forest)]">
                              {formatNumber(itemBadgeCount, { maximumFractionDigits: 0 })}
                            </span>
                          )}
                          {item.badgeKey === 'subscriptionTier' && (
                            <span
                              className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                isPro
                                  ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                                  : 'bg-white/15 text-white'
                              }`}
                            >
                              {isPro ? 'PRO' : 'FREE'}
                            </span>
                          )}
                        </>
                      )}

                      {!isOpen && itemBadgeCount > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--qros-lime)] ring-2 ring-[var(--qros-forest)]"
                        />
                      )}

                      {!isOpen && (
                        <div className="pointer-events-none absolute left-16 z-50 rounded-xl border border-white/15 bg-[var(--qros-forest-deep)] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-2xl transition-opacity group-hover:opacity-100">
                          {itemLabel}
                        </div>
                      )}
                    </Link>
                  )}

                  {hasChildren && isOpen && isParentExpanded && (
                    <div className="mt-0.5 mb-1.5 space-y-1 pl-8">
                      {item.children.map((child, childIndex) => {
                        const scopedRoles = ROLE_SCOPED_CHILD_PATHS[child.path] || child.roles;
                        if (scopedRoles && user?.role && !scopedRoles.includes(user.role)) {
                          return null;
                        }
                        const isChildActive = location.pathname === child.path;
                        return (
                          <Link
                            key={`${child.path}-${childIndex}`}
                            to={child.path}
                            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs transition-colors ${
                              isChildActive
                                ? 'bg-white/15 font-extrabold text-[var(--qros-lime)]'
                                : 'font-medium text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <Circle
                              size={6}
                              className={
                                isChildActive
                                  ? 'fill-[var(--qros-lime)] text-[var(--qros-lime)]'
                                  : 'fill-transparent text-white/50'
                              }
                            />
                            <span className="truncate">
                              {getNavItemLabel(child.title, child.path, preferences.language)}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
