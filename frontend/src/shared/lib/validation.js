export const VN_PHONE_REGEX = /^(?:\+84|84|0)[0-9]{9}$/;
export const CANONICAL_VN_PHONE_REGEX = /^0[0-9]{9}$/;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_UTF8_BYTES = 72;

export const getUtf8ByteLength = (value) => new TextEncoder().encode(String(value ?? '')).length;

/**
 * Strips common separators (spaces, dots, hyphens, parentheses) and canonicalizes
 * Vietnamese mobile numbers (+84xxxxxxxxx / 84xxxxxxxxx -> 0xxxxxxxxx).
 */
export const normalizeVnPhone = (raw) => {
  if (raw === null || raw === undefined) return '';
  const cleaned = String(raw)
    .trim()
    .replace(/[\s.\-()]+/g, '');
  if (!cleaned) return '';
  if (/^\+84[0-9]{9}$/.test(cleaned)) {
    return `0${cleaned.slice(3)}`;
  }
  if (/^84[0-9]{9}$/.test(cleaned)) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
};

/**
 * Checks whether a phone string is a valid Vietnamese 10-digit number
 * (accepts 0xxxxxxxxx, 84xxxxxxxxx, +84xxxxxxxxx, with optional spacing/separators).
 */
export const isValidVnPhone = (raw) => CANONICAL_VN_PHONE_REGEX.test(normalizeVnPhone(raw));

/**
 * Checks whether a restaurant hotline string is valid (either a VN mobile number or a
 * 6..30-char landline/hotline matching Backend SystemSettingsUpdateRequest).
 */
export const isValidHotlinePhone = (raw) => {
  if (raw === null || raw === undefined) return false;
  const trimmed = String(raw).trim();
  if (!trimmed) return false;
  return isValidVnPhone(trimmed) || /^[0-9+()\-\s]{6,30}$/.test(trimmed);
};

/**
 * Formats a Vietnamese phone number for human display as "0901 234 567".
 * Non-VN / custom strings fall back to trimmed raw value; empty values return fallback.
 */
export const formatPhone = (raw, fallback = '') => {
  if (raw === null || raw === undefined) return fallback;
  const trimmed = String(raw).trim();
  if (!trimmed) return fallback;
  const normalized = normalizeVnPhone(trimmed);
  if (CANONICAL_VN_PHONE_REGEX.test(normalized)) {
    return `${normalized.slice(0, 4)} ${normalized.slice(4, 7)} ${normalized.slice(7)}`;
  }
  return trimmed;
};

/**
 * Canonical password checklist rules matching Backend DTO @Pattern + @MaxUtf8Bytes(72).
 */
export const PASSWORD_RULES = [
  {
    key: 'minLength',
    label: { vi: '8+ ký tự', en: '8+ chars' },
    test: (value) => String(value ?? '').length >= PASSWORD_MIN_LENGTH,
  },
  {
    key: 'uppercase',
    label: { vi: 'Chữ hoa', en: 'Uppercase' },
    test: (value) => /[A-Z]/.test(String(value ?? '')),
  },
  {
    key: 'digit',
    label: { vi: 'Số', en: 'Number' },
    test: (value) => /[0-9]/.test(String(value ?? '')),
  },
  {
    key: 'special',
    label: { vi: 'Ký tự đặc biệt', en: 'Special char' },
    test: (value) => /[^A-Za-z0-9\s]/.test(String(value ?? '')),
  },
];

/**
 * Validates a password against the unified QROS policy (matching Backend 5 auth/user DTOs):
 * - 8..72 chars and <= 72 UTF-8 bytes
 * - at least 1 uppercase letter, 1 digit, and 1 non-alphanumeric non-space special char
 */
export const validatePasswordPolicy = (password, language = 'vi') => {
  const value = String(password ?? '');
  const isEn = language === 'en';
  const checks = {
    minLength: value.length >= PASSWORD_MIN_LENGTH,
    maxBytes: getUtf8ByteLength(value) <= PASSWORD_MAX_UTF8_BYTES,
    uppercase: /[A-Z]/.test(value),
    digit: /[0-9]/.test(value),
    special: /[^A-Za-z0-9\s]/.test(value),
  };

  const passedCount = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  const valid =
    checks.minLength && checks.maxBytes && checks.uppercase && checks.digit && checks.special;

  let error = '';
  if (!checks.minLength) {
    error = isEn ? 'Password must be at least 8 characters' : 'Mật khẩu phải có ít nhất 8 ký tự';
  } else if (!checks.maxBytes) {
    error = isEn
      ? 'Password must not exceed 72 UTF-8 bytes'
      : 'Mật khẩu không được vượt quá 72 byte UTF-8';
  } else if (!checks.uppercase) {
    error = isEn
      ? 'Password must include at least 1 uppercase letter'
      : 'Mật khẩu phải chứa ít nhất 1 chữ hoa';
  } else if (!checks.digit) {
    error = isEn
      ? 'Password must include at least 1 number'
      : 'Mật khẩu phải chứa ít nhất 1 chữ số';
  } else if (!checks.special) {
    error = isEn
      ? 'Password must include at least 1 special character'
      : 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt';
  }

  return {
    valid,
    passedCount,
    totalRules: PASSWORD_RULES.length,
    checks,
    error,
  };
};
