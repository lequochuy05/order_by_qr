import { BUSINESS_TIME_ZONE } from './businessTime.js';
import { getStatusClasses } from './statusClasses.js';

export const EMPTY_VALUE = '—';

export const toNumber = (value) => Number(value || 0);

const normalizeZero = (num) => (Object.is(num, -0) ? 0 : num);

const ISO_DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_LOCAL_DATE_TIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?$/;
const TIME_ONLY_RE = /^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

const WEEKDAY_ORDER = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const WEEKDAY_LABELS = {
  vi: {
    short: {
      MONDAY: 'T2',
      TUESDAY: 'T3',
      WEDNESDAY: 'T4',
      THURSDAY: 'T5',
      FRIDAY: 'T6',
      SATURDAY: 'T7',
      SUNDAY: 'CN',
    },
    full: {
      MONDAY: 'Thứ 2',
      TUESDAY: 'Thứ 3',
      WEDNESDAY: 'Thứ 4',
      THURSDAY: 'Thứ 5',
      FRIDAY: 'Thứ 6',
      SATURDAY: 'Thứ 7',
      SUNDAY: 'Chủ nhật',
    },
  },
  en: {
    short: {
      MONDAY: 'Mon',
      TUESDAY: 'Tue',
      WEDNESDAY: 'Wed',
      THURSDAY: 'Thu',
      FRIDAY: 'Fri',
      SATURDAY: 'Sat',
      SUNDAY: 'Sun',
    },
    full: {
      MONDAY: 'Monday',
      TUESDAY: 'Tuesday',
      WEDNESDAY: 'Wednesday',
      THURSDAY: 'Thursday',
      FRIDAY: 'Friday',
      SATURDAY: 'Saturday',
      SUNDAY: 'Sunday',
    },
  },
};

const dateTimePartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: BUSINESS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const businessWeekdayFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: 'long',
});

const currencyIntegerFormatter = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const isValidCalendarDate = (year, month, day) => {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d;
};

/**
 * Parses Date, epoch ms, ISO date, offset/Z ISO datetime, or bare local ISO datetime
 * strictly in the QROS business timezone (Asia/Ho_Chi_Minh, +07:00).
 */
export const parseBusinessDate = (value) => {
  if (value === null || value === undefined || value === '') return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const dateOnlyMatch = ISO_DATE_ONLY_RE.exec(trimmed);
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      if (!isValidCalendarDate(year, month, day)) return null;
      return new Date(`${year}-${month}-${day}T00:00:00+07:00`);
    }

    const localDateTimeMatch = ISO_LOCAL_DATE_TIME_RE.exec(trimmed);
    if (localDateTimeMatch) {
      const [, year, month, day, hour, minute, second = '00', fraction = ''] = localDateTimeMatch;
      if (!isValidCalendarDate(year, month, day)) return null;
      const ms = fraction ? `.${fraction.slice(0, 3).padEnd(3, '0')}` : '';
      const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}${ms}+07:00`);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
};

const extractHoChiMinhParts = (date) => {
  const parts = {};
  for (const part of dateTimePartsFormatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value;
    }
  }
  return parts;
};

/**
 * Extracts numeric date/time components and Java DayOfWeek enum name in Asia/Ho_Chi_Minh.
 */
export const getBusinessTimeParts = (value = new Date()) => {
  const date = parseBusinessDate(value);
  if (!date) return null;
  const parts = extractHoChiMinhParts(date);
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: businessWeekdayFormatter.format(date).toUpperCase(),
  };
};

/**
 * Format date as dd/MM/yyyy in Asia/Ho_Chi_Minh timezone.
 */
export const formatDate = (value, options = {}) => {
  const { fallback = '' } = options;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const dateOnlyMatch = ISO_DATE_ONLY_RE.exec(trimmed);
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      return isValidCalendarDate(year, month, day) ? `${day}/${month}/${year}` : fallback;
    }
  }

  const date = parseBusinessDate(value);
  if (!date) return fallback;
  const { day, month, year } = extractHoChiMinhParts(date);
  return `${day}/${month}/${year}`;
};

/**
 * Format time as 24-hour HH:mm (or HH:mm:ss when includeSeconds is true) in Asia/Ho_Chi_Minh timezone.
 */
export const formatTime = (value, options = {}) => {
  const { includeSeconds = false, fallback = '' } = options;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const timeOnlyMatch = TIME_ONLY_RE.exec(trimmed);
    if (timeOnlyMatch) {
      const [, hour, minute, second = '00'] = timeOnlyMatch;
      const hh = hour.padStart(2, '0');
      return includeSeconds ? `${hh}:${minute}:${second}` : `${hh}:${minute}`;
    }
  }

  const date = parseBusinessDate(value);
  if (!date) return fallback;
  const { hour, minute, second } = extractHoChiMinhParts(date);
  return includeSeconds ? `${hour}:${minute}:${second}` : `${hour}:${minute}`;
};

/**
 * Format date-time as dd/MM/yyyy HH:mm (or dd/MM/yyyy HH:mm:ss when includeSeconds is true)
 * in Asia/Ho_Chi_Minh timezone.
 */
export const formatDateTime = (value, options = {}) => {
  const { includeSeconds = false, fallback = '' } = options;
  const date = parseBusinessDate(value);
  if (!date) return fallback;
  const { day, month, year, hour, minute, second } = extractHoChiMinhParts(date);
  const timePart = includeSeconds ? `${hour}:${minute}:${second}` : `${hour}:${minute}`;
  return `${day}/${month}/${year} ${timePart}`;
};

/**
 * Format currency in vi-VN with dot thousands separator, no decimals, and uniform "VND" suffix
 * (e.g. "150.000 VND"). Never uses the "₫" symbol.
 */
export const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  const safe = Number.isFinite(num) ? normalizeZero(Math.round(num)) : 0;
  return `${currencyIntegerFormatter.format(safe)} VND`;
};

/**
 * Format number or stock/recipe quantity in vi-VN (dot thousands separator, comma decimal separator),
 * stripping trailing fractional zeros by default (up to 3 decimals).
 */
export const formatNumber = (value, options = {}) => {
  const { minimumFractionDigits = 0, maximumFractionDigits = 3 } = options;
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  const threshold = 0.5 * 10 ** -maximumFractionDigits;
  const safe = Math.abs(num) < threshold ? 0 : normalizeZero(num);
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safe);
};

/**
 * Format percentage in vi-VN with at most 1 decimal place (e.g. "12,5%", "10%").
 */
export const formatPercent = (value, options = {}) => {
  const {
    isRatio = false,
    maximumFractionDigits = 1,
    minimumFractionDigits = 0,
    showSign = false,
  } = options;
  const raw = Number(value ?? 0);
  if (!Number.isFinite(raw)) return '0%';
  const pct = isRatio ? raw * 100 : raw;
  const threshold = 0.5 * 10 ** -maximumFractionDigits;
  const safe = Math.abs(pct) < threshold ? 0 : normalizeZero(pct);
  const formatted = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safe);
  const prefix = showSign && safe > 0 ? '+' : '';
  return `${prefix}${formatted}%`;
};

/**
 * Format compact VND amount for chart axes (e.g. "1,5tr", "200k", "0").
 */
export const formatCompactCurrency = (value) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  const abs = Math.abs(num);
  if (abs >= 1_000_000) {
    return `${formatNumber(num / 1_000_000, { maximumFractionDigits: 1 })}tr`;
  }
  if (abs >= 1_000) {
    return `${formatNumber(num / 1_000, { maximumFractionDigits: 0 })}k`;
  }
  return formatNumber(num, { maximumFractionDigits: 0 });
};

/**
 * Formats an order identifier canonically as "#123" (or "Đơn #123" / "Order #123" when withNoun is true).
 * Never truncates the ID.
 */
export const formatOrderCode = (orderOrId, options = {}) => {
  const { withNoun = false, language = 'vi', fallback = EMPTY_VALUE } = options;
  const rawId =
    orderOrId !== null && typeof orderOrId === 'object'
      ? (orderOrId.orderId ?? orderOrId.id)
      : orderOrId;

  if (rawId === null || rawId === undefined) return fallback;
  const normalized = String(rawId).trim().replace(/^#+/, '');
  if (!normalized) return fallback;
  if (!withNoun) return `#${normalized}`;
  return language === 'en' ? `Order #${normalized}` : `Đơn #${normalized}`;
};

/**
 * Formats order source / table display cleanly without duplicated prefixes:
 * - Takeaway -> "Mang về" / "Takeaway"
 * - Merged session ("Table 01 + 02") -> "Bàn 01 + 02" / "Table 01 + 02"
 * - Single table ("01" or "Bàn 01") -> "Bàn 01" / "Table 01"
 * - Unassigned -> "Chưa gán bàn" / "Unassigned"
 */
export const formatOrderSource = (target, options = {}) => {
  const { language = 'vi', includePrefix = true } = options;
  const isEn = language === 'en';
  const takeawayLabel = isEn ? 'Takeaway' : 'Mang về';
  const unassignedLabel = isEn ? 'Unassigned' : 'Chưa gán bàn';

  if (target === null || target === undefined || target === '') {
    return unassignedLabel;
  }

  let rawLabel = '';
  if (typeof target === 'object') {
    if (String(target.orderType || '').toUpperCase() === 'TAKEAWAY') {
      return takeawayLabel;
    }
    rawLabel =
      target.tableDisplayName ??
      target.displayName ??
      target.tableNumber ??
      target.table?.displayName ??
      target.table?.tableNumber ??
      '';
  } else {
    rawLabel = String(target);
  }

  const trimmed = String(rawLabel ?? '').trim();
  if (!trimmed) return unassignedLabel;

  const upper = trimmed.toUpperCase();
  if (upper === 'TAKEAWAY' || upper === 'MANG VỀ' || upper === 'MANG ĐI') {
    return takeawayLabel;
  }
  if (
    upper === 'UNASSIGNED' ||
    upper === 'CHƯA GÁN' ||
    upper === 'CHƯA GÁN BÀN' ||
    upper === 'BÀN CHƯA GÁN BÀN'
  ) {
    return unassignedLabel;
  }

  const stripped = trimmed
    .replace(/^(?:bàn|table)\s+/i, '')
    .replace(/\+\s*(?:bàn|table)\s+/gi, '+ ')
    .trim();

  if (!stripped) return unassignedLabel;
  if (!includePrefix) return stripped;
  return `${isEn ? 'Table' : 'Bàn'} ${stripped}`;
};

/**
 * Normalizes coupon/voucher/table/SKU codes with trim + uppercase.
 */
export const normalizeCode = (code) =>
  String(code ?? '')
    .trim()
    .toUpperCase();

/**
 * Formats an elapsed duration from either a start timestamp/Date or numeric minutes:
 * - < 60m: "15 phút" / "15 mins" (compact: "15p" / "15m")
 * - >= 60m: "1g 20p" / "1h 20m" (exact hour: "1g" / "1h")
 * Clamps negative clock skew to 0.
 */
export const formatElapsedDuration = (startOrMinutes, options = {}) => {
  const {
    language = 'vi',
    compact = false,
    nowMs = Date.now(),
    isMinutes = false,
    fallback = EMPTY_VALUE,
  } = options;

  if (startOrMinutes === null || startOrMinutes === undefined || startOrMinutes === '') {
    return fallback;
  }

  let rawMinutes;
  if (typeof startOrMinutes === 'number') {
    if (!Number.isFinite(startOrMinutes)) return fallback;
    if (isMinutes || Math.abs(startOrMinutes) < 1e11) {
      rawMinutes = startOrMinutes;
    } else {
      rawMinutes = (nowMs - startOrMinutes) / 60_000;
    }
  } else {
    const startDate = parseBusinessDate(startOrMinutes);
    if (!startDate) return fallback;
    rawMinutes = (nowMs - startDate.getTime()) / 60_000;
  }

  const totalMinutes = Math.max(0, Math.floor(rawMinutes));
  const isEn = language === 'en';

  if (totalMinutes < 60) {
    if (compact) {
      return isEn ? `${totalMinutes}m` : `${totalMinutes}p`;
    }
    return isEn ? `${totalMinutes} ${totalMinutes === 1 ? 'min' : 'mins'}` : `${totalMinutes} phút`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) {
    return isEn ? `${hours}h` : `${hours}g`;
  }
  return isEn ? `${hours}h ${mins}m` : `${hours}g ${mins}p`;
};

/**
 * Formats a countdown timer in seconds as "MM:SS" (e.g. "04:59").
 */
export const formatCountdown = (seconds) => {
  const num = Number(seconds ?? 0);
  const safe = Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Formats short wait/retry durations in seconds (rounded up via Math.ceil):
 * e.g. "30 giây" (VI) / "30s" (EN or compact).
 */
export const formatDurationSeconds = (seconds, options = {}) => {
  const { language = 'vi', compact = false } = options;
  const num = Number(seconds ?? 0);
  const safe = Number.isFinite(num) ? Math.max(0, Math.ceil(num)) : 0;
  if (compact || language === 'en') {
    return `${safe}s`;
  }
  return `${safe} giây`;
};

/**
 * Formats a time window as "HH:mm - HH:mm".
 */
export const formatTimeRange = (start, end, options = {}) => {
  const { fallback = EMPTY_VALUE } = options;
  const startText = formatTime(start);
  const endText = formatTime(end);
  if (!startText && !endText) return fallback;
  return `${startText || fallback} - ${endText || fallback}`;
};

/**
 * Formats a Java DayOfWeek enum string (e.g. "MONDAY") in short or full VI/EN form.
 */
export const formatDayOfWeek = (day, options = {}) => {
  const { short = true, language = 'vi' } = options;
  const key = normalizeCode(day);
  const lang = language === 'en' ? 'en' : 'vi';
  const dict = short ? WEEKDAY_LABELS[lang].short : WEEKDAY_LABELS[lang].full;
  return dict[key] || String(day ?? '');
};

/**
 * Formats a list/set/CSV of DayOfWeek values into a unified human summary.
 */
export const formatDaysOfWeekSummary = (days, options = {}) => {
  const { language = 'vi', short = true } = options;
  const isEn = language === 'en';
  const rawList = Array.isArray(days)
    ? days
    : typeof days === 'string'
      ? days.split(',')
      : Array.from(days || []);

  const unique = new Set(rawList.map((d) => normalizeCode(d)).filter(Boolean));
  const sorted = WEEKDAY_ORDER.filter((day) => unique.has(day));

  if (sorted.length === 0 || sorted.length === WEEKDAY_ORDER.length) {
    return isEn ? 'Every day' : 'Mọi ngày trong tuần';
  }
  if (sorted.length === 5 && sorted.every((day, idx) => day === WEEKDAY_ORDER[idx])) {
    return isEn ? 'Weekdays (Mon - Fri)' : 'Ngày thường (T2 - T6)';
  }
  if (sorted.length === 2 && sorted[0] === 'SATURDAY' && sorted[1] === 'SUNDAY') {
    return isEn ? 'Weekend (Sat - Sun)' : 'Cuối tuần (T7 - CN)';
  }

  return sorted.map((day) => formatDayOfWeek(day, { short, language })).join(', ');
};

/**
 * Formats dish/item counts consistently ("12 món" / "12 items").
 */
export const formatItemCount = (count, language = 'vi') => {
  const num = Number(count ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = formatNumber(safe, { maximumFractionDigits: 0 });
  if (language === 'en') {
    return `${formatted} ${Math.abs(safe) === 1 ? 'item' : 'items'}`;
  }
  return `${formatted} món`;
};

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
