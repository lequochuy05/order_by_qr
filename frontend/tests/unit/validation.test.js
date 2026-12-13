import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CANONICAL_VN_PHONE_REGEX,
  PASSWORD_MAX_UTF8_BYTES,
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULES,
  VN_PHONE_REGEX,
  formatPhone,
  getUtf8ByteLength,
  isValidHotlinePhone,
  isValidVnPhone,
  normalizeVnPhone,
  validatePasswordPolicy,
} from '@shared/lib';

test('normalizeVnPhone canonicalizes 0/+84/84 and strips separators', () => {
  assert.equal(normalizeVnPhone('0901234567'), '0901234567');
  assert.equal(normalizeVnPhone('0901 234 567'), '0901234567');
  assert.equal(normalizeVnPhone('0901.234.567'), '0901234567');
  assert.equal(normalizeVnPhone('0901-234-567'), '0901234567');
  assert.equal(normalizeVnPhone('+84 901 234 567'), '0901234567');
  assert.equal(normalizeVnPhone('+84901234567'), '0901234567');
  assert.equal(normalizeVnPhone('84901234567'), '0901234567');
  assert.equal(normalizeVnPhone(' (84) 901-234-567 '), '0901234567');
  assert.equal(normalizeVnPhone(''), '');
  assert.equal(normalizeVnPhone(null), '');
  assert.equal(normalizeVnPhone(undefined), '');
});

test('VN_PHONE_REGEX, CANONICAL_VN_PHONE_REGEX, and isValidVnPhone validate VN numbers', () => {
  assert.equal(VN_PHONE_REGEX.test('0901234567'), true);
  assert.equal(VN_PHONE_REGEX.test('84901234567'), true);
  assert.equal(VN_PHONE_REGEX.test('+84901234567'), true);
  assert.equal(CANONICAL_VN_PHONE_REGEX.test('0901234567'), true);
  assert.equal(CANONICAL_VN_PHONE_REGEX.test('+84901234567'), false);

  assert.equal(isValidVnPhone('0901 234 567'), true);
  assert.equal(isValidVnPhone('+84 901-234-567'), true);
  assert.equal(isValidVnPhone('84901234567'), true);
  assert.equal(isValidVnPhone('090123456'), false);
  assert.equal(isValidVnPhone('09012345678'), false);
  assert.equal(isValidVnPhone('1900 1234'), false);
  assert.equal(isValidVnPhone(''), false);
});

test('isValidHotlinePhone accepts both VN mobile numbers and restaurant hotlines/landlines', () => {
  assert.equal(isValidHotlinePhone('0901 234 567'), true);
  assert.equal(isValidHotlinePhone('+84 901 234 567'), true);
  assert.equal(isValidHotlinePhone('1900 1234'), true);
  assert.equal(isValidHotlinePhone('(028) 3822 1234'), true);
  assert.equal(isValidHotlinePhone('12345'), false);
  assert.equal(isValidHotlinePhone('abc-123456'), false);
  assert.equal(isValidHotlinePhone(''), false);
  assert.equal(isValidHotlinePhone(null), false);
});

test('formatPhone displays VN phone numbers as 0901 234 567 and preserves non-VN hotlines', () => {
  assert.equal(formatPhone('0901234567'), '0901 234 567');
  assert.equal(formatPhone('+84901234567'), '0901 234 567');
  assert.equal(formatPhone('84.901.234.567'), '0901 234 567');
  assert.equal(formatPhone('1900 1234'), '1900 1234');
  assert.equal(formatPhone('', '—'), '—');
  assert.equal(formatPhone(null, '—'), '—');
  assert.equal(formatPhone(undefined), '');
});

test('getUtf8ByteLength counts multi-byte UTF-8 characters accurately', () => {
  assert.equal(getUtf8ByteLength('Abc1234!'), 8);
  // Vietnamese character "á" is 2 UTF-8 bytes; "ế" is 3 UTF-8 bytes
  assert.equal(getUtf8ByteLength('ế'), 3);
  assert.equal(getUtf8ByteLength(''), 0);
});

test('validatePasswordPolicy matches Backend DTO policy (8..72 UTF-8 bytes, upper, digit, special)', () => {
  assert.equal(PASSWORD_MIN_LENGTH, 8);
  assert.equal(PASSWORD_MAX_UTF8_BYTES, 72);
  assert.equal(PASSWORD_RULES.length, 4);

  // Valid passwords including underscore, hyphen, plus, equals special chars (no lowercase required)
  for (const validPwd of ['Admin@123', 'ADMIN_123', 'Pass-1234', 'Qros+2026', 'Abcd=9999']) {
    const res = validatePasswordPolicy(validPwd, 'vi');
    assert.equal(res.valid, true, `${validPwd} should be valid`);
    assert.equal(res.passedCount, 4);
    assert.equal(res.error, '');
  }

  // Too short
  const tooShortVi = validatePasswordPolicy('Ab1!567', 'vi');
  assert.equal(tooShortVi.valid, false);
  assert.equal(tooShortVi.checks.minLength, false);
  assert.match(tooShortVi.error, /8 ký tự/);

  const tooShortEn = validatePasswordPolicy('Ab1!567', 'en');
  assert.equal(tooShortEn.valid, false);
  assert.match(tooShortEn.error, /at least 8 characters/);

  // Exceeds 72 UTF-8 bytes with multi-byte chars (< 72 JS chars, > 72 UTF-8 bytes)
  const overUtf8 = `A1!${'ế'.repeat(24)}`; // 3 + 72 = 75 bytes, 27 chars
  assert.equal(overUtf8.length < 72, true);
  assert.equal(getUtf8ByteLength(overUtf8) > 72, true);
  const overUtf8Vi = validatePasswordPolicy(overUtf8, 'vi');
  assert.equal(overUtf8Vi.valid, false);
  assert.equal(overUtf8Vi.checks.maxBytes, false);
  assert.match(overUtf8Vi.error, /72 byte UTF-8/);

  const overUtf8En = validatePasswordPolicy(overUtf8, 'en');
  assert.equal(overUtf8En.valid, false);
  assert.match(overUtf8En.error, /72 UTF-8 bytes/);

  // Missing uppercase
  const noUpper = validatePasswordPolicy('admin@123', 'en');
  assert.equal(noUpper.valid, false);
  assert.equal(noUpper.checks.uppercase, false);
  assert.match(noUpper.error, /uppercase/i);

  // Missing digit
  const noDigit = validatePasswordPolicy('Admin@abc', 'vi');
  assert.equal(noDigit.valid, false);
  assert.equal(noDigit.checks.digit, false);
  assert.match(noDigit.error, /chữ số/);

  // Missing special (spaces do NOT count as special chars)
  const spaceOnly = validatePasswordPolicy('Admin 1234', 'en');
  assert.equal(spaceOnly.valid, false);
  assert.equal(spaceOnly.checks.special, false);
  assert.match(spaceOnly.error, /special character/i);
});
