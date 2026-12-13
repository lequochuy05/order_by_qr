export const ADMIN_ROUTE_TITLES = Object.freeze({
  '/admin/dashboard': { vi: 'Bảng điều khiển', en: 'Dashboard' },
  '/admin/takeaway': { vi: 'Đơn mang về', en: 'Takeaway Orders' },
  '/admin/tables': { vi: 'Quản lý bàn', en: 'Tables' },
  '/admin/service-requests': { vi: 'Yêu cầu bàn', en: 'Service Requests' },
  '/admin/kitchen': { vi: 'Nhà bếp', en: 'Kitchen' },
  '/admin/categories': { vi: 'Quản lý danh mục', en: 'Categories' },
  '/admin/menu': { vi: 'Quản lý món ăn', en: 'Menu Items' },
  '/admin/combo': { vi: 'Quản lý combo', en: 'Combos' },
  '/admin/inventory': { vi: 'Quản lý kho', en: 'Inventory' },
  '/admin/voucher': { vi: 'Quản lý voucher', en: 'Vouchers' },
  '/admin/promotions': { vi: 'Quản lý khuyến mãi', en: 'Promotions' },
  '/admin/staffs': { vi: 'Quản lý nhân viên', en: 'Staff' },
  '/admin/orders': { vi: 'Quản lý đơn hàng', en: 'Orders' },
  '/admin/history': { vi: 'Lịch sử đơn hàng', en: 'Order History' },
  '/admin/statistics': { vi: 'Thống kê', en: 'Statistics' },
  '/admin/statistics/revenue': { vi: 'Doanh thu', en: 'Revenue' },
  '/admin/statistics/top-dishes': { vi: 'Món ăn bán chạy', en: 'Top Dishes' },
  '/admin/statistics/staff': { vi: 'Hiệu suất nhân viên', en: 'Staff Performance' },
  '/admin/billing': { vi: 'Gói dịch vụ', en: 'Billing & Plan' },
  '/admin/profile': { vi: 'Thông tin cá nhân', en: 'Profile' },
  '/admin/settings': { vi: 'Cài đặt', en: 'Settings' },
});

export const getAdminRouteTitle = (path, language = 'vi') => {
  const entry = ADMIN_ROUTE_TITLES[path] || ADMIN_ROUTE_TITLES['/admin/dashboard'];
  return language === 'en' ? entry.en : entry.vi;
};
