# Spec 022: Cursor (Keyset) Pagination & Server-Side Order History Filters

- **Type:** `Enhancement / Performance & Query Accuracy`
- **Branch / Track:** `Nhánh A (Full SDD)`
- **Status:** `Archived` *(Draft → In Progress → Implemented (Pending Review) → Implemented (Pending QA Gate 4) → Archived · đóng Gate 4 `Đạt` bởi Lê Quốc Huy ngày `2027-01-02`)*
- **Git Branch:** `feat/cursor-pagination-and-order-filters` *(tách từ `fix/audit-hardening-and-concurrency` @ `f7e56b2` để giữ chuỗi migration `V1.34 → V1.35` và sự kiện audit `AUD-07` liền mạch)*
- **Source of Truth:**
  - PO: [journey-features.md](../../01-po/journey-features.md) (`F3.3`, `F3.5`, `F5.1`, `F5.3`, `F6.3`, `F6.4`)
  - Design: [PROTOTYPE_SCREEN_MAP.md](../../02-design/PROTOTYPE_SCREEN_MAP.md) (`SCR-14`, `SCR-18`, `SCR-22`, `SCR-26`)
  - BA PRD: [PRD_BY_USER_STAGE.md](../../03-ba/PRD_BY_USER_STAGE.md) (`STG-03`, `STG-05`, `STG-06`, `BR-04`, `BR-22`, `BR-23`, `BR-24`)
  - BA User Stories: [USER_STORIES.md](../../03-ba/USER_STORIES.md) (`US-012`, `US-019`, `US-023`, `US-024`)
  - Tech: [SYSTEM_DESIGN.md](../../04-tech/SYSTEM_DESIGN.md)
  - Constitution: [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Phạm vi & Truy vết (Không chép lại toàn văn PRD)

- **Mục tiêu ngắn gọn:** Chuyển 4 danh sách dữ liệu tăng vô hạn theo thời gian (`OrderHistory`, `RevenueStats`, `StockMovement`, `SecurityAuditLog`) sang **Cursor (Keyset) Pagination** không dùng `OFFSET`/`COUNT(*)`, bổ sung composite & GIN index `V1.35`, đẩy toàn bộ bộ lọc `OrderHistory` xuống server kèm summary breakdown chính xác không bị reset về `0` khi lọc chip `status`, hạ `size` mặc định của `OrderHistory` từ `100` xuống `25`, và khắc phục lỗi cắt cứng 100 dòng ở lịch sử kho cùng thiếu debounce ở nhật ký bảo mật.
- **IDs liên quan:** `F3.3`, `F3.5`, `F5.1`, `F5.3`, `F6.3`, `F6.4` · `STG-03`, `STG-05`, `STG-06` · `SCR-14` (`/admin/history`), `SCR-18` (`/admin/inventory`), `SCR-22` (`/admin/statistics/revenue`), `SCR-26` (`/admin/profile`) · `BR-04`, `BR-22`, `BR-23`, `BR-24` · `US-012`, `US-019`, `US-023`, `US-024`

### Bảng hạng mục Delta

| Mã | Hạng mục | Chi tiết |
|---|---|---|
| `CUR-01` | **Nền tảng Cursor dùng chung & Index `V1.35`** | Thêm `CursorPageResponse<T>`, `TimestampIdCursor` (Base64URL opaque keyset `(timestamp, id)` **giữ trọn độ chính xác microsecond**, không cắt millisecond), migration `V1.35__Cursor_Pagination_Composite_Indexes.sql` (**11 index**), và component dùng chung `<CursorLoadMoreBar>` trong `frontend/src/shared/ui/`. Tách riêng query trang đầu (`cursor == null`) và query trang sau (`cursor != null`), tuyệt đối không dùng `:cursorTs IS NULL OR ...`. |
| `CUR-02` | **`OrderHistory` (`SCR-14`) & `RevenueStats` (`SCR-22`)** | Đẩy lọc `status` (gồm nhóm ảo `PREPARING` → `PENDING, SERVING`), `orderType` (`DINE_IN`/`TAKEAWAY`), `search`, `from`, `to` xuống server theo **cùng cột `created_at` và cùng helper phân tích `search`** giữa danh sách và summary; hạ `size` mặc định `OrderHistory` từ **`100` → `25`** kèm debounce `300ms`; thêm `GET /api/v1/analytics/orders/history/cursor` và `GET /api/v1/analytics/orders/cursor` (`size = 20`, dùng partial index `(payment_time DESC, order_id DESC) INCLUDE (business_date)` kèm `payment_time IS NOT NULL` và cận thời gian `payment_time >= fromStart AND payment_time < toExclusiveStart` để không quét qua đơn mới hơn khi lọc khoảng ngày cũ); mở rộng `GET /api/v1/analytics/orders/summary` trả breakdown thật không bị xóa về `0` khi chọn chip `status`. |
| `CUR-03` | **`StockMovement` (`SCR-18`)** | Thêm `GET /api/v1/inventory/movements/cursor` (`size = 20`, hỗ trợ kết hợp đồng thời `inventoryItemId`, `orderItemId`, `type`); bỏ gọi cứng `size=100` & cắt trang client-side trong `MovementList.jsx` để xem được toàn bộ lịch sử kho vượt mốc 100 giao dịch. |
| `CUR-04` | **`SecurityAuditLog` (`SCR-26`)** | Thêm `GET /api/v1/security/audit-logs/cursor` (`size = 25`, `ADMIN`-only); thêm composite index `(event_type, created_at DESC, id DESC)` và GIN `pg_trgm` index cho `LOWER(actor_email)`; thêm debounce `300ms` cho ô tìm `actorEmail` và bổ sung `TOTP_SETUP_FAILED`, `TOTP_CONFIRM_FAILED`, `TOTP_DISABLE_FAILED` (từ `AUD-07`) vào bộ lọc sự kiện trên `ProfileSecurityAuditSection.jsx`. |

### Quy tắc đồng bộ Danh sách ↔ Summary (`SCR-14`)
- **Độ trễ `order_reporting_fact`:** Bảng `order_reporting_fact` được đồng bộ **đồng thời trong cùng transaction (`0` lag)** qua trigger `trg_sync_order_reporting_fact` (`AFTER INSERT OR UPDATE OR DELETE ON orders`, định nghĩa tại `V1.5`).
- **Thống nhất cột lọc ngày:** Cả `/orders/history/cursor` (đọc `orders`) và `/orders/summary` (đọc `order_reporting_fact`) bắt buộc lọc cùng điều kiện `created_at >= from 00:00 AND created_at < (to + 1) 00:00` (không trộn `created_date` với `created_at`).
- **Ghi chú snapshot tên bàn:** `order_reporting_fact.table_number_snapshot` lưu số bàn tại thời điểm tạo/cập nhật đơn (đảm bảo lịch sử hóa đơn), trong khi `orders` join bảng `tables.table_number` hiện tại. Khi bàn không đổi tên hai nguồn khớp 100%; nếu bàn từng đổi tên, summary khớp theo `table_number_snapshot` tại thời điểm đơn.
- **Ngữ nghĩa `status` trên `/api/v1/analytics/orders/summary`:**
  - `totalOrders` & `totalRevenue`: áp dụng **đầy đủ mọi bộ lọc gồm cả `status`** (bảo toàn 100% tương thích ngược cho caller hiện hữu truyền `status`).
  - Nhóm breakdown (`allCount`, `completedCount`, `completedRevenue`, `awaitingCount`, `awaitingAmount`, `preparingCount`, `cancelledCount`): **luôn tính trên `(from, to, orderType, search)` và BỎ QUA `status`**, để khi người dùng bấm chip *"Đã thanh toán"* trên `SCR-14`, 3 chip trạng thái còn lại không bị về `0`. Frontend `SCR-14` gọi `/orders/summary` với `(from, to, orderType, search)`.

### Ánh xạ Chip trạng thái (`SCR-14`) ↔ Chỉ số Breakdown (`/orders/summary`)

| Chip trên `SCR-14` | Param `status` gửi lên `/orders/history/cursor` | Trường breakdown trên `/orders/summary` | Điều kiện SQL chuẩn (phân hoạch đủ 5 `OrderStatus`) |
|---|---|---|---|
| **Tất cả** | *(rỗng / không gửi)* | `allCount` | Mọi đơn thỏa `(from, to, orderType, search)` (`is_deleted = false`) |
| **Đã thanh toán** | `COMPLETED` | `completedCount` · `completedRevenue` | Count: `status = 'COMPLETED'` · Revenue: `SUM(final_amount) FILTER (WHERE status = 'COMPLETED' AND payment_status = 'PAID')` |
| **Chờ thanh toán** | `AWAITING_PAYMENT` | `awaitingCount` · `awaitingAmount` | `status = 'AWAITING_PAYMENT'` · Amount: `SUM(final_amount) FILTER (WHERE status = 'AWAITING_PAYMENT')` |
| **Đang chuẩn bị** | `PREPARING` | `preparingCount` | `status IN ('PENDING', 'SERVING')` |
| **Đã hủy** | `CANCELLED` | `cancelledCount` | `status = 'CANCELLED'` |

> **Bất biến:** `allCount = completedCount + awaitingCount + preparingCount + cancelledCount`. Khi bấm từng chip, số bản ghi duyệt hết qua `/orders/history/cursor` phải khớp chính xác con số hiển thị trên chip (trong điều kiện bàn không đổi tên).

### Quy tắc phân giải tham số `search` (Dùng chung cho cả `orders` và `order_reporting_fact`)

| Mẫu input | Quy tắc khớp |
|---|---|
| Có tiền tố `#` + chữ số (vd. `#5`, `#128`) | Chỉ khớp chính xác **`order.id = 5`** / `128`. Nếu chuỗi số vượt `Long.MAX_VALUE` (vd. `#99999999999999999999999999`), bắt `NumberFormatException` an toàn và trả danh sách rỗng (`200 OK`, không `500`). |
| Chỉ gồm chữ số không có `#` (vd. `5`) | Khớp **`order.id = 5 OR LOWER(tableNumber) LIKE '%5%' ESCAPE '\'`**. Nếu vượt `Long.MAX_VALUE`, bỏ qua nhánh `order.id` và chỉ khớp `LOWER(tableNumber) LIKE` an toàn (`200 OK`, không `500`). |
| Chuỗi chữ (vd. `B01`, `sân`, `mang ve`, `mang về`, `takeaway`, `take away`) | Tách **2 giá trị độc lập**: (1) `rawLowerPattern`: giữ nguyên dấu, chỉ `trim` + `toLowerCase(Locale.ROOT)` + escape `\`, `%`, `_` để khớp **`LOWER(tableNumber) LIKE '%...%' ESCAPE '\'`** *(vd. gõ `"sân"` khớp đúng `"Sân 1"`)*; (2) `asciiNormalized`: chuẩn hóa Unicode NFD (bỏ dấu thanh `\p{M}`, map `\u0111`/`\u0110` → `d`/`D`) **chỉ dùng để nhận diện từ khóa takeaway** (`"mang ve"`, `"takeaway"`, `"take away"`), nếu khớp thì bổ sung điều kiện `order_type = 'TAKEAWAY'`. |

> **Tuân thủ `BackendMessageLanguageTest`:** Tuyệt đối **không** đặt ký tự tiếng Việt có dấu (`[À-ỹĐđ]`) trong code Java tại `backend/src/main/java` (ngoài `/modules/ai/` và `/infrastructure/mail/`). Dùng `Normalizer.Form.NFD` + `\u0111`/`\u0110` và hằng thuần ASCII `"mang ve"`, `"takeaway"`, `"take away"`. Các ký tự wildcard `\`, `%`, `_` bắt buộc escape bằng `ESCAPE '\'` trên **cả `search` (Order/Analytics) lẫn `actorEmail` (`SecurityAuditLog`)**.

### Ngoài phạm vi (Out of Scope)

- Giữ nguyên **Offset pagination (`PageResponse`)** trên 8 màn hình danh mục hữu hạn (`Category`, `MenuItem`, `Combo`, `InventoryItem`, `Voucher`, `Promotion`, `User`, `SubscriptionInvoice`) và phân trang client-side trên `TableManagement` / `TopDishesStats`.
- Giữ nguyên các endpoint offset hiện tại (`/analytics/orders/history`, `/analytics/orders`, `/inventory/movements`, `/security/audit-logs`, `/orders`) để đảm bảo tương thích ngược với app mobile Capacitor cũ và bộ test hiện có.
- Không thay đổi WebSocket STOMP topics.
- Không tự ý sửa `01-po/`, `02-design/`, `03-ba/`, `04-tech/`, hay `KNOWLEDGE_HUB.md` trước khi chốt Change Proposal ở Pha 5.

---

## 2. Làm rõ yêu cầu (Clarifications — chờ **Lê Quốc Huy** chốt trước Pha 4)

- [x] **Chiến lược API:** Thêm endpoint **`/cursor` song song** *(zero breaking change cho app Capacitor/test cũ)* — *Lê Quốc Huy chốt ngày 2027-01-02.*
- [x] **Kích thước trang mặc định:** `OrderHistory = 25`, `RevenueStats = 20`, `StockMovement = 20`, `SecurityAuditLog = 25`, và trần `MAX_PAGE_SIZE = 100` — *Lê Quốc Huy chốt ngày 2027-01-02.*
- [x] **Mẫu tương tác UI:** Dùng nút **«Tải thêm»** (`CursorLoadMoreBar` với `useInfiniteQuery`, khử trùng theo `id`) cho cả 4 màn hình trên — *Lê Quốc Huy chốt ngày 2027-01-02.*

---

## 3. Ràng buộc bổ sung (nếu có ngoài `03-ba/`)

- **Cursor precision & query plan:** `TimestampIdCursor` bắt buộc giữ đủ **microsecond** (`ChronoUnit.MICROS`, `ISO_LOCAL_DATE_TIME`); tách query trang đầu (`cursor == null`) khỏi query trang cursor (`cursor != null`) để tránh lỗi suy kiểu tham số `NULL` và query plan kém trên PostgreSQL.
- **Kiểm chứng hiệu năng index:** Không chỉ kiểm tra `pg_indexes` — phải chạy `EXPLAIN (FORMAT TEXT)` sau `ANALYZE` với `SET LOCAL enable_seqscan = off` trong transaction chỉ đọc trên dữ liệu mẫu đủ lớn ở `PostgresFlywayAndDomainIT`. Phân biệt rõ: các query keyset B-Tree (`orders`, `stock_movements`, `security_audit_logs` theo `created_at`/`event_type`, `order_reporting_fact` theo `payment_time`) khẳng định `Index Scan` (hoặc `Index Only Scan`) **không có `Sort`**; riêng truy vấn `LOWER(actor_email) LIKE '%...%'` khẳng định `Bitmap Index Scan` trên GIN `idx_security_audit_logs_actor_email_trgm` *(GIN không giữ thứ tự thời gian nên chấp nhận `Sort` phía trên)*.
- **Ngôn ngữ backend:** Thông báo lỗi cursor sai định dạng/bị sửa phải viết bằng tiếng Anh (`Invalid pagination cursor`, `ErrorCode.INVALID_REQUEST`); toàn bộ source tuân thủ `BackendMessageLanguageTest`.
- **Kiến trúc & UI:** Tuân thủ 11 luật `ArchUnit` (`BackendDependencyRulesTest`), ranh giới FSD + Public API barrel (`frontend/eslint.config.js`), Design Tokens 2 tầng (`index.css`, Light/Dark WCAG 2.1 AA), 5 trạng thái UI chuẩn và song ngữ `VI`/`EN`.
- Sau khi hoàn tất Pha 4 và đạt DoD CI + QA Gate 4, xuất **Change Proposal** cập nhật `docs/knowledge/04-tech/SYSTEM_DESIGN.md` và thêm dòng `Sync Changelog` tại `KNOWLEDGE_HUB.md`.
