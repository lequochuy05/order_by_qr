---
name: postgres-flyway-performance
description: >-
  PostgreSQL 16+ and Flyway migration, indexing, query-plan, locking, and pagination
  performance skill for QROS (Render PostgreSQL + Spring Data JPA). Activate ONLY when
  the user asks to design or review PostgreSQL schemas, Flyway migrations, indexes,
  EXPLAIN query plans, locking/concurrency, or cursor/keyset pagination in QROS. Do NOT
  activate for general UI work or unrelated Q&A.
---

# PostgreSQL & Flyway Performance Skill (`postgres-flyway-performance`)

## 1. Bất biến Flyway & Schema (Render PostgreSQL 16+)
- QROS dùng **Render PostgreSQL** (`qros-db`, không phải Supabase) với `ddl-auto: validate` và `baseline-on-migrate: false`.
- **Luôn kiểm tra số phiên bản mới nhất** trong `backend/src/main/resources/db/migration/` rồi tạo file mới tăng dần `V1.xx__*.sql`.
- **Cấm sửa hoặc xóa** bất kỳ migration nào đã áp dụng (Flyway sẽ lỗi checksum drift).
- Ưu tiên `CREATE INDEX IF NOT EXISTS` (và chỉ rõ `WHERE` partial predicate khớp truy vấn thực tế).

## 2. Chiến lược Index Chuẩn QROS
1. **FK Indexes:** Mọi cột khóa ngoại tham chiếu bảng thường xuyên tra cứu/dọn dẹp (đặc biệt `users(id)`) phải có leading index để tránh sequential scan khi xóa/audit/kiểm FK (tham chiếu mẫu `V1.34__Add_Missing_User_Fk_Indexes.sql`).
2. **Composite Partial Indexes cho Keyset / Cursor Pagination:**
   - Tạo index khớp thứ tự lọc và `ORDER BY`, dạng `(filter_col, created_at DESC, id DESC) WHERE is_deleted = false`.
   - Với bảng fact báo cáo lọc nhiều ngày theo `(payment_time DESC, order_id DESC)`, đặt `payment_time DESC, order_id DESC` lên đầu (dùng `INCLUDE (business_date)` thay vì đặt `business_date` đứng đầu); truy vấn bắt buộc có `payment_time IS NOT NULL` và cận thời gian `payment_time >= fromStart AND payment_time < toExclusiveStart` để khớp partial index và không quét qua đơn mới hơn khi lọc khoảng ngày cũ (tham chiếu `V1.35__Cursor_Pagination_Composite_Indexes.sql`).
   - **Codec & tách query cursor:** Luôn giữ đủ độ chính xác **microsecond** (không cắt về millisecond) và **tách riêng 2 query** (trang đầu `cursor == null` / trang sau `cursor != null`), tránh mẫu `:cursorTs IS NULL OR ...`.
3. **Tìm kiếm chuỗi chứa không phân biệt hoa thường:** Tái sử dụng extension `pg_trgm` với GIN `USING gin (LOWER(col) gin_trgm_ops)` kèm partial predicate `WHERE col IS NOT NULL`. **Mọi truy vấn muốn dùng index phải lặp lại chính xác predicate `col IS NOT NULL`** (và luôn escape `\`, `%`, `_` kèm `ESCAPE '\'`). Giữ nguyên dấu gốc khi tìm tên bàn tiếng Việt (chỉ dùng bản bỏ dấu để nhận diện từ khóa không dấu cố định như `mang ve`).

## 3. Concurrency, Locking & Transaction Boundaries
- **Thứ tự khóa chuẩn (Canonical Lock Order):** Khóa các bảng/dòng theo cùng một thứ tự cố định ở mọi service để tránh deadlock dưới tải đồng thời.
- **Hai lớp khóa của QROS:** Giữ `@Lock(LockModeType.PESSIMISTIC_WRITE)` / `FOR UPDATE` / `FOR UPDATE SKIP LOCKED` ở repository trọng yếu kết hợp `@Version` optimistic lock trên entity (chi tiết xem [backend-core-patterns.md](../../rules/backend-core-patterns.md)).
- **Tránh giữ lock lâu:** Tuyệt đối **không** gọi API ngoài (Gemini, PayOS, Brevo, geocode/thời tiết) bên trong `@Transactional` đang giữ row lock.
- **Atomic counters:** Cột như `users.token_version` map `@Column(insertable = false, updatable = false)` và cập nhật bằng native SQL nguyên tử `SET col = col + 1 ... RETURNING col`.

## 4. Bảo mật PL/pgSQL & Giới hạn Tài nguyên Free Tier
- Mọi function PL/pgSQL bắt buộc cố định `SET search_path = public, pg_temp` (tham chiếu mẫu `V1.31__Security_Audit_Logs_And_Function_Search_Path.sql`).
- Tránh `SELECT *` trên bảng lớn (`orders`, `stock_movements`, `security_audit_logs`, `order_reporting_fact`); ưu tiên projection / cursor pagination (mặc định `24` dòng, chặn trần `100`) và lưu ý giới hạn RAM của gói Render PostgreSQL free tier.

## 5. Quy trình Kiểm chứng
- Khi tối ưu query nóng hoặc thêm index mới, chạy `EXPLAIN` trên PostgreSQL 16 (local DB tạm hoặc Testcontainers): seed đủ lớn (`≥ 300–2000` dòng tùy bảng), chạy `VACUUM ANALYZE`, và mở transaction đọc với `SET LOCAL enable_seqscan = off` để tránh Postgres chọn Seq Scan trên bảng nhỏ. Với B-Tree keyset khẳng định `Index Scan`/`Index Only Scan` **không có `Sort`**; với GIN `pg_trgm` khẳng định `Bitmap Index Scan` đúng tên index *(chấp nhận `Sort` phía trên do bản chất GIN)*.
- Chạy `mvn -f backend/pom.xml --batch-mode verify` — bắt buộc pass `HibernateEntityMetadataTest` và `PostgresFlywayAndDomainIT` (Testcontainers PG16 + Redis 7).
