import { BUSINESS_TIME_ZONE } from '../businessTime.js';
import { normalizeCode } from './primitives.js';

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
