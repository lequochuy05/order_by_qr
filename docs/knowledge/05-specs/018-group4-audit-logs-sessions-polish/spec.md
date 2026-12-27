# Spec 018 — Group 4 Security Audit Logs, Active Sessions & Hardening Polish

- **Type:** `Security Hardening / Auditability & Session Management (Nhánh A — Full SDD)`
- **Status:** `Archived` *(Docs approved by Lê Quốc Huy `2026-12-27` — pending merge to `master`)*
- **Source of Truth:** [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-02`, `BR-03`, `BR-04`, `BR-19`) · [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002`, `US-003`, `US-024`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-25`, `SCR-26`) · `SECURITY_AUDIT.md` (`SEC-09`, `SEC-10`, `SEC-13`, `SEC-14`)

## Scope (Part A)
1. **Security Audit Logs (`SEC-10`):**
   - Migration `V1.31__Security_Audit_Logs_And_Function_Search_Path.sql`: append-only table `security_audit_logs` + indexes.
   - Decoupled `DomainEvents.SecurityAuditEvent` published from `auth`, `user`, and `settings` into `com.qros.modules.auth` listener (`REQUIRES_NEW`, sanitized details, zero secrets/tokens/OTPs logged).
   - Admin endpoint `GET /api/v1/security/audit-logs` (`PageResponse<SecurityAuditLogResponse>`, filter by `eventType`, `severity`, `actorEmail`).
2. **Active Sessions Management (`SEC-10`):**
   - Store lightweight Redis metadata (`<sessionKey>:meta`: `familyId`, `ip`, `userAgent`, `createdAt`, `lastRefreshedAt`) alongside each refresh family.
   - Self-service endpoints: `GET /api/v1/auth/sessions`, `DELETE /api/v1/auth/sessions/{familyId}`, `POST /api/v1/auth/sessions/revoke-others`.
   - Admin endpoint: `DELETE /api/v1/security/users/{userId}/sessions`.
   - Frontend UI integrated into `/admin/profile`: `ProfileSessionsSection.jsx` (all roles) & `ProfileSecurityAuditSection.jsx` (`ADMIN` only).
3. **Remaining `SEC-13` (LOW):**
   - Minimize `PublicSettingsResponse` (drop 7 internal ops flags, keep `@JsonIgnoreProperties(ignoreUnknown = true)`).
   - Require `https://` for `logoUrl` in `SystemSettingsUpdateRequest`.
   - Block backslash `\` in `resolveReturnPath` (`PayosGateway`, `SubscriptionPayosGateway`).
   - Enforce `https://` + `*.payos.vn` allowlist on `checkoutUrl` in `SubscriptionQrModal.jsx`.
   - Remove inline `onclick="window.print()"` in `invoiceGenerator.js`.
   - Write direct JSON `401` response in `SecurityConfig` instead of `sendError(401)`.
4. **Remaining `SEC-14` & `SEC-09`:**
   - Set `search_path = public, pg_temp` on all 4 PL/pgSQL functions (`V1.31`).
   - Restrict `wifiPassword` in `GET /api/v1/settings` to `STAFF+` (null for `CHEF`).
   - Add rate-limited Redis outage `ERROR` alerting and `fail-closed` blacklist verification for sensitive mutations/admin paths in `TokenBlacklistService` / `JwtAuthFilter`.

## Out of Scope
- `git filter-repo` history rewrite (`SEC-01`/`SEC-02`) and Multi-Tenant isolation (`SEC-11`).
- Live Production PostgreSQL inspection/restore drill (requires operator DB access).
