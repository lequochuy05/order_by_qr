import { getStatusClasses } from '../statusClasses.js';
import { EMPTY_VALUE, normalizeCode } from './primitives.js';
import { formatNumber } from './currency.js';

/**
 * Formats byte size cleanly with vi-VN decimals and a space before the unit (e.g. "2,45 MB", "512 KB").
 */
export const formatFileSize = (bytes) => {
  const num = Number(bytes ?? 0);
  if (!Number.isFinite(num) || num <= 0) return '0 B';
  if (num >= 1024 * 1024) {
    return `${formatNumber(num / (1024 * 1024), { maximumFractionDigits: 2 })} MB`;
  }
  if (num >= 1024) {
    return `${formatNumber(num / 1024, { maximumFractionDigits: 1 })} KB`;
  }
  return `${formatNumber(num, { maximumFractionDigits: 0 })} B`;
};

/**
 * Formats unlimited quotas/usage limits consistently ("Vô hạn" / "Unlimited").
 */
export const formatUnlimited = (language = 'vi') => (language === 'en' ? 'Unlimited' : 'Vô hạn');

/**
 * Formats staff roles in VI/EN.
 */
export const formatRole = (role, language = 'vi') => {
  const key = normalizeCode(role);
  const roles =
    language === 'en'
      ? {
          ADMIN: 'Admin',
          MANAGER: 'Manager',
          CASHIER: 'Cashier',
          STAFF: 'Staff',
          CHEF: 'Kitchen',
        }
      : {
          ADMIN: 'Quản trị viên',
          MANAGER: 'Quản lý',
          CASHIER: 'Thu ngân',
          STAFF: 'Nhân viên',
          CHEF: 'Bếp',
        };
  return roles[key] || role || '';
};

/**
 * Formats payment method canonically ("VietQR (PayOS)" or "Tiền mặt" / "Cash").
 */
export const formatPaymentMethod = (method, language = 'vi') => {
  const key = normalizeCode(method);
  if (!key) return EMPTY_VALUE;
  if (key === 'PAYOS' || key === 'ONLINE' || key === 'VIETQR') {
    return 'VietQR (PayOS)';
  }
  if (key === 'CASH') {
    return language === 'en' ? 'Cash' : 'Tiền mặt';
  }
  return String(method);
};

export const USER_STATUS = {
  ACTIVE: {
    label: 'Hoạt động',
    labelEn: 'Active',
    color: 'emerald',
    classes: getStatusClasses('emerald'),
  },
  INACTIVE: {
    label: 'Ngừng hoạt động',
    labelEn: 'Inactive',
    color: 'slate',
    classes: getStatusClasses('slate'),
  },
  BANNED: {
    label: 'Đã khóa',
    labelEn: 'Banned',
    color: 'rose',
    classes: getStatusClasses('rose'),
  },
};

const resolveStatusMeta = (entry, language = 'vi') => ({
  label: language === 'en' ? entry.labelEn : entry.label,
  color: entry.color,
  classes: entry.classes || getStatusClasses(entry.color),
});

/**
 * Formats operational entity statuses in VI/EN with dark-mode-safe semantic classes:
 * - active: catalog selling state (Đang bán / Ngừng bán)
 * - available: stock/kitchen availability (Còn món / Hết món)
 * - staff: user account status (ACTIVE / INACTIVE / BANNED; boolean false -> INACTIVE)
 */
export const formatStatus = (type, status, language = 'vi') => {
  if (type === 'active') {
    const entry = status
      ? { label: 'Đang bán', labelEn: 'Active', color: 'emerald' }
      : { label: 'Ngừng bán', labelEn: 'Inactive', color: 'slate' };
    return resolveStatusMeta(entry, language);
  }

  if (type === 'available') {
    const entry = status
      ? { label: 'Còn món', labelEn: 'Available', color: 'emerald' }
      : { label: 'Hết món', labelEn: 'Sold out', color: 'rose' };
    return resolveStatusMeta(entry, language);
  }

  if (type === 'staff') {
    if (status === true) return resolveStatusMeta(USER_STATUS.ACTIVE, language);
    if (status === false) return resolveStatusMeta(USER_STATUS.INACTIVE, language);
    const key = normalizeCode(status);
    if (USER_STATUS[key]) {
      return resolveStatusMeta(USER_STATUS[key], language);
    }
  }

  return {
    label: status === null || status === undefined ? EMPTY_VALUE : String(status),
    color: 'slate',
    classes: getStatusClasses('slate'),
  };
};
