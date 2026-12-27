# Spec 017 — Group 3 Security Hardening & Third-Party Reduction

- **Type:** `Security Hardening / Architecture Refactor (Nhánh A — Full SDD)`
- **Status:** `Archived` *(Merged to `master` · approved by Lê Quốc Huy `2026-12-27`)*
- **Source of Truth:** [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md) · [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`BR-01`, `BR-02`, `BR-03`, `BR-13`) · [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002`, `US-003`, `US-013`, `US-024`) · [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-07`, `SCR-11`, `SCR-25`) · `SECURITY_AUDIT.md` (`SEC-04`, `SEC-09`, `SEC-12`, `SEC-14`, `SEC-15`)

## Scope (Group 3)
1. **Admin TOTP 2FA (RFC 6238) + Recovery Codes (`SEC-04`):** Eliminate email SPOF by supporting local Authenticator apps (Google Authenticator / 1Password / Authy) with AES-256-GCM encrypted secrets, Redis replay protection, and 10 single-use SHA-256 hashed recovery codes. Existing Email OTP remains active until an Admin enrolls TOTP (zero lockout rollout).
2. **Single Production Email Channel:** Disable Gmail SMTP fallback in `prod` (`app.email.smtp-fallback-enabled: false`); keep SMTP fallback for `dev`. Remove `MAIL_HOST`/`MAIL_PORT`/`MAIL_PASSWORD` from `render.yaml`.
3. **Local Table QR Rendering (no Cloudinary upload):** Generate signed QR PNGs in-memory via ZXing (`GET /api/v1/public/tables/code/{tableCode}/qr.png`), storing unique `local_qr_{tableCode}` IDs to satisfy `uk_tables_qr_code_public_id_active`. Legacy Cloudinary QR IDs are still cleaned up on delete/regenerate.
4. **Replace `jjwt@0.11.5` with `spring-security-oauth2-jose` (`SEC-15`):** Migrate `JwtService` to Spring Security's managed `NimbusJwtEncoder` / `NimbusJwtDecoder` preserving exact HS256 wire claims (`typ`, `sub`, `iat`, `exp`, `jti`, `uid`, `role`) and removing `CVE-2026-142242`.
5. **Email + IP Lockout (`SEC-09`):** Track primary lockout by `(email + clientIp)` (5 attempts / 15m) to stop remote single-IP lockout DoS while adding a higher global email ceiling (25 attempts / 15m) against distributed stuffing.
6. **Supply Chain & Encrypted Backup (`SEC-12`, `SEC-14`):** Pin GitHub Actions by commit SHA + job-level `permissions`; pin Docker base images by `@sha256` digest; ignore `.github/modernize/.runtime/`; enforce `umask 077` and optional/required AES-256-CBC PBKDF2 encryption in `backup-postgres.sh` / `restore-postgres.sh`.

## Out of Scope / Clarifications Resolved
- No live DB replica exists in this workspace (live DB inspection remains tracked separately in `SECURITY_AUDIT.md`).
- Cloudinary remains for menu/logo/avatar image uploads (only table QR generation is detached from Cloudinary).
- `git filter-repo` history rewrite is NOT executed here.
