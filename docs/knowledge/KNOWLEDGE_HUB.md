# QROS Knowledge Hub — Single Source of Truth

> **Mục đích:** Điểm tập trung duy nhất toàn bộ tri thức sản phẩm và kỹ thuật của dự án **QROS (Smart QR Order & Restaurant Operating System)**, đảm bảo mọi vai trò (**PO → Design → BA → Tech/SE → SDD Coding**) luôn làm việc trên cùng một nguồn dữ liệu thống nhất và đi theo **quy luật chiều thuận để sinh ra code**.

---

## 1. Kiến trúc Chuỗi liên kết Knowledge (Forward Pipeline → Sinh Code)

```mermaid
flowchart TB
    PO["1. PO Skill (.agents/skills/po-product-discovery)<br/>Output: docs/knowledge/01-po/ (PER-01..06 · STG-01..06 · F1.1..F6.8 — 38 features)"]
    DES["2. Design Skill (.agents/skills/design-system-prototype)<br/>Input Gate: 01-po/ · Output: docs/knowledge/02-design/ (SCR-01..28)"]
    BA1["3a. BA PRD Skill (.agents/skills/ba-prd)<br/>Input Gate: 01-po/ + 02-design/ · Output: 03-ba/PRD_BY_USER_STAGE.md (BR-01..38)"]
    BA2["3b. BA User Story Skill (.agents/skills/ba-user-story)<br/>Input Gate: 01-po/ + 02-design/ + PRD · Output: 03-ba/USER_STORIES.md (US-001..36)"]
    SE["4. System Design / SE Skill (.agents/skills/se-system-design)<br/>Input Gate: 01-po/ + 02-design/ + 03-ba/ · Output: 04-tech/SYSTEM_DESIGN.md"]
    SDD["5. SDD Coding & Sync Skill (.agents/skills/sdd-coding-sync)<br/>Phương pháp Spec-Driven Development · Output: 05-specs/ → Sinh Code"]

    PO --> DES
    PO --> BA1
    DES --> BA1
    BA1 --> BA2
    DES --> BA2
    PO --> SE
    DES --> SE
    BA2 --> SE
    SE --> SDD
    QA["6. QA Skill (.agents/skills/qa-test-design)<br/>Input Gate: 01-po/ + 02-design/ + 03-ba/ + 04-tech/ · Output: 06-qa/&lt;NNN-feature&gt;/ (TC-*) · 4 cổng người duyệt"]
    BA2 --> QA
    SE --> QA
    SDD -.->|"Bản build để QA chạy test"| QA
    QA -.->|"Change Proposal (nếu AC thiếu/sai)"| BA2
    SDD -.->|"Change Proposal (Chờ duyệt → Ghi + Changelog)"| DES
    SDD -.->|"Change Proposal (Chờ duyệt → Ghi + Changelog)"| BA1
    SDD -.->|"Change Proposal (Chờ duyệt → Ghi + Changelog)"| SE
```

> **Nguyên tắc vàng:**
> 1. **Chiều thuận là quy luật chuẩn:** Mọi tính năng mới đi từ **PO (`01-po`) → Design (`02-design`) → BA (`03-ba`) → System Design (`04-tech`) → Spec/Plan/Tasks (`05-specs`) → Sinh Code**.
> 2. **Phân tách sạch ngôn ngữ từng vai trò:** `01-po/` nói ngôn ngữ sản phẩm & kinh doanh; `02-design/` nói ngôn ngữ UI/UX & Design Tokens; `03-ba/` nói ngôn ngữ nghiệp vụ, quy tắc & kiểm thử (`Given/When/Then`); từ `04-tech/` trở đi mới đi sâu vào công nghệ, API, DB và Code.
> 3. **Không tự ghi đè nguồn chân lý:** Mọi đề xuất thay đổi tài liệu nguồn phải qua bước **Change Proposal** do người duyệt rồi mới ghi kèm 1 dòng `Sync Changelog`.

---

## 2. Chỉ mục Kho Knowledge Tập trung (`docs/knowledge/`)

### Tầng 1 — Product Owner (`01-po/`) · Skill: `po-product-discovery`
*Thuần ngôn ngữ sản phẩm, thị trường & trải nghiệm (0 thuật ngữ code/SQL/API).*

| Tài liệu | Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [project-intake.md](./01-po/project-intake.md) | Tiếp nhận ý tưởng dự án, In-Scope / Out-of-Scope, Stakeholder Matrix (`PER-01` → `PER-06`), ràng buộc sản phẩm | ✅ Sẵn sàng |
| [opportunity-backlog.md](./01-po/opportunity-backlog.md) | Opportunity Backlog (4 candidate problems `OPP-01..04` kèm chấm điểm chọn QROS) & **Initial Product Opportunity Canvas** | ✅ Sẵn sàng |
| [source-preparation.md](./01-po/source-preparation.md) | Khảo sát tham chiếu, mô hình khái niệm 8 thực thể, số liệu baseline 30 ngày, **Empathy Map** & **Problem Validation Log (`VAL-01..04`)** | 🔄 Discovery dựa trên baseline & quan sát; validation đang thực hiện |
| [problem.md](./01-po/problem.md) | Phân tích nỗi đau As-Is của 6 vai trò, 5 Whys & định lượng tổn thất vận hành | ✅ Sẵn sàng |
| [personas.md](./01-po/personas.md) | Chân dung 6 nhóm người dùng: `PER-01` Customer, `PER-02` Staff, `PER-03` Chef, `PER-04` Cashier, `PER-05` Manager, `PER-06` Admin | ✅ Sẵn sàng |
| [vision.md](./01-po/vision.md) | Tuyên ngôn tầm nhìn, North Star Metric (`PTJR`), 3 trụ cột giá trị, Value Proposition & OKRs | ✅ Sẵn sàng |
| [market.md](./01-po/market.md) | Phân tích 4 nhóm đối thủ thay thế & 5 lợi thế khác biệt của QROS | ✅ Sẵn sàng |
| [blueprint.md](./01-po/blueprint.md) | Business Model Canvas, Service Blueprint *(Frontstage / Backstage / Support)* & quản trị rủi ro kinh doanh | ✅ Sẵn sàng |
| [roadmap.md](./01-po/roadmap.md) | Lộ trình sản phẩm 4 giai đoạn (MVP → Enterprise), Product Release Gates & quản trị rủi ro | ✅ Sẵn sàng |
| [journey-features.md](./01-po/journey-features.md) | Hành trình 6 User Stages (`STG-01` → `STG-06`), 6 Epics (`F1.1` → `F6.8` — 38 features, gồm `F2.6`, `F5.6`–`F5.8`, `F6.6`–`F6.8`) & ma trận phụ thuộc nghiệp vụ | ✅ Sẵn sàng |

### Tầng 2 — Product Design (`02-design/`) · Skill: `design-system-prototype`
*Input bắt buộc: `01-po/` · Thuần ngôn ngữ UI/UX & Design Tokens.*

| Tài liệu | Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [DESIGN_SYSTEM.md](./02-design/DESIGN_SYSTEM.md) | QROS Master Design System v4.0 (*Lyly Edition*), 8 màu chuẩn (Xanh Rừng / Kem / Cam Đỏ / Xanh Chanh) + Dark Forest WCAG 2.1 AA, 3 font `Anton`/`Lobster`/`Montserrat`, Bo góc `12/20/28/999` & Họa tiết 12% | ✅ Sẵn sàng |
| [figma-tokens.json](./02-design/figma-tokens.json) | Bộ Design Tokens chuẩn JSON đồng bộ Figma ↔ Dev | ✅ Sẵn sàng |
| [PROTOTYPE_SCREEN_MAP.md](./02-design/PROTOTYPE_SCREEN_MAP.md) | Bản đồ 28 màn hình (`SCR-01` → `SCR-28`, gồm `SCR-28` Billing & Soft Paywall trên `SCR-05`, `SCR-10`, `SCR-12`, `SCR-17`, `SCR-18`, `SCR-20`, `SCR-27`) gắn 1-1 với `PER-01..06`, `F1.1..F6.8` & 5 trạng thái UI chuẩn | ✅ Sẵn sàng |
| [figma/](./02-design/figma/) | Figma plugins & scripts sinh canvas/hifi auth | ✅ Sẵn sàng |

### Tầng 3 — Business Analysis (`03-ba/`) · Skills: `ba-prd` & `ba-user-story`
*Input bắt buộc: `01-po/` + `02-design/` · Thuần ngôn ngữ nghiệp vụ & Acceptance Criteria.*

| Tài liệu | Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [PRD_BY_USER_STAGE.md](./03-ba/PRD_BY_USER_STAGE.md) | Phân tích chi tiết **6 User Stages** (`STG-01` → `STG-06`), Ma trận phân quyền, **38 Business Rules** (`BR-01` → `BR-38`), State Machines & Edge Cases | ✅ Sẵn sàng |
| [USER_STORIES.md](./03-ba/USER_STORIES.md) | Backlog **36 User Stories** (`US-001` → `US-036`) chuẩn `Given/When/Then`, phủ 100% `F1.1..F6.8` & `SCR-01..28` | ✅ Sẵn sàng |

### Tầng 4 — System Design & Engineering (`04-tech/`) · Skill: `se-system-design`
*Input bắt buộc: `01-po/` + `02-design/` + `03-ba/`*

| Tài liệu | Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [SYSTEM_DESIGN.md](./04-tech/SYSTEM_DESIGN.md) | Ánh xạ `US/BR/SCR` → Kiến trúc Modular Monolith (Spring Boot 4.1.4 / Java 25, `spring-security-oauth2-jose`) + FSD (React 19.2 / Capacitor 8.6), 39 bảng DB (`V1`–`V1.33`), 12 STOMP topics (native WebSocket + `WebSocketSessionRegistry` ngắt WS chọn lọc), 6-Role RBAC + Admin TOTP 2FA, JWT `jti` + `users.token_version`, Security Audit Logs & Active Sessions, QR ZXing cục bộ, chuẩn hóa JSON/Pagination (`24` dòng) & CI Quality Gates | ✅ Sẵn sàng |

### Tầng 5 — Spec-Driven Execution (`05-specs/`) · Skill: `sdd-coding-sync`
*Áp dụng phương pháp Spec-Driven Development (lấy cảm hứng từ GitHub Spec Kit). Luồng chuẩn là **thuần chiều thuận `Gate 1 → Gate 6`** (`Nhánh A` / `Nhánh B`). Thư mục `05-specs/` chỉ là **lịch sử thực thi** (`Draft → In Progress → Implemented → Archived`), không phải bản sao thứ hai của `03-ba/` hay `04-tech/`. Ba hồ sơ baseline dựng ngược cũ (`001`–`003`) đã được chuyển sang [_archive/baseline-demo/](./_archive/baseline-demo/README.md).*

| Tài liệu | Loại & Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [CONSTITUTION.md](./05-specs/CONSTITUTION.md) | Chỉ mục 10 luật bất biến (trỏ link nguồn gốc, gắn nhãn Auto/Manual) & DoD khớp 100% CI | ✅ Sẵn sàng |
| [004-table-service-requests/](./05-specs/004-table-service-requests/spec.md) | **New Feature (`Nhánh A`)** — Gọi nhân viên tại bàn (`F1.6`, `BR-25..26`, `US-025`) & Hàng đợi yêu cầu bàn realtime (`F4.5`, `SCR-27`, `BR-27..28`, `US-026..027`, `V1.23`) | ✅ `Archived` |
| [005-ai-ordering-and-executive-insights/](./05-specs/005-ai-ordering-and-executive-insights/spec.md) | **New Feature (`Nhánh A`)** — AI Đặt món trực tiếp từ Chat (`F1.5`, `SCR-05`, `BR-29..30`, `US-028`) & AI Tóm tắt điều hành Dashboard (`F6.6`, `SCR-10`, `BR-31`, `US-029`) | ✅ `Archived` |
| [006-ai-operations-suite/](./05-specs/006-ai-operations-suite/spec.md) | **New Feature (`Nhánh A`)** — AI Nhập kho BOM+Dự báo (`F5.6`), AI Đề xuất Combo & Khung giờ KM (`F6.7`), AI Dị ứng & Ghi chú (`F2.6`), AI BOM & Giá vốn (`F5.7`, `V1.24`) | ✅ `Archived` |
| [007-ai-invoice-stock-in/](./05-specs/007-ai-invoice-stock-in/spec.md) | **New Feature (`Nhánh A`)** — Nhập kho từ ảnh hóa đơn bằng Gemini Vision (`F5.8`, `SCR-18`, `BR-36`, `US-034`) | ✅ `Archived` |
| [008-pro-subscription-paywall/](./05-specs/008-pro-subscription-paywall/spec.md) | **New Feature (`Nhánh A`)** — Hệ thống Nâng cấp Gói Pro & Paywall Free/Pro + PayOS VietQR (`F6.8`, `SCR-28`, `BR-37..38`, `US-035..036`, `V1.27`) | ✅ `Archived` |
| [009-payos-webhook-and-pro-pricing/](./05-specs/009-payos-webhook-and-pro-pricing/spec.md) | **Security & Revenue Hardening (`Nhánh A`)** — Bảo vệ Webhook PayOS & cấu hình giá gói Pro thương mại (`F3.2`, `F6.8`, `BR-18`, `BR-38`) | ✅ `Archived` |
| [010-plan-entitlement-and-quota/](./05-specs/010-plan-entitlement-and-quota/spec.md) | **Security & Entitlement Hardening (`Nhánh A`)** — Kiểm soát `@RequiresPlanFeature` gói Pro & hạn mức bàn/nhân sự chống race condition (`BR-37`, `US-036`) | ✅ `Archived` |
| [011-ratelimit-qr-and-auth-hardening/](./05-specs/011-ratelimit-qr-and-auth-hardening/spec.md) | **Security & Auth Hardening (`Nhánh A`)** — Rate-Limit IP, secret guard, bảo vệ phiên self-checkout, Refresh Token & Auth/RBAC (`BR-01..04`, `BR-19`) | ✅ `Archived` |
| [012-cross-module-format-and-contract-standardization/](./05-specs/012-cross-module-format-and-contract-standardization/spec.md) | **New Feature (`Nhánh A`)** — Chuẩn hóa toàn hệ thống định dạng hiển thị, kiểm tra SĐT/mật khẩu, múi giờ `+07:00`, `PageResponse<T>` & mẫu email (`F1.1..F6.8`, `SCR-01..28`, `V1.28`) | ✅ `Archived` |
| [013-scr05-qa-bugfixes/](./05-specs/013-scr05-qa-bugfixes/spec.md) | **QA Bugfix (`Nhánh A`)** — Khắc phục `BUG-001..003` trên `SCR-05` (`VI/EN`, `?sig=`/`qrValid`, `Empty State` + nút `Xóa bộ lọc`, hợp nhất `customer-menu` `v2 → v1`) & đồng bộ `SB-013-01..02` (`US-001`, `US-005`) | ✅ `Archived` |
| [014-sequential-promotion-voucher-pricing/](./05-specs/014-sequential-promotion-voucher-pricing/spec.md) | **New Feature (`Nhánh A`)** — Tính ưu đãi nối tiếp: Khuyến mãi tự động trước trên tạm tính, kiểm tra & tính Voucher trên phần còn lại sau khuyến mãi (`BR-16`, `BR-17`, `US-016`, `SCR-05/11/13`) | ✅ `Archived` |
| [015-table-board-scale-and-zones/](./05-specs/015-table-board-scale-and-zones/spec.md) | **New Feature (`Nhánh A`)** — Mở rộng Sơ đồ bàn (`SCR-11`, `US-013`, `V1.29`): phân khu/tầng (`area`), tìm kiếm không dấu, ghim ưu tiên bàn cần xử lý, chế độ **Sơ đồ gọn** + quick-action & phân trang `24/48` | ✅ `Archived` |
| [016-staff-active-takeaway-detail/](./05-specs/016-staff-active-takeaway-detail/spec.md) | **Bugfix / RBAC Scoped Endpoint (`Nhánh A`)** — Mở endpoint `GET /api/v1/orders/active-takeaway/{id}` cho `STAFF` xem chi tiết & tải lại đơn Mang về đang hoạt động trên `SCR-13` (`BD-01` / `BUG-FE-026`, `US-015`, `BR-15`) | ✅ `Archived` |
| [017-group3-security-hardening/](./05-specs/017-group3-security-hardening/spec.md) | **Security Hardening / Supply Chain (`Nhánh A`)** — Admin TOTP 2FA RFC 6238 + 10 mã khôi phục (`V1.30`), tắt SMTP fallback ở `prod`, QR bàn ZXing cục bộ, thay `jjwt` bằng `spring-security-oauth2-jose`, lockout `(email + clientIp)` + trần 25, ghim SHA CI / digest Docker (`USER 101`) & backup mã hóa AES-256 (`SEC-04/09/12/14/15`) | ✅ `Archived` |
| [018-group4-audit-logs-sessions-polish/](./05-specs/018-group4-audit-logs-sessions-polish/spec.md) | **Security Hardening / Auditability & Sessions (`Nhánh A`)** — Bảng append-only `security_audit_logs` + cố định `search_path` cho 4 PL/pgSQL functions (`V1.31`), quản lý phiên đăng nhập đa thiết bị (`/api/v1/auth/sessions`, `/api/v1/security/*`), UI `ProfileSessionsSection` / `ProfileSecurityAuditSection` (`24` dòng + `PaginationControls`), `fail-closed` blacklist & siết `SEC-13/14/09` | ✅ `Archived` |
| [019-weather-settings-and-map/](./05-specs/019-weather-settings-and-map/spec.md) | **New Feature / Configuration (`Nhánh A`)** — Cấu hình tọa độ thời tiết & bật/tắt widget trong `system_settings` (`V1.32`), gỡ hardcode `15.8468, 108.1023`, 34 tỉnh/thành sau 01/07/2025, proxy geocode `ADMIN` (`settings:geocode` `30/1m`), GPS 3 mức sai số không suy tên tỉnh, `maplibre-gl` vector lazy-load + nút Google Maps & siết CSP (`SCR-05`, `SCR-26`, `BR-22`, `US-024`) | ✅ `Archived` |
| [020-auth-token-jti-and-version-revocation/](./05-specs/020-auth-token-jti-and-version-revocation/spec.md) | **QA Bugfix / Security Hardening (`Nhánh A`)** — Khắc phục `BUG-004` & `BUG-005`: thêm `jti` cho Access Token, cột `users.token_version` (`V1.33`) tăng nguyên tử & đọc trực tiếp DB (bỏ qua cache `USER_AUTH`), `WebSocketSessionRegistry` ngắt WS chọn lọc (`1008`), nút thu hồi toàn bộ phiên `ADMIN`-only tại `/admin/staffs` (`SCR-21`), đóng QA `018` Gate 4 (`4/4 PASS`) | ✅ `Archived` |

---

### Tầng 6 — QA & Kiểm thử (`06-qa/`) · Skill: `qa-test-design`
*Input bắt buộc: `01-po/` + `02-design/` + `03-ba/` + `04-tech/`. Test case sinh từ Acceptance Criteria của BA (không sinh từ code); có 4 cổng người duyệt; thư mục theo `<NNN-feature>` cùng mã `05-specs/`. `000-baseline/` = gói kiểm thử nền cho toàn bộ 36 US.*

| Tài liệu (`06-qa/000-baseline/`) | Nội dung cốt lõi | Trạng thái |
|---|---|---|
| [test-plan.md](./06-qa/000-baseline/test-plan.md) | Phạm vi, chiến lược theo rủi ro, Entry/Exit, 17 Open Questions `OQ-*`, 5 lệch tài liệu `D-01..05`, nhật ký duyệt cổng | ✅ Gate 1 Đã duyệt (`OQ-01..17` chốt `2026-12-12`) |
| [qa-tasks.md](./06-qa/000-baseline/qa-tasks.md) | 8 task `QT-01..08` (chủ dự án: **Lê Quốc Huy**) | ✅ **`8/8` `Done`** (`QT-01..08` hoàn tất `2026-12-26`) |
| [test-data.md](./06-qa/000-baseline/test-data.md) | Bộ dữ liệu `TD-*` (6 vai trò, bàn, thực đơn, kho, voucher, thanh toán, gói cước, AI mock) | ✅ Gate 2 Đã duyệt (`2026-12-06`) |
| [test-cases.md](./06-qa/000-baseline/test-cases.md) | 108 TC (`TC-000-001..108`) từ 108 AC (`P0: 48`, `P1: 38`, `P2: 22`) + ma trận bao phủ `US/AC → TC` + Automation Mapping | ✅ **Gate 3 Đã duyệt toàn bộ (`108/108` `Approved` & `PASS`, `2026-12-26`)** |
| [test-report.md](./06-qa/000-baseline/test-report.md) | Báo cáo kiểm thử Run #1–#5 (Run #5: CI `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò kèm ảnh/log) | ✅ **Run #5 (`2026-12-26`) — Gate 4 Đã xác nhận (`108/108 PASS`, `0` bug mở · Đạt toàn hệ thống)** |

## 3. Ma trận Truy vết End-to-End (100% đồng bộ 5 Tầng)

| User Stage | Mô tả giai đoạn | Personas (`01-po`) | PO Features (`01-po`) | Design Screens (`02-design`) | Business Rules (`03-ba`) | User Stories (`03-ba`) | Tech Modules (`04-tech`) |
|---|---|---|---|---|---|---|---|
| **`STG-01`** | Khám phá, Quét QR, Xác thực & 2FA | `PER-01..06` | `F1.1`, `F6.4`, `F6.5` | `SCR-01..04`, `SCR-06..09`, `SCR-26` | `BR-01` → `BR-04` | `US-001` → `US-004` | `auth`, `user`, `table`, `publicapi` |
| **`STG-02`** | Duyệt thực đơn, AI gợi ý, Đặt món & Gọi hỗ trợ | `PER-01` | `F1.2`–`F1.6` | `SCR-05` | `BR-05` → `BR-08`, `BR-25` → `BR-26`, `BR-29` → `BR-30` | `US-005` → `US-008`, `US-025`, `US-028` | `menu`, `order`, `table`, `ai`, `recommendation`, `publicapi` |
| **`STG-03`** | Tiếp nhận Bếp (KDS) & Giữ/Trừ kho | `PER-03`, `PER-05` | `F2.1`–`F2.6`, `F5.1`–`F5.8` | `SCR-12`, `SCR-18` | `BR-09` → `BR-12`, `BR-32`, `BR-34` → `BR-36` | `US-009` → `US-012`, `US-030`, `US-032` → `US-034` | `kitchen`, `inventory`, `ai`, `notification` |
| **`STG-04`** | Phục vụ tại bàn, Hàng đợi yêu cầu, Gộp bàn & Mang về | `PER-02`, `PER-04`, `PER-05`, `PER-06` | `F4.1`–`F4.5`, `F2.6` | `SCR-11`, `SCR-13`, `SCR-27` | `BR-13` → `BR-15`, `BR-27` → `BR-28`, `BR-34` | `US-013` → `US-015`, `US-026` → `US-027`, `US-032` | `table`, `order`, `ai`, `notification` |
| **`STG-05`** | Thanh toán Tiền mặt / VietQR & Đóng bàn | `PER-01`, `PER-04`, `PER-05` | `F3.1`–`F3.5`, `F6.5` | `SCR-05`, `SCR-11`, `SCR-13`, `SCR-14` | `BR-16` → `BR-19` | `US-016` → `US-019` | `payment`, `promotion`, `table`, `order`, `analytics` |
| **`STG-06`** | Quản trị Thực đơn, Kho, Nhân sự, Thống kê & AI | `PER-05`, `PER-06` | `F5.1`–`F5.8`, `F6.1`–`F6.8` | `SCR-10`, `SCR-15..26`, `SCR-28` | `BR-20` → `BR-24`, `BR-31`–`BR-33`, `BR-35`–`BR-38` | `US-020` → `US-024`, `US-029`–`US-031`, `US-033`–`US-036` | `menu`, `inventory`, `promotion`, `user`, `analytics`, `ai`, `settings`, `subscription` |

---

## 4. Cổng kiểm soát bàn giao (Handoff Readiness Checklist)
- [x] **Gate 1 (`01-po` → `02-design`):** 10 tài liệu thuần tư duy PO (`PER-01..06`, `STG-01..06`, `F1.1..F6.8` — 38 features, kèm `Opportunity Backlog`, `Product Opportunity Canvas` & `Empathy Map`), 0 thuật ngữ code.
- [x] **Gate 2 (`01-po` + `02-design` → `03-ba`):** Đủ Design System (`DESIGN_SYSTEM.md`, `figma-tokens.json`) và 28 màn hình Prototype (`SCR-01..28`) thuần UI/UX.
- [x] **Gate 3 (`03-ba` → `04-tech`):** Đủ PRD theo 6 User Stages (`BR-01..38`) và 36 User Stories (`US-001..36`) phủ 100% mã từ PO & Design, thuần nghiệp vụ.
- [x] **Gate 4 (`04-tech` → `05-specs` / Sinh Code):** Đủ `SYSTEM_DESIGN.md` ánh xạ 1-1 `STG/US/BR/SCR` xuống kiến trúc thực tế (Spring Boot 4.1.4 / Java 25, React 19.2, 39 bảng `V1`–`V1.33`, 12 STOMP topics) và `CONSTITUTION.md` (DoD khớp CI).
- [x] **Gate 5 (`05-specs` → `004–020` đã hoàn tất & Lưu trữ):**
  - **Tính năng đã triển khai (`Nhánh A`, thuần chiều thuận):** `004-table-service-requests`, `005-ai-ordering-and-executive-insights`, `006-ai-operations-suite`, `007-ai-invoice-stock-in`, `008-pro-subscription-paywall`, `009-payos-webhook-and-pro-pricing`, `010-plan-entitlement-and-quota`, `011-ratelimit-qr-and-auth-hardening`, `012-cross-module-format-and-contract-standardization`, `013-scr05-qa-bugfixes`, `014-sequential-promotion-voucher-pricing`, `015-table-board-scale-and-zones`, `016-staff-active-takeaway-detail`, `017-group3-security-hardening`, `018-group4-audit-logs-sessions-polish`, `019-weather-settings-and-map`, `020-auth-token-jti-and-version-revocation` đã hoàn tất mã nguồn, kiểm thử và đóng trạng thái lưu trữ (`Archived`).
  - *Hồ sơ đối chiếu dựng ngược cũ `001`–`003` đã được tách sang [_archive/baseline-demo/](./_archive/baseline-demo/README.md) (`2026-12-20`).*

- [x] **Gate 6 (`03-ba` + `04-tech` → `06-qa` → Bàn giao):** **Đã đóng toàn hệ thống (`2026-12-26`, duyệt bởi Lê Quốc Huy).** **`108/108` TC `Approved` `PASS`** (`48/48 P0` = `100%`, `38/38 P1` = `100%`, `22/22 P2` AI mock = `100%`), `17/17` `OQ-*` đã quyết định, `0` `BUG` Critical/Major mở (`BUG-001..003` đã `Verified`), `QT-01..08` `Done`, CI Run #5 **`434/434` BE + `226/226` FE** + Playwright E2E 6 vai trò (PayOS dùng Mock webhook `OQ-17`; AI `P2` dùng mock gateway).

---

## 5. Sync Changelog (Lịch sử Đồng bộ Ngược có kiểm duyệt)

| Ngày | Spec ID | Các ID / Tài liệu cập nhật | Trạng thái & Người duyệt |
|---|---|---|---|
| `2026-11-22` | `001-customer-self-checkout` *(Archived demo)* | Đề xuất lịch sử `SB-01` → `SB-04` (đã chuyển sang `_archive/baseline-demo/` `2026-12-20`) | 📦 Lưu trữ ngoài luồng |
| `2026-11-22` | `002-customer-table-order` *(Archived demo)* | Đề xuất lịch sử `SB-05` → `SB-07` (đã chuyển sang `_archive/baseline-demo/` `2026-12-20`) | 📦 Lưu trữ ngoài luồng |
| `2026-11-22` | `003-role-based-auth-login` *(Archived demo)* | Đề xuất lịch sử `SB-08` → `SB-10` (đã chuyển sang `_archive/baseline-demo/` `2026-12-20`) | 📦 Lưu trữ ngoài luồng |
| `2026-11-23` | `004`–`007` *(Feature sync status)* | Đồng bộ trạng thái `004` (`Implemented`) & danh mục `004`–`007` trong `KNOWLEDGE_HUB.md` | ✅ Đã đóng `Archived` *(2026-11-26)* |
| `2026-11-23` | `Architecture & Doc Alignment` | Đồng bộ `PROTOTYPE_SCREEN_MAP.md` (`SCR-05/17/19/21/25/26`), `USER_STORIES.md` (`SCR-07/09`), `SYSTEM_DESIGN.md`, `CONSTITUTION.md`, `.agents/` & READMEs sau refactor Modular Monolith (0 cycle, 0 cross-repo) + FSD strict ESLint | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-11-23)* |
| `2026-11-26` | `Audit Hardening (Waves 1–3 · 42 Issues)` | Đồng bộ `SB-11` → `SB-18` (`PROTOTYPE_SCREEN_MAP.md` [`SCR-05/11/13/14/22/25/26`], `PRD_BY_USER_STAGE.md` [`BR-02..05`, `BR-10..11`, `BR-13..14`, `BR-16..19`, `BR-21..22`], `USER_STORIES.md` [`US-002..004`, `US-014`, `US-016..018`, `US-023`], `SYSTEM_DESIGN.md` [`V1.25`, RBAC, locking, PayOS, tax/service charge, infra & CI 347+153 tests]) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-11-26)* |
| `2026-11-26` | `Wave 2 Pre-Release Hardening (34 Issues · W2-1..W2-7)` | Đồng bộ `SB-19` → `SB-24` (`PROTOTYPE_SCREEN_MAP.md` [`SCR-05/11/12/14/15/17/26`], `PRD_BY_USER_STAGE.md` [`BR-02..03`, `BR-05`, `BR-07`, `BR-10..11`, `BR-14`, `BR-16..18`, `BR-27`, `BR-36`], `USER_STORIES.md` [`US-002/005/007/009/016/017/020/034`], `SYSTEM_DESIGN.md` [`V1.26`, multi-device sessions, operating hours, Happy-Hour snapshot, SerialGC/Virtual Threads, PWA/Capacitor, Testcontainers PG16+Redis7 364+160 tests]) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-11-26)* |
| `2026-11-26` | `004`–`007` *(Gate 5 Closure)* | Đóng trạng thái `Archived` cho `004-table-service-requests`, `005-ai-ordering-and-executive-insights`, `006-ai-operations-suite`, `007-ai-invoice-stock-in` (`spec.md` + `tasks.md`) và hoàn tất **Gate 5** trong `KNOWLEDGE_HUB.md` *(001–003 sau đó lưu trữ tại `_archive/baseline-demo/` ngày `2026-12-20`)* | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-11-26)* |
| `2026-11-28` | `008-pro-subscription-paywall` | Đồng bộ `F6.8` (`01-po/journey-features.md`), `BR-37` (`03-ba/PRD_BY_USER_STAGE.md`), `US-035..036` (`03-ba/USER_STORIES.md`) mở lại thao tác Kho/BOM thủ công cho gói `FREE` (giữ khóa `PRO` cho bộ tính năng AI & hạn mức bàn/nhân sự), cập nhật chỉ mục `F6.8`/`SCR-28`/`BR-38`/`US-036`/`V1.27` và đóng trạng thái `Archived` cho `008-pro-subscription-paywall` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-11-28)* |
| `2026-12-02` | `012-cross-module-format-and-contract-standardization` | Đồng bộ `SB-25` → `SB-29`: `DESIGN_SYSTEM.md` (§5.1 quy chuẩn hiển thị & thuật ngữ dùng chung), `SYSTEM_DESIGN.md` (`V1.28`, 16 modules, `JacksonConfig` `+07:00`/`HH:mm`, `PhoneUtils`, `PageResponse<T>` cho 13 endpoint gồm `/subscription/invoices`, `OrderAnalyticsSummaryResponse`, `NotificationPayload.timestamp`, CI **418** BE + **187** FE tests), cập nhật chỉ mục & đóng trạng thái `Archived` cho Spec `012` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-02)* |
| `2026-12-06` | `06-qa/000-baseline` *(Tầng QA mới)* | Thêm Tầng 6 + Gate 6 + skill `qa-test-design`; thêm `TC-*`/`BUG-*`/`QT-*`/`OQ-*` vào `AGENTS.md` & `knowledge-governance.md`. Phát sinh 17 `OQ-*` có thể kéo theo bổ sung AC ở `USER_STORIES.md` (`US-002` ngưỡng khóa tài khoản, `US-003` "quá nhanh", `US-001` giờ mở cửa) và 4 lệch `D-01..D-04` (README ↔ Hub ↔ `USER_STORIES.md`) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-06)* |
| `2026-12-06` | `06-qa/000-baseline` *(Run #1 · Gate 1–4 · `SB-QA-01`)* | Chốt `OQ-01..17` (Gate 1), ngưỡng `TD-INV-02`/Auth/OTP (Gate 2), duyệt Đợt 1 (`37` TC `P0` lúc đầu trong `57` P0 cũ → chuẩn hóa lại thành `37/48` P0 ngày `2026-12-12`), chạy thật CI commit `60869b8` (`418/418` BE + `187/187` FE `PASS` → `31 PASS` / `0 FAIL` / `6 NOT RUN` UI-only, `0 BUG`), xác nhận Gate 4 (*Đạt có điều kiện*) & đồng bộ bảng Tầng 6 | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-06)* |
| `2026-12-07` | `06-qa/000-baseline` *(Run #2 Playwright E2E · Gate 4 · `SB-QA-02`)* | Chạy Playwright E2E `6` TC UI Đợt 1 (`node scripts/qa_e2e_baseline_batch1.js`, commit `60869b8`): `3 PASS` (`TC-000-003/004/015`), `3 FAIL` mở `BUG-001` (Minor: thiếu `VI/EN` trên `SCR-05` v2), `BUG-002` (Major: QR sai chữ ký không khóa đặt món từ đầu), `BUG-003` (Major: thiếu thanh tìm kiếm & nút xóa bộ lọc trên `SCR-05` v2); tổng Đợt 1 `34 PASS / 3 FAIL`, xác nhận Gate 4 (*Không đạt*) bàn giao Dev/BA & đồng bộ Tầng 6 | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-07)* |
| `2026-12-07` | `013-scr05-qa-bugfixes` & `06-qa/000-baseline` *(Run #3 · Gate 4 · `SB-013-01/02` · `SB-QA-03`)* | Đồng bộ `SYSTEM_DESIGN.md` (`?sig=` & `qrValid` ở `/public/tables/{tableCode}/session-state`, CI `421` BE + `191` FE), `USER_STORIES.md` (`US-005` AC3 bỏ từ khóa tìm kiếm trên `SCR-05`), `TC-000-017`, hợp nhất `customer-menu`/`ai-assistant` `v2 → v1`, đóng `BUG-001..003` (`Verified`), Run #3 đạt **`37/37` TC `P0` `Approved` `PASS`** (Gate 4 Run #3 *Đạt*) & đóng `Spec 013` sang `Archived` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-07)* |
| `2026-12-07` | `014-sequential-promotion-voucher-pricing` *(Phương án A · `SB-014-01`)* | Đồng bộ `PRD_BY_USER_STAGE.md` (`BR-16`, `BR-17`) & `USER_STORIES.md` (`US-016` AC 1): tính khuyến mãi tự động trước, kiểm tra điều kiện tối thiểu & tính voucher trên giá trị còn lại sau khuyến mãi (`subtotal` nếu không có khuyến mãi); CI **424** BE + **194** FE tests; đóng `Spec 014` sang `Archived` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-07)* |
| `2026-12-07` | `009`–`011` *(Archive Closure)* & `test-report.md` (`D-05`) | Đóng trạng thái `Archived` cho `009-payos-webhook-and-pro-pricing`, `010-plan-entitlement-and-quota`, `011-ratelimit-qr-and-auth-hardening` trong `KNOWLEDGE_HUB.md` (Tầng 5 + Gate 5) và cập nhật `D-05` đã duyệt/đồng bộ trong `06-qa/000-baseline/test-report.md` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-07)* |
| `2026-12-07` | `015-table-board-scale-and-zones` *(Nhánh A · `SB-015-01..03`)* | Đồng bộ `PROTOTYPE_SCREEN_MAP.md` (`SCR-11`), `USER_STORIES.md` (`US-013` AC 4), `SYSTEM_DESIGN.md` (`V1.29` `tables.area`, `TableBoardResponse.TableItem.area`, CI **426** BE + **197** FE tests) và đóng `Spec 015` sang `Archived` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-07)* |
| `2026-12-08` | `Doc Metrics Alignment` | Đồng bộ `README.md`, `SYSTEM_DESIGN.md`, `KNOWLEDGE_HUB.md` (`16` domain modules, `V1–V1.29`, 7 skills) và loại bỏ các con số đếm test/precache/screenshot hard-code trong tài liệu kiến trúc; cập nhật trạng thái `D-01`..`D-03` trong `06-qa/000-baseline/test-report.md` | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-08)* |
| `2026-12-08` | `Design System v4.0 Sync-Back (Lyly Edition)` | Cập nhật `02-design/DESIGN_SYSTEM.md`, `02-design/figma-tokens.json` và `KNOWLEDGE_HUB.md` từ hệ Evondev v3.0 sang bảng màu QROS 8 màu (`#17482A`, `#C4471A`, `#C3D62F`, `#FBF5E6`, `#FFFFFF`, `#1C2A1B`, `#E8DFC8`, `#55624F`) + Dark Forest (`--qros-forest-ink`), 3 font (`Anton`, `Lobster`, `Montserrat`), bo góc `12/20/28/999`, vùng chạm `≥ 44px`, CTA `52px`, họa tiết nền 12% và đồng bộ với mã nguồn Frontend (`197/197` FE tests) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-08)* |
| `2026-12-08` | `Tech Docs, Rules & Frontend Refactor Clusters 1–5 Sync-Back` | Đồng bộ `SYSTEM_DESIGN.md` (§4 CSS mô-đun & Design System v4.0 `Lyly Edition`), `.agents/rules/frontend-fsd.md`, `AGENTS.md`, `design-system-prototype/SKILL.md`, 2 tài liệu `PRESENTATION_*`, tách stylesheet (`tokens.css`, `auth.css`, `admin-shell.css`, `admin-mobile.css`, `admin-pages.css`, `base.css`) & refactor 5 cụm FSD Frontend (`197/197` FE tests pass) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-08)* |
| `2026-12-12` | `01-po` *(Tuần 1 Syllabus Completion)* | Bổ sung `01-po/opportunity-backlog.md` (4 candidate problems `OPP-01..04` + **Initial Product Opportunity Canvas**) và mở rộng `01-po/source-preparation.md` (**Empathy Map** + **Problem Validation Evidence Log `VAL-01..04`** ghi rõ trạng thái *Discovery dựa trên baseline và quan sát, validation đang thực hiện*) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-12)* |
| `2026-12-12` | `Audit Alignment (PO → Design → BA → QA → Hub)` | Đồng bộ rà soát 12 điểm: tách nhãn giả thuyết/tham chiếu và sửa số học `01-po/`; PO xác nhận phân tầng ưu tiên `P0/P1/P2` (`48/38/22`); nâng chuẩn tương phản WCAG AA `--qros-danger-ink` (`#9A2E0D`, `6.63:1`) & dark `info` (`#93C5FD`, `5.74:1`), đồng bộ `figma-tokens.json`, thêm ma trận 5 trạng thái UI (`02-design/` + `tokens.css`); BA cập nhật `BR-02/03`, chốt `OQ-01/02/05/06/08/09/14` (`B→A`) vào `USER_STORIES.md`; Gate 3 duyệt lại `7` TC (`005/011/022/059/060/068/104`), bổ sung `TC-000-105..108` (`71` TC `Draft` Đợt 2), chạy lại Playwright `TC-000-059` (`PASS`) & đính kèm log CI Run #4 (`426/426` BE + `214/214` FE), thêm `013` vào `KNOWLEDGE_HUB.md` & **chốt Gate 4 Run #4 (`Đạt` Đợt 1)** | ✅ Đã duyệt & xác nhận Gate 4 Run #4 (`Lê Quốc Huy`, `2026-12-12`) |
| `2026-12-13` | `Design System Consolidation (5.1–5.4)` | Hợp nhất hệ Design System QROS xuyên suốt CSS (`tokens.css`), Chart (`chartTheme.js`), `figma-tokens.json`, Figma (`QROS Primitives`/`Semantic`/`Layout`, Text/Effect Styles, 13 Component Sets alpha-aware Light/Dark) và React shared primitives (`DataTable`, `FilterChip`, `SegmentedTabs`, `StatusBadge`, `CheckboxCard` tone `forest`, `StatusModal` 44px close, `SaveButton` `size` prop) | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-13)* |
| `2026-12-20` | `Forward-Pipeline Cleanup & Doc Alignment` | Đợt 1: Ẩn danh hóa email/mật khẩu/số giả trong `02-design/figma/`, sửa WCAG `#60A5FA → #93C5FD` & tham chiếu ngược trong `figma-tokens.json`/`DESIGN_SYSTEM.md`/`PROTOTYPE_SCREEN_MAP.md`, sửa sai lệch `SYSTEM_DESIGN.md` (`20/17/29`, `SerialGC/C1`, `/api/v1/analytics/orders/summary`), bỏ test tĩnh ở `CONSTITUTION.md`, sửa `README.md` (`16` modules, `20/17/29`, `V1–V1.29`). Đợt 2: Gỡ `Nhánh C` khỏi `AGENTS.md`/`.agents/`, chuyển `001–003` sang `_archive/baseline-demo/`, dọn `004–015`. Đợt 3: Đồng bộ `RELEASE_NOTES.md`, `UAT_RESULTS.md`, các hồ sơ bài tập nhóm cũ *(đã gỡ `2026-12-26` theo `SB-OWN-01`)*, `06-qa/000-baseline/` (Run #4 `108` TC / `71` Draft, `BUG-AG-005/007` đã sửa trong code, `BD-01..05` đã duyệt hướng Option A chưa triển khai, bỏ 7 link ảnh đã xóa trong working tree). | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-20)* |
| `2026-12-26` | `016-staff-active-takeaway-detail` *(Nhánh A · Batch B1 · `SB-016-01..02`)* | Đồng bộ `SYSTEM_DESIGN.md` (§7.2 endpoint `GET /api/v1/orders/active-takeaway/{id}`, `STAFF_TAKEAWAY_DETAIL_GET`, guard `TAKEAWAY` + `ACTIVE_STATUSES`, không cache `ORDER_ID_CACHE`, giữ `/orders/{id}` cho `CASHIER+`), cập nhật `KNOWLEDGE_HUB.md` (Tầng 5 + Gate 5 `004–016`); CI **433/433** BE + **219/219** FE + live `REG-B1-01..04` (`22/22` API + Playwright `STAFF`/`CASHIER`/`MANAGER` `PASS`); đóng `Spec 016` sang `Archived`. | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-26)* |
| `2026-12-26` | `06-qa/000-baseline` *(Run #5 · Gate 6 Closure · `SB-QA-04` · `SB-OWN-01`)* | Duyệt Gate 3 Đợt 2 (`108/108` TC `Approved`), thêm IT song song `TC-000-106` trên PostgreSQL 16 (`PostgresFlywayAndDomainIT`), chạy Run #5 (`434/434` BE + `226/226` FE + Playwright E2E 6 vai trò, `0` bug Critical/Major mở, `QT-01..08` `Done`), **đóng `[x]` Gate 6**; thực hiện `SB-OWN-01` Cách A (xóa 3 file bài tập môn học cũ `TEAM_RETROSPECTIVE.md`, `PR_AND_CODE_REVIEW_RECORDS.md`, `PRESENTATION_MASTER_30MIN.md`, thống nhất chủ dự án duy nhất **Lê Quốc Huy**). | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-26)* |
| `2026-12-27` | `Security P0 & Twilio Removal` *(Merged `d136856`)* | Đồng bộ `SYSTEM_DESIGN.md` & `KNOWLEDGE_HUB.md`: nâng Spring Boot `4.1.2 → 4.1.4` (vá `CVE-2026-59414`, `CVE-2026-118028`, `CVE-2026-59273`), nâng `axios` `^1.23.0` + overrides (`es-toolkit`, `terser`, `tar`), thêm `OriginVerificationFilter` (`X-Origin-Verify`) & guard `ProductionSecurityConfigValidator`, và gỡ adapter `sms` / Twilio cùng 2 endpoint `/forgot-password-phone` & `/reset-password-phone` (chỉ giữ khôi phục qua Email Brevo/SMTP). | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-27)* |
| `2026-12-27` | `Group 2 Hardening & Third-Party Cleanup` *(`fix/group2-hardening-cleanup` · `ff9a9a5`)* | Đồng bộ `SYSTEM_DESIGN.md` & `KNOWLEDGE_HUB.md`: gỡ `sockjs-client` chuyển sang **native WebSocket `/ws`** (`wss://`), thêm proxy thời tiết server-side `GET /api/v1/public/weather` (Open-Meteo cache 30 phút), bắt buộc header **`X-Session-Token`** trên 3 endpoint GET phiên bàn (`current-order`, `service-requests`, `self-checkout/{transactionId}`), tự host font `@fontsource/*` & siết CSP (`vercel.json`/`nginx.conf`), sửa dead rate-limit + thêm 8 rule public GET, chặn CSV Formula Injection (`csvUtils.js`), escape HTML email templates & giới hạn DTO AI/collection (`444/444` BE + `233/233` FE + Trivy FE `0`). | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-27)* |
| `2026-12-27` | `017-group3-security-hardening` *(`fix/group3-security-hardening` · `dde5f71`)* | Đồng bộ `SYSTEM_DESIGN.md` & `KNOWLEDGE_HUB.md` (`V1.30`, 38 bảng): Admin TOTP 2FA RFC 6238 (`user_recovery_codes`, 4 endpoint `/api/v1/auth/2fa/*` `ADMIN`, `ProfileTotpSection.jsx`), tắt SMTP fallback ở `prod` (`APP_SMTP_FALLBACK_ENABLED=false`), QR bàn ZXing cục bộ `GET /api/v1/public/tables/code/{tableCode}/qr.png` (`local_qr_*`, `public:table-qr-png` `60/1m`), thay `jjwt@0.11.5` bằng `spring-security-oauth2-jose` (`CVE-2026-142242`), lockout `(email + clientIp)` + trần 25, ghim SHA CI / digest Docker (`USER 101`) & backup AES-256 (`465/465` BE + `237/237` FE + Trivy `0` vuln / `0` misconfig); đóng `Spec 017` sang `Archived`. | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-27)* |
| `2026-12-27` | `018-group4-audit-logs-sessions-polish` *(`feat/group4-audit-logs-sessions-polish` · `7431b28`, `7dcc73e`)* | Đồng bộ `SYSTEM_DESIGN.md` & `KNOWLEDGE_HUB.md` (`V1.31`, 39 bảng, 32 migrations): bảng append-only `security_audit_logs` + `SET search_path = public, pg_temp` cho 4 PL/pgSQL functions, `DomainEvents.SecurityAuditEvent`, `GET /api/v1/security/audit-logs`, quản lý phiên đăng nhập đa thiết bị (`<sessionKey>:meta`, `/api/v1/auth/sessions`, `DELETE /api/v1/security/users/{userId}/sessions`), UI `ProfileSessionsSection.jsx` & `ProfileSecurityAuditSection.jsx` (chuẩn phân trang `24` dòng + `PaginationControls`, đồng bộ `BillingManagement.jsx`), `TokenBlacklistService` `fail-closed` trên luồng ghi/nhạy cảm + alert 60s, JSON `401` trực tiếp (`details: {}`), tối giản `PublicSettingsResponse`, `logoUrl` HTTPS, ẩn `wifiPassword` với `CHEF`, PayOS return/checkout guard & `invoiceGenerator` event listener (`473/473` BE + `242/242` FE); đóng `Spec 018` sang `Archived` *(chờ lệnh merge `master`)*. | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-27)* |
| `2026-12-27` | `019-weather-settings-and-map` *(`feat/weather-settings`)* | Đồng bộ `PROTOTYPE_SCREEN_MAP.md` (`SCR-05`, `SCR-26`), `PRD_BY_USER_STAGE.md` (`BR-22`), `USER_STORIES.md` (`US-024` AC 3), `SYSTEM_DESIGN.md` (`V1.32`, 39 bảng, 33 migrations) & `KNOWLEDGE_HUB.md`: chuyển cấu hình tọa độ & công tắc thời tiết vào `system_settings` (gỡ hardcode `15.8468, 108.1023`, chỉ lộ `showWeatherWidget` trong `PublicSettingsResponse` theo `SEC-13`), 34 tỉnh/thành sau sáp nhập 01/07/2025, `GET /api/v1/settings/geocode` (`ADMIN`, `30/1m`, Photon + Open-Meteo fallback), GPS 3 mức sai số (`>1000m` chặn + toast vàng `km`, `200..1000m` cập nhật + cảnh báo, `<=200m` bình thường; không suy tên tỉnh), `maplibre-gl` vector lazy-load (`vendor-maplibre` loại khỏi SW precache) kèm nút Google Maps & trạng thái lỗi thử lại, xóa `RasterFallbackMap.jsx` + dọn CSP (`vercel.json`, `nginx.conf`) & dọn `frontend/README.md` (`472/472` Surefire + `9/9` Failsafe BE + `249/249` FE); đóng `Spec 019` sang `Archived` *(chờ tạo PR merge `master`)*. | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-27)* |
| `2026-12-31` | `020-auth-token-jti-and-version-revocation` *(`fix/auth-token-jti-and-revocation` · `f6fad29`)* | Đồng bộ `06-qa/018-group4-audit-logs-sessions-polish/test-report.md` (Run #2 `4/4 PASS`, đóng `BUG-004`/`BUG-005` sang `Verified`, chốt **Gate 4 Đạt** kèm `e2e-results-run2.json`), `04-tech/SYSTEM_DESIGN.md` (`V1.33`, 34 migrations, `users.token_version` tăng nguyên tử & đọc DB trực tiếp, claim `jti` + `tv`, `WebSocketSessionRegistry` ngắt WS chọn lọc, nút thu hồi toàn bộ phiên tại `/admin/staffs`), `docs/audit/SEC-11-tenant-isolation.md` (đánh số lại migration dự kiến `V1.33..V1.41+ → V1.34..V1.42+`), `KNOWLEDGE_HUB.md` (Tầng 4/5, Gate 4/5) & chuyển `Spec 020` sang `Archived` (`504/504` BE + `252/252` FE + QA `017` `6/6` + QA `018` `4/4`). | ✅ Đã duyệt bởi Lê Quốc Huy *(2026-12-31)* |
