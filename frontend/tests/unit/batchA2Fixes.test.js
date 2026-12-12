import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('REM-011 / BUG-FE-023: auth and call-staff form errors expose role="alert" without duplicate live regions', () => {
  const files = [
    'features/auth/ui/LoginCredentialsForm.jsx',
    'features/auth/ui/LoginTwoFactorForm.jsx',
    'pages/auth/ForgotPasswordPage.jsx',
    'pages/auth/ResetPasswordPage.jsx',
    'features/customer-menu/ui/CallStaffModal.jsx',
  ];

  for (const file of files) {
    const source = readSrc(file);
    assert.match(source, /role="alert"/, `${file} must expose role="alert" on error messages`);
    assert.doesNotMatch(source, /aria-live="/, `${file} should not duplicate live region alongside role="alert"`);
  }

  const callStaffSource = readSrc('features/customer-menu/ui/CallStaffModal.jsx');
  assert.match(callStaffSource, /aria-invalid=\{Boolean\(validationError\)\}/);
  assert.match(callStaffSource, /aria-describedby=\{validationError \? 'service-request-note-error' : undefined\}/);
});

test('REM-012 / BUG-FE-024: CategoryFilter exposes aria-pressed and focus-visible ring on filter buttons', () => {
  const source = readSrc('features/customer-menu/ui/CategoryFilter.jsx');

  assert.match(source, /aria-pressed=\{selectedCategory === 'all'\}/);
  assert.match(source, /aria-pressed=\{isActive\}/);
  assert.match(source, /focus-visible:ring-2/);
});

test('REM-013 / BUG-AG-003: AuthProvider renders an accessible loading fallback instead of blank screen during refresh', () => {
  const source = readSrc('entities/session/model/AuthContext.jsx');

  assert.doesNotMatch(source, /\{!loading && children\}/);
  assert.match(source, /loading \? \([\s\S]*role="status"[\s\S]*aria-live="polite"[\s\S]*\) : \(/);
});
