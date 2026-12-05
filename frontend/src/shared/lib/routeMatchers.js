export const isAdminRoute = (pathname = '') => pathname.startsWith('/admin');

export const isKitchenDisplayRoute = (pathname = '') => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin/kitchen';
};

export const isCustomerMenuPath = (pathname = '') => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/menu' || normalized === '/menu-v2') return true;
  if (normalized === '/admin/menu' || normalized === '/admin/menu-v2') return false;
  return /^\/[^/]+\/menu(?:-v2)?$/.test(normalized);
};
