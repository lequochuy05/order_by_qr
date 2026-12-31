# Execution Tasks `020`: Khắc phục BUG-004 & BUG-005 — `jti` cho Access Token, Atomic `token_version` đọc trực tiếp từ DB & Ngắt WebSocket chọn lọc

- **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md)
- **Git Branch:** `fix/auth-token-jti-and-revocation` *(tách từ `docs/qa-audit-and-agent-rules` @ `b5ebd72`)*
- **DoD bắt buộc (khớp CI):**
  - Backend: `mvn -f backend/pom.xml --batch-mode verify` *(môi trường hiện hành đã dùng OpenJDK 25 mặc định)*
  - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`

---

## Nhóm 1 — Database & Migration (kèm test)
- [x] Tạo migration `backend/src/main/resources/db/migration/V1.33__Add_User_Token_Version.sql` (`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version BIGINT NOT NULL DEFAULT 0;`), không sửa migration cũ (`V1..V1.32`).
- [x] Thêm trường `tokenVersion` với `@Column(name = "token_version", nullable = false, insertable = false, updatable = false)` vào `User.java` (chặn `save(User)` ghi đè cột này).
- [x] Thêm `findTokenVersionById` và native SQL nguyên tử `UPDATE users SET token_version = token_version + 1 WHERE id = :id AND is_deleted = false RETURNING token_version` (không `@Modifying`) tại `UserRepository`, expose qua `UserLookupService`.
- [x] Xác minh schema & Hibernate metadata (`HibernateEntityMetadataTest`, `PostgresFlywayAndDomainIT`).

## Nhóm 2 — Backend Implementation (TDD 2 bước Red → Green & test ngay trong nhóm)

### 2.0 Bước TDD — Thêm `Clock` (không đổi hành vi) & chạy test hồi quy FAIL ở assertion
- [x] Báo cáo `git status` trước khi sửa code (`fix/auth-token-jti-and-revocation`, sạch).
- [x] Thêm constructor `JwtService(JwtProperties, Clock)` cấu hình `JwtTimestampValidator` dùng cùng `Clock` (giữ hành vi mặc định `Clock.systemUTC()`, chưa thêm auto-`jti` hay `extractTokenVersion`).
- [x] Viết `AuthTokenRevocationRegressionTest` với `Clock.fixed(...)` tái hiện:
  1. `BUG-004`: 2 Access Token phát hành cùng giây thiếu `jti` / trùng chuỗi.
  2. `BUG-005`: Đổi mật khẩu trong cùng giây đăng nhập vẫn vượt qua `UserAccountValidator.isFreshForPasswordVersion`.
  3. Admin thu hồi toàn bộ phiên (`DELETE /api/v1/security/users/{userId}/sessions`) chưa phát `UserAuthChangeEvent`.
- [x] Chạy `AuthTokenRevocationRegressionTest` xác nhận biên dịch thành công (`0` error) và **FAIL ở assertion** (`Tests run: 3, Failures: 3, Errors: 0`).

### 2.1 `BUG-004` (`jti` duy nhất)
- [x] Cập nhật `JwtService` (auto `jti`, `extractTokenVersion`, `extractUserId`), `AuthService`, `RefreshTokenService`.
- [x] Xác minh test `BUG-004` chuyển từ **FAIL → PASS** (`JwtServiceTest`, `AuthServiceTest`, `RefreshTokenServiceTest`, `RedisAuthAndConcurrencyIT`).

### 2.2 `BUG-005` (Atomic `token_version` + claim `"tv"` + đọc DB trực tiếp + không constructor mặc định `0L`)
- [x] Cập nhật `DomainEvents.UserAuthChangeEvent` (thêm cờ `disconnectWebSockets`), `UserTokenVersionLookup` + `UserTokenVersionLookupImpl`, `PasswordVersionedUserDetails` (`getUserId()`), `CachedUserPrincipal` (giữ 7 trường cũ, không lưu `tokenVersion`), `UserAccountValidator` (bắt buộc truyền `currentTokenVersion` từ DB), `JwtAuthFilter`, `AuthenticatedUser` (4-arg canonical, **không** constructor `0L`), `CurrentUserService`, `PasswordResetService`, `UserService`, `RefreshTokenService`.
- [x] Cập nhật các call site test cũ (`AuthControllerTest`, `ActiveSessionsServiceTest`, `RedisAuthAndConcurrencyIT`, `JwtAuthFilterTest`, `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest`, `WebSocketConfigTest`).
- [x] Viết & chạy PASS đầy đủ các test:
  - `BUG-005` chuyển từ **FAIL → PASS** (cùng giây đổi/đặt lại mật khẩu từ chối ngay token cũ; đăng nhập lại bằng mật khẩu mới ngay trong cùng giây vẫn hợp lệ `200`).
  - **Login + 2FA (`complete2faLogin` / `verify2fa`) + Refresh với `token_version > 0`** (`3L`): cả Access Token lẫn Refresh Token đều mang `tv = 3` (`AuthServiceTest`, `AuthControllerTest`, `RefreshTokenServiceTest`).
  - **Test đồng thời trên PostgreSQL 16 thật (`PostgresFlywayAndDomainIT`):**
    1. Hai luồng đồng thời tăng `token_version` → DB tăng đủ `+2` (`0` lost update).
    2. Luồng khác tải `User` cũ (`tv = 0`) và gọi `saveAndFlush(staleUser)` sau khi đã tăng lên `tv = 1` → DB vẫn giữ `1`.
    3. Cache `USER_AUTH` cũ không cản trở thu hồi vì xác thực đọc `token_version` trực tiếp từ DB (`UserTokenVersionLookup` + `JwtAuthFilterTest`).
  - **Test tương thích token legacy thiếu `"tv"`** (`UserAccountValidatorTest`).

### 2.3 Thu hồi toàn bộ phiên bởi Admin, ngắt WebSocket chọn lọc & bất biến self-revoke
- [x] Tạo `AdminSessionRevocationService` (`@Transactional`: `incrementTokenVersionAndGet`, `revokeUserTokens`, phát `UserAuthChangeEvent(..., true)` + `SecurityAuditEvent`), nối vào `SecurityAuditController`.
- [x] Tạo `WebSocketSessionRegistry` (**chỉ đóng** khi `event.disconnectWebSockets() == true`) và tích hợp `WebSocketHandlerDecoratorFactory` + tái kiểm tra DB `token_version` tại `CONNECT` và `SUBSCRIBE` vào `WebSocketConfig`.
- [x] Xác minh test hồi quy Admin revoke-all & đóng chủ động `WebSocketSession` chuyển từ **FAIL → PASS** (`AdminSessionRevocationServiceTest`, `WebSocketSessionRegistryTest`, `WebSocketConfigTest`, `PostgresFlywayAndDomainIT`).
- [x] Viết test **cập nhật hồ sơ / cập nhật user không vô hiệu hóa KHÔNG ngắt kết nối WebSocket** (`WebSocketSessionRegistryTest`, `CurrentUserServiceTest`, `UserServiceTest`).
- [x] Viết test hồi quy âm tính đảm bảo `DELETE /api/v1/auth/sessions/{familyId}` và `POST /api/v1/auth/sessions/revoke-others` **không** gọi `incrementTokenVersionAndGet` (`ActiveSessionsServiceTest`).

### 2.4 DoD Backend
- [x] Cập nhật `TableQrSecurityServiceTest#devProfileDoesNotProvideHardCodedQrSecretFallback` theo xác nhận của chủ dự án (kiểm tra `application.yml` giữ `qr-secret: ${QR_SIGNING_SECRET:}` và `application-dev.yml` không override/lặp lại `qr-secret:`).
- [x] Chạy `mvn -f backend/pom.xml spotless:apply` và pass `mvn -f backend/pom.xml --batch-mode -o verify` **không loại trừ test nào** (`493/493` Surefire + `11/11` Failsafe PG16 & Redis 7 = **`504/504`**, `0` failures, `0` errors, `0` skipped, Spotless sạch, ArchUnit `11/11`, `BackendMessageLanguageTest`).

## Nhóm 3 — Frontend UI (`/admin/staffs`) & Verification (DoD)
- [x] Thêm namespace i18n `staffs` đồng bộ ở `vi.js` và `en.js`.
- [x] Tạo helper phân quyền `frontend/src/features/user-management/lib/staffPermissions.js` (`canManageStaff`, `canRevokeStaffSessions`).
- [x] Nối `authService.revokeUserSessions(staff.id)` qua barrel `@entities/session` tại `UserManagement.jsx` (kèm confirm modal & toast) và hiển thị nút **"Thu hồi phiên"** / mục **"Thu hồi toàn bộ phiên"** trong menu `⋮` tại `UserCard.jsx` (chỉ `ADMIN`, ẩn với `MANAGER` và chính mình).
- [x] Thêm unit test `frontend/tests/unit/staffSessionRevocation.test.js` và đăng ký tại `frontend/tests/run-tests.js`.
- [x] Xác minh pass 100% `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` (`252/252` test, ESLint exit `0`, build `5.69s`).

## Nhóm 4 — Verification, QA Handoff (gói `017` + `018`), Manual Test Stop Gate & Knowledge Alignment
- [x] **Chạy lại toàn bộ gói QA `017-group3-security-hardening` (`6/6` TC: `TC-017-001..006`)** trên local cô lập (`6/6 PASS`).
- [x] **Chạy lại toàn bộ gói QA `018-group4-audit-logs-sessions-polish` (`4/4` TC: `TC-018-001..004`)** + kiểm chứng live Admin revoke-all, ngắt WebSocket đang mở (`1008`), cập nhật hồ sơ không ngắt WebSocket & Admin 2FA `tv = 1` (`PASS`).
- [x] Chỉ stage đúng các file thuộc Spec `020` (tuyệt đối không `git add -A`).
- [x] **Điểm dừng test tay của chủ dự án (bắt buộc):** Chủ dự án đã xác nhận push lên GitHub ngày `2026-12-31`.
- [x] *(Sau khi chủ dự án duyệt)* Commit & push nhánh `fix/auth-token-jti-and-revocation` (chưa merge/push vào `master`).
- [ ] *(Chỉ làm sau khi chủ dự án duyệt)* Bàn giao QA (`017` & `018`, đóng `BUG-004`/`BUG-005` sang `Verified`, đạt **Gate 4**) và lập **Change Proposal** cập nhật `SYSTEM_DESIGN.md`, `KNOWLEDGE_HUB.md`, ghi chú đánh số lại `SEC-11` (`V1.33 → V1.34`), sau đó chuyển `spec.md` sang `Archived`.
