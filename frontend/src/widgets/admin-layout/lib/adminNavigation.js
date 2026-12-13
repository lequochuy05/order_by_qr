import { getAdminRouteTitle } from './adminRouteMeta.js';

export const ADMIN_NAV_GROUPS = [
  {
    id: 'operations',
    labelVi: 'VẬN HÀNH',
    labelEn: 'OPERATIONS',
    items: [
      {
        title: 'Bảng điều khiển',
        path: '/admin/dashboard',
        iconKey: 'dashboard',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['dashboard', 'tổng quan', 'bảng điều khiển', 'doanh thu'],
      },
      {
        title: 'Đơn mang về',
        path: '/admin/takeaway',
        iconKey: 'takeaway',
        roles: ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'],
        keywords: ['takeaway', 'đơn mang về', 'đơn hàng', 'pos'],
      },
      {
        title: 'Quản lý bàn',
        path: '/admin/tables',
        iconKey: 'tables',
        roles: ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'],
        keywords: ['table', 'bàn', 'sơ đồ bàn', 'qr'],
      },
      {
        title: 'Yêu cầu bàn',
        path: '/admin/service-requests',
        iconKey: 'requests',
        roles: ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'],
        badgeKey: 'serviceRequests',
        keywords: ['service', 'yêu cầu bàn', 'gọi phục vụ', 'thanh toán'],
      },
      {
        title: 'Nhà bếp',
        path: '/admin/kitchen',
        iconKey: 'kitchen',
        roles: ['ADMIN', 'MANAGER', 'CHEF'],
        keywords: ['kitchen', 'nhà bếp', 'kds', 'chế biến'],
      },
    ],
  },
  {
    id: 'menu',
    labelVi: 'THỰC ĐƠN',
    labelEn: 'MENU & STOCK',
    items: [
      {
        title: 'Quản lý danh mục',
        path: '/admin/categories',
        iconKey: 'categories',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['category', 'danh mục', 'nhóm món'],
      },
      {
        title: 'Quản lý món ăn',
        path: '/admin/menu',
        iconKey: 'menu',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['menu', 'món ăn', 'thực đơn', 'giá'],
      },
      {
        title: 'Quản lý combo',
        path: '/admin/combo',
        iconKey: 'combo',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['combo', 'set ăn', 'gói món'],
      },
      {
        title: 'Quản lý kho',
        path: '/admin/inventory',
        iconKey: 'inventory',
        roles: ['ADMIN', 'MANAGER', 'CHEF'],
        keywords: ['inventory', 'kho', 'nguyên liệu', 'tồn kho'],
      },
    ],
  },
  {
    id: 'business',
    labelVi: 'KINH DOANH',
    labelEn: 'BUSINESS',
    items: [
      {
        title: 'Quản lý voucher',
        path: '/admin/voucher',
        iconKey: 'voucher',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['voucher', 'mã giảm giá', 'coupon'],
      },
      {
        title: 'Quản lý khuyến mãi',
        path: '/admin/promotions',
        iconKey: 'promotions',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['promotion', 'khuyến mãi', 'ưu đãi'],
      },
      {
        title: 'Lịch sử đơn hàng',
        path: '/admin/history',
        iconKey: 'history',
        roles: ['ADMIN', 'MANAGER', 'CASHIER'],
        keywords: ['history', 'lịch sử', 'đơn hàng', 'hóa đơn'],
      },
      {
        title: 'Thống kê',
        iconKey: 'statistics',
        roles: ['ADMIN', 'MANAGER'],
        children: [
          { title: 'Doanh thu', path: '/admin/statistics/revenue', roles: ['ADMIN', 'MANAGER'] },
          { title: 'Món ăn bán chạy', path: '/admin/statistics/top-dishes' },
          { title: 'Hiệu suất nhân viên', path: '/admin/statistics/staff' },
        ],
      },
    ],
  },
  {
    id: 'system',
    labelVi: 'HỆ THỐNG',
    labelEn: 'SYSTEM',
    items: [
      {
        title: 'Quản lý nhân viên',
        path: '/admin/staffs',
        iconKey: 'staffs',
        roles: ['ADMIN', 'MANAGER'],
        keywords: ['staff', 'nhân viên', 'tài khoản'],
      },
      {
        title: 'Gói dịch vụ',
        path: '/admin/billing',
        iconKey: 'billing',
        roles: ['ADMIN', 'MANAGER'],
        badgeKey: 'subscriptionTier',
        keywords: ['billing', 'pro', 'gói dịch vụ', 'subscription'],
      },
      {
        title: 'Cài đặt',
        iconKey: 'settings',
        roles: ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF', 'CHEF'],
        children: [
          { title: 'Thông tin cá nhân', path: '/admin/profile' },
          { title: 'Cài đặt nhà hàng', path: '/admin/settings', roles: ['ADMIN'] },
          {
            title: 'Tùy chọn cá nhân',
            path: '/admin/settings',
            roles: ['MANAGER', 'CASHIER', 'STAFF', 'CHEF'],
          },
        ],
      },
    ],
  },
];

const ENGLISH_MENU_LABELS = {
  'Thống kê': 'Statistics',
  'Cài đặt': 'Settings',
  'Cài đặt nhà hàng': 'Restaurant Settings',
  'Tùy chọn cá nhân': 'Preferences',
  'Đổi mật khẩu': 'Change Password',
  'Yêu cầu bảo mật': 'Security Requirement',
};

export const getNavItemLabel = (text, path, language = 'vi') => {
  if (path && path !== '/admin/settings') {
    return getAdminRouteTitle(path, language);
  }
  if (language !== 'en') return text;
  return ENGLISH_MENU_LABELS[text] || text;
};

export const getAccessibleNavGroups = (user, language = 'vi') => {
  if (user?.mustChangePassword) {
    return [
      {
        id: 'security',
        label: language === 'en' ? 'SECURITY' : 'BẢO MẬT',
        items: [
          {
            title: 'Đổi mật khẩu',
            path: '/admin/profile',
            iconKey: 'password',
            roles: ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF', 'CHEF'],
          },
        ],
      },
    ];
  }

  return ADMIN_NAV_GROUPS.map((group) => {
    const items = group.items
      .filter((item) => !user?.role || item.roles.includes(user.role))
      .map((item) => {
        if (!item.children) return item;
        const visibleChildren = item.children.filter(
          (child) => !child.roles || !user?.role || child.roles.includes(user.role),
        );
        return { ...item, children: visibleChildren };
      })
      .filter((item) => !item.children || item.children.length > 0);

    return {
      id: group.id,
      label: language === 'en' ? group.labelEn : group.labelVi,
      items,
    };
  }).filter((group) => group.items.length > 0);
};

export const getFlatAccessibleRoutes = (user, language = 'vi') => {
  const groups = getAccessibleNavGroups(user, language);
  const results = [];

  for (const group of groups) {
    for (const item of group.items) {
      if (item.path) {
        results.push({
          title: getNavItemLabel(item.title, item.path, language),
          groupLabel: group.label,
          path: item.path,
          iconKey: item.iconKey,
          keywords: item.keywords || [],
        });
      } else if (item.children) {
        for (const child of item.children) {
          results.push({
            title: getNavItemLabel(child.title, child.path, language),
            groupLabel: group.label,
            path: child.path,
            iconKey: item.iconKey,
            keywords: item.keywords || [],
          });
        }
      }
    }
  }

  return results;
};
