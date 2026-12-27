# Tasks 017 — Group 3 Security Hardening

## Nhóm 1 — Database & Migration
- [x] Create `V1.30__Admin_Totp_2fa.sql` (`users` TOTP columns + `user_recovery_codes` table) and verify via `HibernateEntityMetadataTest` & `PostgresFlywayAndDomainIT`.

## Nhóm 2 — Backend
- [x] Replace `jjwt@0.11.5` with `spring-security-oauth2-jose` in `pom.xml` and `JwtService.java` (+ `JwtServiceTest`).
- [x] Detach table QR generation from Cloudinary (`TableQrService`, `PublicTableQrController`) (+ unit tests).
- [x] Implement RFC 6238 `TotpService`, `TotpCryptoService`, `UserRecoveryCode`, `Admin2faController`, integrate with `Admin2faService` / `AuthService` / `AuthController` (+ unit tests).
- [x] Disable SMTP fallback in `prod` (`SmtpEmailService`, `application-prod.yml`, `render.yaml`) (+ unit test).
- [x] Upgrade `AccountLockoutService` to `(email + clientIp)` with higher global burst ceiling (+ unit tests).
- [x] Run `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify` (`456` Surefire + `9` Failsafe = `465/465`, Spotless `655` Java + `1` POM).

## Nhóm 3 — Frontend
- [x] Update `authService.js`, `LoginPage.jsx`, `LoginTwoFactorForm.jsx` for `TOTP` & recovery codes.
- [x] Add `ProfileTotpSection.jsx` in `ProfileManagement.jsx` using `qrcode.react`.
- [x] Update CSP `img-src` in `frontend/vercel.json` & `frontend/nginx.conf`.
- [x] Add `frontend/tests/unit/group3TotpHardening.test.js` and run `npm test` (`237/237`), `npm run lint`, `npm run build` (`92 entries / 1496.23 KiB`).

## Nhóm 4 — Supply Chain, Verification & Review
- [x] Pin GitHub Actions commit SHAs & job-level permissions in `ci.yml` & `ios-build.yml`.
- [x] Pin Docker base image `@sha256` digests in `Dockerfile` & `frontend/Dockerfile` (+ explicit `USER 101`).
- [x] Confirm `.github/modernize/` already covers `.github/modernize/.runtime/` in `.gitignore` and add `*.dump.enc`.
- [x] Add `umask 077` & AES-256-CBC PBKDF2 encryption/decryption to `backup-postgres.sh` / `restore-postgres.sh` (`bash -n` + round-trip verified).
- [x] Re-run `trivy fs --scanners vuln,misconfig` confirming `backend/pom.xml = 0`, `frontend/package-lock.json = 0`, and all 3 Dockerfiles = `0` misconfigs.
- [x] Mark spec `Implemented (Pending Review)` and emit Change Proposal for `docs/knowledge/`.
