import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useServiceRequestsQueueQuery } from '@entities/service-request';
import { useAuth } from '@entities/session';
import { useAdminPreferences } from '@shared/hooks/useAdminPreferences.js';

import { getAccessibleNavGroups } from '../lib/adminNavigation.js';
import AdminMoreSheet from './AdminMoreSheet.jsx';
import { AdminNavIcon } from './AdminNavIcon.jsx';
import AdminQrScanOverlay from './AdminQrScanOverlay.jsx';

const AdminMobileBottomNav = () => {
  const { user, logout } = useAuth();
  const [preferences] = useAdminPreferences();
  const location = useLocation();
  const navigate = useNavigate();
  const isEn = preferences.language === 'en';
  const [moreOpen, setMoreOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const canSeeServiceRequests = Boolean(
    user?.role &&
    ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'].includes(user.role) &&
    !user.mustChangePassword,
  );
  const { data: openServiceRequests } = useServiceRequestsQueueQuery(
    { status: 'OPEN', mineOnly: false, tableId: null },
    { enabled: canSeeServiceRequests },
  );
  const hasAlerts = Array.isArray(openServiceRequests) && openServiceRequests.length > 0;

  const navGroups = useMemo(
    () => getAccessibleNavGroups(user, preferences.language),
    [user, preferences.language],
  );

  const role = user?.role;
  const isChef = role === 'CHEF';
  const isFloorStaff = role === 'STAFF' || role === 'CASHIER';

  const navTabs = useMemo(() => {
    if (isChef) {
      return [
        {
          key: 'kitchen',
          path: '/admin/kitchen',
          iconKey: 'kitchen',
          label: isEn ? 'Kitchen' : 'Bếp',
        },
        {
          key: 'inventory',
          path: '/admin/inventory',
          iconKey: 'inventory',
          label: isEn ? 'Stock' : 'Kho',
        },
        {
          key: 'profile',
          path: '/admin/profile',
          iconKey: 'staffs',
          label: isEn ? 'Profile' : 'Hồ sơ',
        },
      ];
    }

    if (isFloorStaff) {
      return [
        {
          key: 'tables',
          path: '/admin/tables',
          iconKey: 'tables',
          label: isEn ? 'Tables' : 'Bàn',
        },
        {
          key: 'takeaway',
          path: '/admin/takeaway',
          iconKey: 'takeaway',
          label: isEn ? 'Orders' : 'Đơn',
        },
        {
          key: 'requests',
          path: '/admin/service-requests',
          iconKey: 'requests',
          label: isEn ? 'Requests' : 'Yêu cầu',
          hasDot: hasAlerts,
        },
      ];
    }

    return [
      {
        key: 'dashboard',
        path: '/admin/dashboard',
        iconKey: 'dashboard',
        label: isEn ? 'Overview' : 'Tổng quan',
      },
      {
        key: 'takeaway',
        path: '/admin/takeaway',
        iconKey: 'takeaway',
        label: isEn ? 'Orders' : 'Đơn',
      },
      {
        key: 'kitchen',
        path: '/admin/kitchen',
        iconKey: 'kitchen',
        label: isEn ? 'Kitchen' : 'Bếp',
        hasDot: hasAlerts,
      },
    ];
  }, [hasAlerts, isChef, isEn, isFloorStaff]);

  const showCenterQrFab = !isChef;

  const handleNavigate = (path) => {
    setMoreOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav
        className={`qros-mobile-bn ${showCenterQrFab ? '' : 'qros-mobile-bn--flat'}`}
        aria-label={isEn ? 'Mobile navigation' : 'Điều hướng nhanh'}
      >
        {navTabs.slice(0, 2).map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={location.pathname === tab.path ? 'on' : ''}
            onClick={() => handleNavigate(tab.path)}
          >
            <AdminNavIcon iconKey={tab.iconKey} size={22} />
            <span>{tab.label}</span>
          </button>
        ))}

        {showCenterQrFab && (
          <button
            type="button"
            className="qros-bn-fab"
            aria-label={isEn ? 'Scan QR' : 'Quét QR'}
            onClick={() => setQrOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
              <g opacity=".55" strokeWidth="1.6">
                <rect x="8" y="8" width="3" height="3" />
                <rect x="13" y="8" width="3" height="3" />
                <rect x="8" y="13" width="3" height="3" />
                <path d="M13 13h3v3" />
              </g>
              <rect
                className="qros-bn-ln"
                x="3"
                y="11"
                width="18"
                height="2"
                rx="1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </button>
        )}

        {navTabs.slice(2).map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={location.pathname === tab.path ? 'on' : ''}
            onClick={() => handleNavigate(tab.path)}
          >
            <AdminNavIcon iconKey={tab.iconKey} size={22} />
            <span>{tab.label}</span>
            {tab.hasDot && <b className="qros-bn-dot" />}
          </button>
        ))}

        <button type="button" className={moreOpen ? 'on' : ''} onClick={() => setMoreOpen(true)}>
          <AdminNavIcon iconKey="history" size={22} />
          <span>{isEn ? 'More' : 'Thêm'}</span>
        </button>
      </nav>

      <AdminQrScanOverlay
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        isEn={isEn}
        showTableMapButton={role !== 'CHEF'}
        onOpenTableMap={() => {
          setQrOpen(false);
          navigate('/admin/tables');
        }}
      />

      <AdminMoreSheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        isEn={isEn}
        language={preferences.language}
        navGroups={navGroups}
        onLogout={logout}
      />
    </>
  );
};

export default AdminMobileBottomNav;
