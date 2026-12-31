# Technical Plan `020`: Khắc phục BUG-004 & BUG-005 — `jti` cho Access Token, Atomic `token_version` đọc trực tiếp từ DB & Ngắt WebSocket chọn lọc

- **Spec tham chiếu:** [spec.md](./spec.md)
- **Constitution tham chiếu:** [CONSTITUTION.md](../CONSTITUTION.md)
- **Git Branch:** `fix/auth-token-jti-and-revocation` *(tách từ `docs/qa-audit-and-agent-rules` @ `b5ebd72`)*

---

## 1. Ảnh hưởng Kiến trúc & Hợp đồng giao tiếp

- **Database / Flyway:**
  - Thêm mới `backend/src/main/resources/db/migration/V1.33__Add_User_Token_Version.sql`:
    ```sql
    ALTER TABLE users
        ADD COLUMN IF NOT EXISTS token_version BIGINT NOT NULL DEFAULT 0;
    ```
  - Không sửa migration cũ (`V1`..`V1.32`).
  - `User.tokenVersion` map `@Column(name = "token_version", nullable = false, insertable = false, updatable = false)` — chặn tuyệt đối mọi thao tác `save(User)` khác ghi đè `token_version` về giá trị cũ.
  - Tăng nguyên tử trong cùng `@Transactional` qua native SQL (không gắn `@Modifying` vì PG `RETURNING` trả kết quả):
    ```sql
    UPDATE users SET token_version = token_version + 1 WHERE id = :id AND is_deleted = false RETURNING token_version
    ```
  - *Ghi chú:* Kế hoạch `SEC-11` (`docs/audit/SEC-11-tenant-isolation.md`) dự kiến dùng `V1.33` → phải đánh số lại từ `V1.34`.
- **JWT Claims & Fixed-Clock Support (TDD 2 bước):**
  - **Bước TDD chuẩn bị (không đổi hành vi):** Thêm constructor `JwtService(JwtProperties properties, Clock clock)` cấu hình `JwtTimestampValidator` dùng cùng `clock` (constructor `@Autowired public JwtService(JwtProperties properties)` dùng `Clock.systemUTC()`). Viết test hồi quy xác nhận **FAIL ở assertion** (không phải lỗi biên dịch).
  - **Claims sau khi sửa:**
    - Access Token (`typ="access"`): `sub`, `iat`, `exp`, `uid`, `role`, **`jti` (UUID duy nhất)**, **`tv` (long `user.tokenVersion`)**.
    - Refresh Token (`typ="refresh"`): `sub`, `iat`, `exp`, `uid`, `role`, `jti`, `fid`, **`tv` (long `user.tokenVersion`)**.
- **Đọc trực tiếp `token_version` từ DB (KHÔNG dùng `UserTokenVersionFloorService`, KHÔNG lấy từ cache `USER_AUTH`):**
  - `UserTokenVersionLookup` (`com.qros.shared.security`) được cài đặt bởi `UserTokenVersionLookupImpl` (`com.qros.modules.user.service`) gọi trực tiếp `UserRepository#findTokenVersionById(userId)`.
  - `CachedUserPrincipal` giữ nguyên 7 trường cũ (không thêm `tokenVersion`), chỉ override `@JsonIgnore getUserId()`.
  - 4 điểm xác thực đều đọc `token_version` trực tiếp từ DB: **HTTP (`JwtAuthFilter`), WebSocket `CONNECT`, WebSocket `SUBSCRIBE`, và `RefreshTokenService`**.
- **WebSocket/STOMP Ngắt kết nối chọn lọc (`disconnectWebSockets`):**
  - `DomainEvents.UserAuthChangeEvent(String email, String previousEmail, boolean disconnectWebSockets)` *(constructor 2 tham số tiện ích mặc định `disconnectWebSockets = false`)*.
  - `WebSocketSessionRegistry` (`com.qros.core.config`) gắn qua `WebSocketConfig#configureWebSocketTransport` (`WebSocketHandlerDecoratorFactory`), ánh xạ `sessionId ↔ WebSocketSession` và `normalizedEmail → Set<sessionId>` khi `CONNECT` thành công, dọn ở `afterConnectionClosed`.
  - Khi nhận `UserAuthChangeEvent` (`AFTER_COMMIT`), **chỉ đóng** session (`CloseStatus.POLICY_VIOLATION`) khi `event.disconnectWebSockets() == true` (đổi/đặt lại mật khẩu, Admin revoke-all, khóa/vô hiệu hóa, xóa tài khoản). Cập nhật hồ sơ (`CurrentUserService.updateCurrentProfile`), sửa user không vô hiệu hóa (`UserService.update` với `statusDeactivated == false`), tạo user (`UserService.create`) **KHÔNG** ngắt kết nối WebSocket.
  - Trên `SUBSCRIBE`, tái kiểm tra blacklist, `UserDetails`, và `token_version` trực tiếp từ DB.
  - *Giới hạn kiến trúc:* In-memory phù hợp triển khai đơn instance (`SimpleBroker`); nếu scale đa replica cần Redis Pub/Sub kèm external STOMP broker.
- **REST API / Security / Rate Limit:** Không thay đổi path/method/RBAC/rate-limit.
- **Ranh giới Modular Monolith (ArchUnit):**
  - `com.qros.shared.security`: `JwtService`, `PasswordVersionedUserDetails`, `CachedUserPrincipal`, `UserAccountValidator`, `UserTokenVersionLookup`, `JwtAuthFilter`. Không phụ thuộc `core`/`infrastructure`/`modules`.
  - `com.qros.shared.event`: `DomainEvents.UserAuthChangeEvent`.
  - `com.qros.modules.user`: `User`, `UserRepository`, `UserLookupService`, `UserTokenVersionLookupImpl`, `CurrentUserService`, `UserService`. Không phụ thuộc `auth`.
  - `com.qros.modules.auth`: `AuthenticatedUser` (4-arg, không constructor `0L`), `AuthService`, `RefreshTokenService`, `PasswordResetService`, `AdminSessionRevocationService`, `SecurityAuditController`.
  - `com.qros.core.config`: `WebSocketSessionRegistry`, `WebSocketConfig` (0 bean cycle).

## 2. Danh sách File dự kiến thêm / sửa

### Database Migration
- `[NEW]` `backend/src/main/resources/db/migration/V1.33__Add_User_Token_Version.sql`

### Backend Main (`backend/src/main/java/`)
- `[MOD]` `backend/src/main/java/com/qros/shared/event/DomainEvents.java`
- `[NEW]` `backend/src/main/java/com/qros/shared/security/UserTokenVersionLookup.java`
- `[MOD]` `backend/src/main/java/com/qros/shared/security/PasswordVersionedUserDetails.java`
- `[MOD]` `backend/src/main/java/com/qros/shared/security/CachedUserPrincipal.java` *(giữ 7 trường, không lưu `tokenVersion`, thêm `@JsonIgnore getUserId()`)*
- `[MOD]` `backend/src/main/java/com/qros/shared/security/JwtService.java` *(bước TDD thêm `Clock` + `JwtTimestampValidator`; sau đó thêm auto `jti`, `extractTokenVersion`, `extractUserId`)*
- `[MOD]` `backend/src/main/java/com/qros/shared/security/UserAccountValidator.java` *(4-arg bắt buộc truyền live DB `currentTokenVersion`, không còn 3-arg mặc định `0L`)*
- `[MOD]` `backend/src/main/java/com/qros/shared/security/JwtAuthFilter.java` *(inject `UserTokenVersionLookup`, đọc DB trực tiếp mỗi request)*
- `[MOD]` `backend/src/main/java/com/qros/modules/user/model/User.java` *(`insertable = false, updatable = false` cho `tokenVersion`, override `getUserId()`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/user/repository/UserRepository.java` *(`findTokenVersionById`, `incrementTokenVersionAndGet` không `@Modifying`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/user/service/UserLookupService.java` *(`findTokenVersionById`, `incrementTokenVersionAndGet`, `saveAndFlush`)*
- `[NEW]` `backend/src/main/java/com/qros/modules/user/service/UserTokenVersionLookupImpl.java`
- `[MOD]` `backend/src/main/java/com/qros/modules/user/service/CurrentUserService.java` *(`changeCurrentPassword`: `saveAndFlush` + `incrementTokenVersionAndGet` + `UserAuthChangeEvent(..., true)`; `updateCurrentProfile` giữ nguyên không ngắt WS)*
- `[MOD]` `backend/src/main/java/com/qros/modules/user/service/UserService.java` *(`create` → `false`; `update` → `statusDeactivated`; `delete` → `true`; `resetPassword` → `saveAndFlush` + `incrementTokenVersionAndGet` + `true`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/auth/dto/internal/AuthenticatedUser.java` *(4-arg canonical record, không có constructor 3-arg `0L`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/auth/service/AuthService.java` *(`createAccessToken` gắn `jti` + `tv`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/auth/service/RefreshTokenService.java` *(đọc `findTokenVersionById` trực tiếp từ DB, kiểm tra `UserAccountValidator`, phát hành `jti` + `tv`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/auth/service/PasswordResetService.java` *(`saveAndFlush` + `incrementTokenVersionAndGet` + `UserAuthChangeEvent(..., true)`)*
- `[NEW]` `backend/src/main/java/com/qros/modules/auth/service/AdminSessionRevocationService.java` *(`@Transactional`: `incrementTokenVersionAndGet` + `revokeUserTokens` + `UserAuthChangeEvent(..., true)` + `SecurityAuditEvent`)*
- `[MOD]` `backend/src/main/java/com/qros/modules/auth/controller/SecurityAuditController.java` *(ủy quyền sang `AdminSessionRevocationService`)*
- `[NEW]` `backend/src/main/java/com/qros/core/config/WebSocketSessionRegistry.java` *(chỉ đóng WS khi `event.disconnectWebSockets() == true`)*
- `[MOD]` `backend/src/main/java/com/qros/core/config/WebSocketConfig.java` *(inject `UserTokenVersionLookup` + `WebSocketSessionRegistry`, `WebSocketHandlerDecoratorFactory`, tái kiểm tra DB `token_version` ở `SUBSCRIBE`)*

### Backend Tests (`backend/src/test/java/`)
- `[NEW]` `backend/src/test/java/com/qros/modules/auth/service/AuthTokenRevocationRegressionTest.java` *(test TDD chạy FAIL ở assertion trước khi sửa, sau đó chuyển PASS)*
- `[MOD]` `backend/src/test/java/com/qros/shared/security/JwtServiceTest.java`
- `[NEW]` `backend/src/test/java/com/qros/shared/security/UserAccountValidatorTest.java`
- `[MOD]` `backend/src/test/java/com/qros/shared/security/JwtAuthFilterTest.java`
- `[MOD]` `backend/src/test/java/com/qros/core/config/security/CoreApiSecurityIntegrationTest.java`
- `[MOD]` `backend/src/test/java/com/qros/core/config/security/RbacHardeningSecurityTest.java`
- `[MOD]` `backend/src/test/java/com/qros/core/config/WebSocketConfigTest.java`
- `[NEW]` `backend/src/test/java/com/qros/core/config/WebSocketSessionRegistryTest.java` *(gồm test cập nhật hồ sơ KHÔNG đóng WS)*
- `[MOD]` `backend/src/test/java/com/qros/modules/auth/service/AuthServiceTest.java` *(login + 2FA với `token_version > 0`)*
- `[MOD]` `backend/src/test/java/com/qros/modules/auth/controller/AuthControllerTest.java` *(4-arg `AuthenticatedUser` + 2FA `token_version > 0`)*
- `[MOD]` `backend/src/test/java/com/qros/modules/auth/service/RefreshTokenServiceTest.java` *(refresh với `token_version > 0` & same-second reject)*
- `[MOD]` `backend/src/test/java/com/qros/modules/auth/service/PasswordResetServiceTest.java`
- `[MOD]` `backend/src/test/java/com/qros/modules/auth/service/ActiveSessionsServiceTest.java` *(test âm tính self-revoke không tăng `token_version`)*
- `[NEW]` `backend/src/test/java/com/qros/modules/auth/service/AdminSessionRevocationServiceTest.java`
- `[MOD]` `backend/src/test/java/com/qros/modules/user/service/CurrentUserServiceTest.java` *(gồm test `updateCurrentProfile` không tăng version / không phát sự kiện ngắt WS)*
- `[MOD]` `backend/src/test/java/com/qros/modules/user/service/UserServiceTest.java` *(phân biệt `disconnectWebSockets` theo `statusDeactivated`)*
- `[MOD]` `backend/src/test/java/com/qros/integration/PostgresFlywayAndDomainIT.java` *(2 increment song song = `+2`, stale `User` save không ghi đè `token_version`, đọc trực tiếp DB bypass cache `USER_AUTH`, Admin revoke-all)*
- `[MOD]` `backend/src/test/java/com/qros/integration/RedisAuthAndConcurrencyIT.java` *(4-arg `AuthenticatedUser`, same-second `jti`)*
- `[MOD]` `backend/src/test/java/com/qros/modules/table/service/TableQrSecurityServiceTest.java` *(cập nhật assert kiểm tra `application.yml` giữ `qr-secret` và `application-dev.yml` không lặp lại theo xác nhận chủ dự án)*

### Frontend (`frontend/`)
- `[MOD]` `frontend/src/shared/lib/i18n/locales/vi.js` *(thêm namespace `staffs` cho thao tác thu hồi toàn bộ phiên)*
- `[MOD]` `frontend/src/shared/lib/i18n/locales/en.js` *(thêm namespace `staffs` song ngữ EN)*
- `[NEW]` `frontend/src/features/user-management/lib/staffPermissions.js` *(`canManageStaff`, `canRevokeStaffSessions` — chỉ `ADMIN` và khác chính mình)*
- `[MOD]` `frontend/src/features/user-management/ui/UserManagement.jsx` *(import `authService` từ barrel `@entities/session`, `handleRevokeSessions` kèm confirm modal & toast)*
- `[MOD]` `frontend/src/features/user-management/ui/UserCard.jsx` *(render nút pill "Thu hồi phiên" ở chân thẻ + mục "Thu hồi toàn bộ phiên" trong menu `⋮`, chỉ dùng `var(--qros-*)`)*
- `[NEW]` `frontend/tests/unit/staffSessionRevocation.test.js` *(test logic phân quyền, routing `/admin/staffs`, FSD barrel, confirm modal, token màu và đồng bộ i18n VI/EN)*
- `[MOD]` `frontend/tests/run-tests.js` *(đăng ký `staffSessionRevocation.test.js` vào test runner)*

## 3. Kiểm tra nhanh theo `CONSTITUTION.md`

- [x] Ranh giới Modular Monolith (`ArchUnit` 11 rules), `0` cross-repo, `0` bean cycle & Thông báo tiếng Anh (`BackendMessageLanguageTest`)
- [x] Format Java & `pom.xml` (`spotless:check`)
- [x] Flyway chỉ thêm mới `V1.33__Add_User_Token_Version.sql` (`SEC-11` đánh số lại từ `V1.34`)
- [x] Atomic SQL `UPDATE ... RETURNING` + `insertable = false, updatable = false` (chống lost update & stale `save(User)`)
- [x] Đọc `token_version` trực tiếp từ DB trên HTTP, `CONNECT`, `SUBSCRIBE`, `refresh` (không dùng cache `USER_AUTH`, không cần `UserTokenVersionFloorService`)
- [x] Ngắt WebSocket chọn lọc (`disconnectWebSockets = true` chỉ khi thu hồi token hoặc khóa/vô hiệu hóa/xóa; cập nhật hồ sơ không đóng WS) & ghi rõ giới hạn single-instance
- [x] Không constructor mặc định `0L` trên `AuthenticatedUser`; test login + 2FA + refresh với `token_version > 0`
- [x] TDD 2 bước (`Clock` trước không đổi hành vi → FAIL ở assertion → sửa → PASS) & tái chạy trọn bộ gói QA `017` + `018`
- [x] An toàn Rolling Deploy & DoD Frontend (`test`, `lint`, `build`)
