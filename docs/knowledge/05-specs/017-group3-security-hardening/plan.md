# Plan 017 — Group 3 Security Hardening

## Database
- `backend/src/main/resources/db/migration/V1.30__Admin_Totp_2fa.sql`:
  - `ALTER TABLE users`: add `totp_secret_encrypted VARCHAR(255)`, `totp_enabled BOOLEAN NOT NULL DEFAULT FALSE`, `totp_enrolled_at TIMESTAMP WITHOUT TIME ZONE`.
  - `CREATE TABLE user_recovery_codes` (`id`, `user_id` FK `users(id) ON DELETE CASCADE`, `code_hash VARCHAR(64)`, `used BOOLEAN`, `created_at`, `updated_at`, `is_deleted`, `version`) + active lookup index.

## Backend
- `backend/pom.xml`: replace `jjwt-{api,impl,jackson}` with `org.springframework.security:spring-security-oauth2-jose` (managed by Spring Boot `4.1.4`).
- `JwtService.java`: migrate to `NimbusJwtEncoder` / `NimbusJwtDecoder` (HS256, identical claim format).
- `TableQrService.java`, `PublicTableQrController.java`, `DiningTableService.java` (zero Cloudinary calls on QR create/regen).
- `AppProperties.java` (`Email.smtpFallbackEnabled`, `Security.totpEncryptionKey`), `application.yml`, `application-prod.yml`, `application-dev.yml`, `SmtpEmailService.java`, `render.yaml`, `.env.example`.
- `User.java`, `UserRecoveryCode.java`, `UserRecoveryCodeRepository.java` (in `modules/user` or `modules/auth` — keeping `UserRecoveryCode` in `modules/auth` avoids any cycle since `auth` already references `user`).
- `TotpService.java`, `TotpCryptoService.java`, `Admin2faService.java`, `Admin2faController.java` (`/api/v1/auth/2fa/*`, `@PreAuthorize("hasRole('ADMIN')")`), `SecurityRoutes.java`, `LoginResponse.java`, `Verify2faRequest.java`, `AuthService.java`, `AuthController.java`.
- `AccountLockoutService.java`: `(email + clientIp)` primary lockout + higher per-email global cap.

## Frontend
- `frontend/src/entities/session/api/authService.js`: add `get2faStatus`, `setupTotp`, `confirmTotp`, `disableTotp`.
- `frontend/src/features/auth/ui/LoginTwoFactorForm.jsx` & `frontend/src/pages/auth/LoginPage.jsx`: support `twoFactorMethod: 'TOTP'` (hide resend email button, allow 6-digit TOTP or `XXXX-XXXX` recovery code).
- `frontend/src/features/profile-management/ui/ProfileTotpSection.jsx` & `ProfileManagement.jsx`: Admin-only TOTP setup QR (`qrcode.react`), confirm, 10 recovery codes modal/panel, disable.
- `frontend/vercel.json`, `frontend/nginx.conf`: add `https://api.wqros.app` (and `http://localhost:8080` in nginx) to `img-src` for locally rendered `/api/v1/public/tables/code/{tableCode}/qr.png`.

## Supply Chain & Ops
- `.github/workflows/ci.yml`, `.github/workflows/ios-build.yml`: commit SHA pinning + job-level `permissions`.
- `Dockerfile`, `frontend/Dockerfile`: `@sha256` base image pinning.
- `.gitignore`: ignore `.github/modernize/.runtime/`.
- `scripts/backup-postgres.sh`, `scripts/restore-postgres.sh`: `umask 077` + AES-256-CBC PBKDF2 encryption/decryption.

## Constitution Alignment
- Zero module cycles (`auth → user`, `publicapi → table` only via service boundary).
- Backend error messages strictly English (`BackendMessageLanguageTest`).
- Never modify applied Flyway migrations (`V1`–`V1.29`); add `V1.30`.
