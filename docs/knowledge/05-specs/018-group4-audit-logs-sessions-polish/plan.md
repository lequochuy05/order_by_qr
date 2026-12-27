# Plan 018 — Group 4 Part A

1. **Migration (`V1.31`):** `security_audit_logs` table + 3 query indexes + `ALTER FUNCTION ... SET search_path = public, pg_temp;` for `rebuild_daily_order_activity_summary`, `apply_daily_order_activity_delta`, `sync_order_reporting_fact`, `soft_delete_session_memberships`.
2. **Event & Route Contracts (`shared`):** Add `DomainEvents.SecurityAuditEvent` and `ApiRoutes.SECURITY = "/api/v1/security"`.
3. **Auth Module (`com.qros.modules.auth`):**
   - `SecurityAuditLog`, `SecurityAuditLogRepository`, `SecurityAuditLogResponse`, `SecurityAuditLogService`, `SecurityAuditEventListener`, `SecurityAuditController`.
   - Extend `RefreshTokenStore` / `RedisRefreshTokenStore` / `RefreshTokenService` with session metadata and `listSessions` / `revokeSessionByFamilyId` / `revokeOtherSessions`.
   - Wire `SecurityAuditEvent` in `AuthController`, `Admin2faController`, `UserService`, `SystemSettingsService`.
   - Add `ActiveSessionsController` (`GET /auth/sessions`, `DELETE /auth/sessions/{familyId}`, `POST /auth/sessions/revoke-others`) and Admin revoke-all endpoint in `SecurityAuditController`.
4. **Hardening (`SEC-13`, `SEC-14`, `SEC-09`):** `SecurityConfig` JSON 401 + `SELF_DELETE`, `SecurityRoutes`, `PublicSettingsResponse`, `SystemSettingsUpdateRequest`, `SystemSettingsController` (`wifiPassword` role check), `PayosGateway`, `SubscriptionPayosGateway`, `TokenBlacklistService`, `JwtAuthFilter`, `SubscriptionQrModal.jsx`, `invoiceGenerator.js`.
5. **Frontend Profile UI:** Add `getActiveSessions`, `revokeActiveSession`, `revokeOtherSessions`, `getSecurityAuditLogs`, `revokeUserSessions` to `authService.js`; add `ProfileSessionsSection.jsx` and `ProfileSecurityAuditSection.jsx` to `ProfileManagement.jsx`.
6. **Tests & Verification:** Backend unit tests (`SecurityAuditLogServiceTest`, `ActiveSessionsTest`, `TokenBlacklistServiceTest`, `SettingsSecurityHardeningTest`, `PayosReturnPathTest`), frontend unit test (`group4SecurityHardening.test.js`), `mvn verify` (Spotless + ArchUnit + Testcontainers PG16/Redis7), `npm test/lint/build`, push `origin/feat/group4-audit-logs-sessions-polish`.
