import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  canManageStaff,
  canRevokeStaffSessions,
} from '../../src/features/user-management/lib/staffPermissions.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('canRevokeStaffSessions restricts force-revoke to ADMIN targeting another user', () => {
  const admin = { userId: 1, role: 'ADMIN' };
  const manager = { userId: 2, role: 'MANAGER' };
  const staff = { userId: 3, role: 'STAFF' };
  const cashier = { userId: 4, role: 'CASHIER' };
  const chef = { userId: 5, role: 'CHEF' };

  for (const targetRole of ['STAFF', 'CASHIER', 'CHEF', 'MANAGER', 'ADMIN']) {
    assert.equal(canRevokeStaffSessions(admin, { id: 99, role: targetRole }), true);
  }

  assert.equal(canRevokeStaffSessions(admin, { id: 1, role: 'ADMIN' }), false);
  assert.equal(canRevokeStaffSessions({ userId: '1', role: 'ADMIN' }, { id: 1, role: 'ADMIN' }), false);

  for (const actor of [manager, staff, cashier, chef]) {
    assert.equal(canRevokeStaffSessions(actor, { id: 99, role: 'STAFF' }), false);
  }

  assert.equal(canRevokeStaffSessions(null, { id: 99, role: 'STAFF' }), false);
  assert.equal(canRevokeStaffSessions(admin, null), false);
  assert.equal(canRevokeStaffSessions(admin, { id: null, role: 'STAFF' }), false);
});

test('canManageStaff preserves MANAGER restriction on ADMIN and MANAGER targets', () => {
  const admin = { userId: 1, role: 'ADMIN' };
  const manager = { userId: 2, role: 'MANAGER' };

  assert.equal(canManageStaff(admin, { id: 99, role: 'ADMIN' }), true);
  assert.equal(canManageStaff(admin, { id: 98, role: 'MANAGER' }), true);
  assert.equal(canManageStaff(manager, { id: 1, role: 'ADMIN' }), false);
  assert.equal(canManageStaff(manager, { id: 3, role: 'MANAGER' }), false);
  assert.equal(canManageStaff(manager, { id: 4, role: 'STAFF' }), true);
  assert.equal(canManageStaff(manager, { id: 5, role: 'CASHIER' }), true);
  assert.equal(canManageStaff(manager, { id: 6, role: 'CHEF' }), true);
  assert.equal(canManageStaff(null, { id: 4, role: 'STAFF' }), false);
  assert.equal(canManageStaff(admin, null), false);
});

test('/admin/staffs wires revoke-all-sessions button with FSD barrel, confirm modal, tokens, and VI/EN i18n', () => {
  const router = readFrontend('src/app/router.jsx');
  assert.match(router, /path="\/admin\/staffs"/);

  const userManagement = readFrontend('src/features/user-management/ui/UserManagement.jsx');
  assert.match(userManagement, /import\s*\{\s*authService,\s*useAuth\s*\}\s*from\s*'@entities\/session';/);
  assert.match(userManagement, /authService\.revokeUserSessions\(staff\.id\)/);
  assert.match(userManagement, /await\s+confirm\(/);
  assert.match(userManagement, /canRevokeStaffSessions/);
  assert.match(userManagement, /useTranslation\('staffs'\)/);

  const userCard = readFrontend('src/features/user-management/ui/UserCard.jsx');
  assert.match(userCard, /canRevokeStaffSessions/);
  assert.match(userCard, /t\('revokeAllSessions'\)/);
  assert.match(userCard, /t\('revokeSessionsShort'\)/);
  assert.doesNotMatch(userCard, /#[0-9a-fA-F]{3,8}/);

  const requiredKeys = [
    'revokeAllSessions',
    'revokeSessionsShort',
    'revokeSessionsConfirmTitle',
    'revokeSessionsConfirmMessage',
    'revokeSessionsSuccess',
  ];
  for (const localePath of [
    'src/shared/lib/i18n/locales/vi.js',
    'src/shared/lib/i18n/locales/en.js',
  ]) {
    const locale = readFrontend(localePath);
    assert.match(locale, /\bstaffs:\s*\{/);
    for (const key of requiredKeys) {
      assert.match(locale, new RegExp(`\\b${key}:`), `${localePath} missing staffs.${key}`);
    }
  }
});
