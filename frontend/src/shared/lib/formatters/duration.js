import { EMPTY_VALUE } from './primitives.js';
import { formatTime, parseBusinessDate } from './dateTime.js';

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
