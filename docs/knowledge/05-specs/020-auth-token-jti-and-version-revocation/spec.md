# Spec 020: Khắc phục BUG-004 & BUG-005 — Định danh `jti` cho Access Token và Thu hồi tức thời theo `token_version`

- **Type:** `QA Bugfix / Security Hardening`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Implemented (Pending Review)` *(Draft → In Progress → Implemented (Pending Review) → Archived)*
- **Git Branch:** `fix/auth-token-jti-and-revocation` *(tách từ `docs/qa-audit-and-agent-rules` @ `b5ebd72`; PR sẽ merge về `docs/qa-audit-and-agent-rules` hoặc `master` sau khi verify local pass 100% BE + FE và có xác nhận của chủ dự án)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F6.4`, `F6.5`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-02`, `SCR-04`, `SCR-21`, `SCR-26`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-01`, `BR-03`, `BR-04`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-002` AC #5, `US-004` AC #2, AC #3)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)
  - QA: [test-report.md](../../06-qa/018-group4-audit-logs-sessions-polish/test-report.md) (`BUG-004` / `TC-018-001`, `BUG-005` / `TC-018-002`) · [test-report.md (`017`)](../../06-qa/017-group3-security-hardening/test-report.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)

- **Mục tiêu 1 (`BUG-004` / `TC-018-001`):** Mọi JWT Access Token phát hành (qua `login`, `complete2faLogin`, `refresh`, và cơ chế mặc định trong `JwtService`) bắt buộc có claim `jti` (`UUID` duy nhất). Đăng xuất trên Thiết bị 1 chỉ blacklist chuỗi Access Token của Thiết bị 1; Thiết bị 2 đăng nhập trong cùng giây vẫn giữ hiệu lực bình thường (`200`).
- **Mục tiêu 2 (`BUG-005` / `TC-018-002`):**
  - Thêm cột `users.token_version BIGINT NOT NULL DEFAULT 0` (Flyway `V1.33__Add_User_Token_Version.sql`) và claim JWT `"tv"`.
  - Ánh xạ `User.tokenVersion` là `insertable = false, updatable = false` (PostgreSQL tự gán `DEFAULT 0` khi `INSERT`), bảo đảm **mọi thao tác `save(User)` khác** (cập nhật hồ sơ, đổi avatar, cập nhật thông tin nhân sự, bật/tắt TOTP...) **tuyệt đối không thể ghi đè `token_version` về giá trị cũ**.
  - Mọi thao tác tăng phiên bản token trong 3 luồng đổi/đặt lại mật khẩu (`CurrentUserService.changeCurrentPassword`, `PasswordResetService.resetPassword`, `UserService.resetPassword`) **bắt buộc** dùng câu lệnh SQL nguyên tử trong cùng transaction DB: `UPDATE users SET token_version = token_version + 1 WHERE id = :id AND is_deleted = false RETURNING token_version`, chống mất lượt tăng khi hai request chạy đồng thời.
  - **Đọc `token_version` trực tiếp từ DB (không dùng cache `USER_AUTH`):** Mọi điểm xác thực — HTTP (`JwtAuthFilter`), WebSocket `CONNECT`, WebSocket `SUBSCRIBE`, và làm mới phiên (`RefreshTokenService`) — đều tra cứu `token_version` trực tiếp từ PostgreSQL qua `UserTokenVersionLookup` (không lấy từ `CachedUserPrincipal`), loại bỏ hoàn toàn race condition của cache `USER_AUTH` 60 giây trên `token_version`.
  - Tiếp tục cập nhật `password_changed_at`, thu hồi Refresh Token trên Redis và phát `UserAuthChangeEvent(email, previousEmail, disconnectWebSockets)` để `AFTER_COMMIT`: (1) xóa cache `CacheNames.USER_AUTH`, và (2) **chỉ đóng các kết nối WebSocket/STOMP đang mở** (`CloseStatus.POLICY_VIOLATION`) khi `disconnectWebSockets == true` (thu hồi token hoặc khóa/vô hiệu hóa/xóa tài khoản).
  - Bảo đảm thu hồi tức thời token cũ ngay trong cùng giây đồng thời vẫn cho phép đăng nhập lại ngay bằng mật khẩu mới trong cùng giây (`200`).
- **Mục tiêu 3 (Thu hồi toàn bộ phiên nhân sự bởi Admin):**
  - **Backend:** Mở rộng `DELETE /api/v1/security/users/{userId}/sessions` qua `AdminSessionRevocationService` (`@Transactional`) để tăng `token_version` bằng UPDATE SQL nguyên tử, thu hồi mọi Refresh Token trên Redis, phát `UserAuthChangeEvent(target.getEmail(), null, true)` (xóa cache `CacheNames.USER_AUTH` + đóng chủ động mọi kết nối WebSocket/STOMP đang mở của tài khoản mục tiêu) và ghi `SecurityAuditEvent`, cắt hiệu lực tức thời cả Access Token đang sống trên HTTP lẫn kết nối WebSocket/STOMP (kèm test hồi quy riêng).
  - **Frontend (`/admin/staffs`, `SCR-21` — `UserManagement.jsx` / `UserCard.jsx`):** Bổ sung thao tác **"Thu hồi toàn bộ phiên"** (nút pill **"Thu hồi phiên"** ngay cạnh nút **"Sửa"** ở chân thẻ và mục **"Thu hồi toàn bộ phiên"** trong menu `⋮`) gọi `authService.revokeUserSessions(staff.id)` kèm modal xác nhận; chỉ hiển thị cho `ADMIN` khi thao tác trên tài khoản **khác** (ẩn với `MANAGER` và ẩn trên chính thẻ Admin hiện tại — phiên cá nhân quản lý ở `/admin/profile`), dùng CSS token `var(--qros-*)` và i18n song ngữ `VI`/`EN`.
- **Quy tắc ngắt WebSocket chọn lọc (`disconnectWebSockets`):**
  - Đổi mật khẩu (`CurrentUserService.changeCurrentPassword`) → `true` (đóng WS).
  - Đặt lại mật khẩu qua email (`PasswordResetService.resetPassword`) → `true` (đóng WS).
  - Admin đặt lại mật khẩu (`UserService.resetPassword`) → `true` (đóng WS).
  - Admin thu hồi toàn bộ phiên (`AdminSessionRevocationService.revokeAllSessionsForUser`) → `true` (đóng WS).
  - Khóa / vô hiệu hóa tài khoản (`UserService.update` khi `statusDeactivated == true`) → `true` (đóng WS).
  - Xóa tài khoản (`UserService.delete`) → `true` (đóng WS).
  - Cập nhật hồ sơ cá nhân (`CurrentUserService.updateCurrentProfile`), cập nhật thông tin nhân sự không vô hiệu hóa (`UserService.update` khi `statusDeactivated == false`), tạo tài khoản (`UserService.create`) → **`false` / KHÔNG đóng WS**.
- **Bất biến không được tăng `token_version`:**
  - Đăng xuất thiết bị hiện tại (`POST /api/v1/auth/logout`).
  - Người dùng tự thu hồi một phiên lẻ (`DELETE /api/v1/auth/sessions/{familyId}`) hoặc thu hồi các thiết bị khác (`POST /api/v1/auth/sessions/revoke-others`) — bắt buộc không tăng `token_version` để phiên hiện tại tiếp tục dùng bình thường.
- **IDs liên quan:** `F6.4`, `F6.5` · `STG-01` · `SCR-02`, `SCR-04`, `SCR-21`, `SCR-26` · `BR-03`, `BR-04` · `US-002` (AC #5), `US-004` (AC #2, AC #3) · `TC-017-001..006`, `TC-018-001..004` · `BUG-004`, `BUG-005`
- **Ngoài phạm vi (Out of Scope):**
  - Thu hồi tức thời Access Token của đúng một phiên lẻ khi gọi `DELETE /api/v1/auth/sessions/{familyId}` hoặc `POST /api/v1/auth/sessions/revoke-others` *(đã kiểm tra hiện trạng: chỉ thu hồi Refresh Token trên Redis, Access Token phiên bị thu hồi vẫn dùng được tới hết TTL; chỉ báo cáo chủ dự án, không tự sửa trong Spec 020)*.
  - Ngắt WebSocket xuyên đa replica (xem giới hạn kiến trúc tại §3.4).
  - Tự ý sửa các tài liệu nguồn (`01-po/`, `02-design/`, `03-ba/`, `04-tech/`, `KNOWLEDGE_HUB.md`, `docs/audit/SEC-11-tenant-isolation.md`) — chỉ lập Change Proposal ở Pha 5.

## 2. Làm rõ yêu cầu (Clarifications — Đã chốt & duyệt với Lê Quốc Huy ngày `2026-12-31`)

- [x] Chọn phương án `users.token_version` (`V1.33`) + claim JWT `"tv"` (tăng nguyên tử bằng SQL `UPDATE ... RETURNING` trong cùng transaction DB; `insertable = false, updatable = false` trên `User.tokenVersion`).
- [x] Tăng `token_version` cho cả `DELETE /api/v1/security/users/{userId}/sessions` kèm test hồi quy riêng; KHÔNG tăng khi người dùng tự thu hồi phiên lẻ hoặc đăng xuất thiết bị khác.
- [x] **Chỉ đóng WebSocket** khi sự kiện có thu hồi token hoặc tài khoản bị khóa/vô hiệu hóa/xóa (`disconnectWebSockets = true`); thêm test xác nhận cập nhật hồ sơ không làm ngắt kết nối.
- [x] **Bỏ `UserTokenVersionFloorService`.** Đọc `token_version` trực tiếp từ DB (`UserTokenVersionLookup`) khi xác thực (HTTP, WebSocket `CONNECT`, WebSocket `SUBSCRIBE`, `RefreshTokenService`), **không** lấy từ cache `USER_AUTH`.
- [x] Cấm constructor mặc định `0L` trên `AuthenticatedUser` (4-arg); `CachedUserPrincipal` giữ nguyên 7 trường (không lưu `tokenVersion`). Test login + 2FA + refresh với `token_version > 0`.
- [x] **TDD 2 bước:** Thêm hỗ trợ `Clock` vào `JwtService` trước mà **không đổi hành vi**, viết test hồi quy mới xác nhận **FAIL ở assertion** (không phải lỗi biên dịch), sau đó mới implement bản vá.
- [x] Chạy lại trọn bộ gói QA `017` (`6/6` TC) và `018` (`4/4` TC) sau khi sửa.
- [x] Chỉ stage file của Spec `020`; dừng ở điểm test tay, **chưa commit, chưa merge, chưa push**.
- [x] Bổ sung nút **"Thu hồi toàn bộ phiên"** cho `ADMIN` ngay trên **`/admin/staffs`** (`SCR-21`, `UserManagement.jsx` / `UserCard.jsx`, gọi `authService.revokeUserSessions(staff.id)`) — đính chính đường dẫn route thực tế là `/admin/staffs`, không phải `/admin/users`.

## 3. Tương thích ngược, Cache `USER_AUTH`, WebSocket & Giới hạn Kiến trúc

### 3.1 Quy tắc xác thực token, tương thích ngược & cấm constructor mặc định `0L`
1. Lấy `currentTokenVersion` **trực tiếp từ DB** qua `UserTokenVersionLookup#findTokenVersionByUserId(userId)` (nếu không tìm thấy user / đã xóa → từ chối ngay).
2. Nếu JWT có claim `"tv"`: yêu cầu `tokenTv == currentTokenVersion`; khác nhau → từ chối ngay (`false`), bất kể cùng giây/mili-giây.
3. Nếu JWT **không** có claim `"tv"` (token phát hành trước khi nâng cấp):
   - Khi `currentTokenVersion > 0` → từ chối ngay (`false`), vì tài khoản đã đổi/đặt lại mật khẩu hoặc bị Admin thu hồi toàn bộ phiên sau thời điểm nâng cấp.
   - Khi `currentTokenVersion == 0` → tiếp tục kiểm tra theo `passwordChangedAt` (`issuedAtSec >= passwordChangedAtSec`) để không làm rớt phiên hợp lệ khi rolling deploy.
4. Lớp phòng vệ chiều sâu: sau khi qua kiểm tra `"tv"`, vẫn giữ kiểm tra `passwordChangedAt` (`issuedAtSec >= passwordChangedAtSec` khi `passwordChangedAt != null`).
5. **Không dùng constructor mặc định `0L`:** `AuthenticatedUser` (canonical 4-arg) **không** có constructor overload mặc định `0L`; mọi call site trong code chính và test bắt buộc truyền tường minh `tokenVersion` từ `User`. `CachedUserPrincipal` **không** chứa `tokenVersion` nên hoàn toàn không có rủi ro deserialize hay stale `tokenVersion`.

### 3.2 Loại bỏ hoàn toàn race cache `USER_AUTH` đối với `token_version`
- Không lưu `token_version` trong `CacheNames.USER_AUTH`; mỗi lượt xác thực HTTP, WebSocket `CONNECT`, WebSocket `SUBSCRIBE`, và `RefreshTokenService` đọc thẳng cột `token_version` theo khóa chính `id` từ PostgreSQL (`SELECT u.tokenVersion FROM User u WHERE u.id = :id` — index PK, chi phí rất thấp).
- Mọi thao tác đổi/đặt lại mật khẩu, khóa/đổi quyền/đổi email/xóa tài khoản và Admin thu hồi phiên vẫn phát `UserAuthChangeEvent` để `evict` `CacheNames.USER_AUTH` (`AFTER_COMMIT`).
- **Ghi chú minh bạch:** Thay đổi trạng thái tài khoản (`status`/`enabled`) không dựa trên `token_version` vẫn tuân theo `evict USER_AUTH` sau `AFTER_COMMIT` và trần TTL 60 giây.

### 3.3 An toàn Rolling Deploy (Zero-downtime)
- **DB Migration (`V1.33__Add_User_Token_Version.sql`):** `ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version BIGINT NOT NULL DEFAULT 0;` — trên PostgreSQL 16 là thao tác cập nhật metadata tức thời (không rewrite bảng). Replica bản cũ ghi dòng mới tự nhận `DEFAULT 0`.
- **Redis Cache (`CacheNames.USER_AUTH`, TTL 60s):** Schema JSON của `CachedUserPrincipal` **không thay đổi** (vẫn đúng 7 trường cũ; `getUserId()` gắn `@JsonIgnore`), tương thích ngược/xuôi 100% giữa replica cũ và mới.
- **Phối hợp giữa replica cũ và mới:** Tiếp tục cập nhật `password_changed_at` và xóa Refresh Token trên Redis nên replica bản cũ vẫn giữ đủ cơ chế bảo vệ cũ trong cửa sổ rolling deploy ngắn.

### 3.4 Giới hạn kiến trúc ngắt WebSocket đang mở
- `WebSocketSessionRegistry` quản lý `WebSocketSession` đang mở trong bộ nhớ tiến trình JVM hiện hành, phù hợp với mô hình đơn instance (`SimpleBroker` in-memory) hiện tại của QROS.
- **Giới hạn:** Nếu trong tương lai triển khai nhiều replica backend song song, việc đóng session in-memory chỉ tác động tới các kết nối gắn vào đúng replica xử lý sự kiện thu hồi; khi đó cần bổ sung kênh phát tín hiệu ngắt kết nối xuyên replica qua Redis Pub/Sub kèm external STOMP broker.

### 3.5 Ghi chú xung đột đánh số Migration với kế hoạch `SEC-11`
- Kế hoạch tương lai trong `docs/audit/SEC-11-tenant-isolation.md` (dòng 742–745) hiện dự kiến sử dụng `V1.33__Create_Tenant_Branch_Foundation.sql`.
- Do Spec `020` lấy phiên bản **`V1.33__Add_User_Token_Version.sql`**, kế hoạch `SEC-11` **phải đánh số lại toàn bộ chuỗi migration của nó bắt đầu từ `V1.34`** (sẽ đề xuất cập nhật qua Change Proposal ở Pha 5).
