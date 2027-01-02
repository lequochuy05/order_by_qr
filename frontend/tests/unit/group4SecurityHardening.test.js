import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readRepo = (relativePath) => readFileSync(resolve(testDir, '../../..', relativePath), 'utf8');
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('frontend exposes active sessions and admin-only security audit log UI', () => {
  const authService = readFrontend('src/entities/session/api/authService.js');
  assert.match(authService, /getActiveSessions:\s*async\s*\(\)\s*=>\s*api\.get\('\/auth\/sessions'\)/);
  assert.match(authService, /revokeActiveSession:/);
  assert.match(authService, /revokeOtherSessions:/);
  assert.match(authService, /getSecurityAuditLogs:/);
  assert.match(authService, /revokeUserSessions:/);

  const sessions = readFrontend('src/features/profile-management/ui/ProfileSessionsSection.jsx');
  assert.match(sessions, /Phiên đăng nhập đang hoạt động/);
  assert.match(sessions, /revokeOtherSessions/);

  const audit = readFrontend('src/features/profile-management/ui/ProfileSecurityAuditSection.jsx');
  assert.match(audit, /const isAdmin = role === 'ADMIN'/);
  assert.match(audit, /if \(!isAdmin\)\s*\{\s*return null;/);
  assert.match(audit, /AUDIT_PAGE_SIZE = 25/);
  assert.match(audit, /getSecurityAuditLogsCursor/);
  assert.match(audit, /data\?\.nextCursor/);
  assert.match(audit, /<CursorLoadMoreBar/);

  const billing = readFrontend('src/features/subscription-billing/ui/BillingManagement.jsx');
  assert.match(billing, /const invoicePageSize = 24;/);

  const profileMgmt = readFrontend('src/features/profile-management/ui/ProfileManagement.jsx');
  assert.match(profileMgmt, /<ProfileSessionsSection/);
  assert.match(profileMgmt, /<ProfileSecurityAuditSection/);
});

test('SEC-13 and SEC-14 harden PayOS checkout link, invoice print button, and PL/pgSQL search_path', () => {
  const qrModal = readFrontend(
    'src/features/subscription-billing/ui/modals/SubscriptionQrModal.jsx',
  );
  assert.match(qrModal, /parsed\.protocol === 'https:'/);
  assert.match(qrModal, /pay\.payos\.vn/);
  assert.match(qrModal, /isAllowedPayosCheckoutUrl\(invoice\.checkoutUrl\)/);

  const invoiceGen = readFrontend('src/entities/order/lib/invoiceGenerator.js');
  assert.doesNotMatch(invoiceGen, /onclick=/i);
  assert.match(invoiceGen, /addEventListener\('click'/);

  const migration = readRepo(
    'backend/src/main/resources/db/migration/V1.31__Security_Audit_Logs_And_Function_Search_Path.sql',
  );
  assert.match(migration, /CREATE TABLE IF NOT EXISTS security_audit_logs/);
  assert.match(migration, /ALTER FUNCTION rebuild_daily_order_activity_summary\(DATE\) SET search_path = public, pg_temp;/);
  assert.match(migration, /ALTER FUNCTION apply_daily_order_activity_delta\(DATE, BIGINT, BIGINT\) SET search_path = public, pg_temp;/);
  assert.match(migration, /ALTER FUNCTION sync_order_reporting_fact\(\) SET search_path = public, pg_temp;/);
  assert.match(migration, /ALTER FUNCTION soft_delete_session_memberships\(\) SET search_path = public, pg_temp;/);
});
