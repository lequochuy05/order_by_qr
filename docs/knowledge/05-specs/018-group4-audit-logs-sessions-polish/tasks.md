# Tasks 018 — Group 4 Part A

## Nhóm 1 — Migration & Shared Contracts
- [x] Create `V1.31__Security_Audit_Logs_And_Function_Search_Path.sql`.
- [x] Add `DomainEvents.SecurityAuditEvent` and `ApiRoutes.SECURITY`.

## Nhóm 2 — Security Audit Logs & Active Sessions (Backend)
- [x] Implement `SecurityAuditLog`, repository, DTO, service (`REQUIRES_NEW`), listener, controller (`GET /security/audit-logs`, `DELETE /security/users/{userId}/sessions`).
- [x] Extend `RefreshTokenStore`, `RedisRefreshTokenStore`, `RefreshTokenService` with session metadata and listing/revocation.
- [x] Add `ActiveSessionsController` (`GET /auth/sessions`, `DELETE /auth/sessions/{familyId}`, `POST /auth/sessions/revoke-others`).
- [x] Publish `SecurityAuditEvent` from `AuthController`, `Admin2faController`, `UserService`, `SystemSettingsService`.

## Nhóm 3 — SEC-13, SEC-14 & SEC-09 Hardening
- [x] Update `SecurityRoutes` (`SELF_DELETE`, `SELF_GET`, `SELF_POST`, `ADMIN_GET`, `ADMIN_DELETE`) & `SecurityConfig` (direct JSON `401`).
- [x] Minimize `PublicSettingsResponse` & enforce `https://` for `logoUrl`.
- [x] Mask `wifiPassword` for `CHEF` in `SystemSettingsController`.
- [x] Block `\` in `resolveReturnPath` (`PayosGateway`, `SubscriptionPayosGateway`).
- [x] Add `fail-closed` blacklist verification for sensitive paths & rate-limited outage alerts (`TokenBlacklistService`, `JwtAuthFilter`).
- [x] Allowlist `https://*.payos.vn` in `SubscriptionQrModal.jsx` and remove inline `onclick` in `invoiceGenerator.js`.

## Nhóm 4 — Frontend UI & Verification
- [x] Update `authService.js`, add `ProfileSessionsSection.jsx` & `ProfileSecurityAuditSection.jsx` to `ProfileManagement.jsx`.
- [x] Add backend & frontend unit tests; run `mvn verify` (Spotless + ArchUnit + Testcontainers PG16/Redis7), `npm test` (`242/242`), `npm run lint`, `npm run build` (`92 entries / 1498.42 KiB`).
- [x] Update spec status, commit & push `origin/feat/group4-audit-logs-sessions-polish`, and emit Change Proposal.
