# Kịch Bản Thuyết Trình Tổng Quát Dự Án QROS (Sườn Chuẩn 18 Slide · 6 Gates)

> **Hành trình từ Ý tưởng Sản phẩm đến Kiểm chứng Toàn diện bằng Vibe Coding có kiểm soát**  
> **Dự án:** **QROS** — *Smart QR Order & Restaurant Operating System* (Mốc phát hành `v1.2.0` · **Alpha Team**, 10 thành viên)  
> **Thời lượng:** **~19–21 phút** trình bày & demo chính (`17p30` cho Slide `1–17` + `2–3p` Live Demo ở Slide `18`, phần Q&A còn lại nằm gọn trong khung `30 phút`)  
> **Mạch trình bày (khớp 100% [KNOWLEDGE_HUB.md](./knowledge/KNOWLEDGE_HUB.md)):**  
> `Mở đầu (1–2)` → `PO · Gate 1 (3)` → `Design · Gate 2 (4)` → `BA · Gate 3 (5–6)` → `SE · Gate 4 (7–8)` → `Vibe Coding / SDD · Gate 5 (9–14)` → `QA · Gate 6 (15–16)` → `Kết & Live Demo (17–18)`

---

## 1. Bảng điều phối 18 Slide & Phân công 10 thành viên

| Slide | Nội dung chính | Cổng (`KNOWLEDGE_HUB.md`) | Thời lượng | Người phụ trách |
|---|---|---|---|---|
| **1** | **Bìa + câu hỏi mở:** *"Vì sao nhiều quán lắp QR Order rồi vẫn quay lại ghi giấy?"* | Mở đầu | `0:45` | **Phan Hữu Khôi Nguyên** |
| **2** | **QROS trong 1 trang + sơ đồ `Gate 1 → 6`** (`6 vai trò` · `28 màn hình` · `38 tính năng` · `37 bảng DB`) | Mở đầu | `1:15` | **Phan Hữu Khôi Nguyên** |
| **3** | **PO:** nỗi đau, `6` persona minh họa, mô hình `FREE / PRO` *(ghi rõ chưa có baseline thực địa)* | **`Gate 1`** (`01-po → 02-design`) | `1:00` | **Nguyễn Thị Thanh Thảo** |
| **4** | **Design:** hệ màu `v4.0 Lyly Edition`, `Anton / Lobster / Montserrat`, `5` trạng thái UI | **`Gate 2`** (`01-po + 02-design → 03-ba`) | `1:00` | **Nguyễn Thị Linh Chi** |
| **5** | **BA:** `38 BR`, `36 US` (`108 AC`), ma trận truy vết `0%` mồ côi | **`Gate 3`** (`03-ba → 04-tech`) | `1:00` | **Lê Thị Mỹ Duyên** |
| **6** | **Ví dụ ưu đãi nối tiếp (`TC-000-059`):** `278.000 → −27.800 → −245.196 → 5.004 VND` *(cầu nối sang QA)* | **`Gate 3` → `QA`** | `1:00` | **Trần Thu Phương** |
| **7** | **SE:** 1 sơ đồ duy nhất (Modular Monolith + FSD, `37` bảng, `12` topics, bảo mật & tích hợp) | **`Gate 4`** (`04-tech → 05-specs`) | `1:00` | **Nguyễn Tấn Duy** |
| **8** | **Triển khai Production:** Vercel (`app.wqros.app`) · Render (`api.wqros.app`) · Cloudflare DNS/Proxy & CI/CD | **`Gate 4`** (Deploy & Infra) | `1:00` | **Phan Hữu Khôi Nguyên** |
| **9** | **Khi "prompt bừa" với AI:** quên rule, phá module, docs chết | **`Gate 5`** (Đặt vấn đề) | `0:45` | **Đoàn Nguyên Bảo** |
| **10** | **Bộ não chung + Input Gate:** `AGENTS.md`, `4` rules, `7` skills, thiếu `US/BR/SCR` là AI phải dừng | **`Gate 5`** (Mảnh ghép 1) | `1:00` | **Đoàn Nguyên Bảo** |
| **11** | **SDD 2 nhánh (`Nhánh A / B`) + chuỗi 5 bước** *(thuần chiều thuận)* | **`Gate 5`** (Mảnh ghép 2) | `1:15` | **Lê Quốc Huy** |
| **12** | **Human-in-the-loop + hàng rào tự động:** `Change Proposal`, ArchUnit `11` luật, Testcontainers, ESLint FSD | **`Gate 5`** (Mảnh ghép 3) | `1:15` | **Lê Quốc Huy** |
| **13** | **Case study:** `Spec 014` & công thức ưu đãi nối tiếp đồng bộ hai đầu | **`Gate 5`** (Thực chiến) | `1:00` | **Lê Quốc Huy** |
| **14** | **AI sai ở đâu, người chặn thế nào** *(slide trọng tâm)* | **`Gate 5`** (Kiểm soát) | `1:15` | **Huỳnh Lưu Ly** |
| **15** | **QA đọc chiều thuận:** `108 TC` (`P0: 48 / P1: 38 / P2: 22`), **`QA-G1..QA-G4`** | **`Gate 6`** (Quy trình) | `0:45` | **Đào Duy Nhật** |
| **16** | **Kết quả & khoảng trống:** `BUG-001..003`, `37/37` `P0` `PASS`, `426` BE + `214` FE, `71` TC Đợt 2 `Draft` | **`Gate 6`** (Bằng chứng) | `1:15` | **Đào Duy Nhật** |
| **17** | **Bài học, định hướng & sẵn sàng Production (`v1.2.0` / `UAT-13`)** | Tổng kết | `1:00` | **Phan Hữu Khôi Nguyên** |
| **18** | **Live Demo (`2–3p`) + Q&A:** Khách → Quản lý bàn → Bếp KDS → Thanh toán VietQR | Demo & Q&A | `2:00–3:00` + Q&A | **Cả nhóm (10 thành viên)** |

> **Quy ước tránh nhầm số cổng:** **`Gate 1..6`** là 6 cổng bàn giao liên tầng trong [KNOWLEDGE_HUB.md](./knowledge/KNOWLEDGE_HUB.md); **`QA-G1..QA-G4`** là 4 cổng người duyệt nội bộ bên trong Tầng 6 QA (`test-plan`, `test-data`, `test-cases`, `test-report`).

---

## 2. Phân vai theo `Gate 1 → 6` cho 10 thành viên

| Thành viên | Vai trò trong `Gate 1 → 6` | Slide trình bày | Phần Demo / Q&A |
|---|---|---|---|
| **Phan Hữu Khôi Nguyên** | Tổng quan sản phẩm, Tài liệu, Triển khai `v1.2.0` & Điều phối | `1, 2, 8, 17` | Điều phối chuyển cảnh, mở `app.wqros.app` (`UAT-13`) |
| **Nguyễn Thị Thanh Thảo** | `Gate 1` — Product Owner (`01-po/`) | `3` | Q&A Sản phẩm / Giá trị / Pilot (`VAL-01..04`) |
| **Huỳnh Lưu Ly** | `Gate 2` — Design System (`v4.0`) & `Gate 5` Review kiểm soát AI | `14` | Q&A Design System / Kiểm soát chất lượng AI |
| **Nguyễn Thị Linh Chi** | `Gate 2` — UI/UX & Prototype (`SCR-01..28`) | `4` | Demo Khách hàng (`SCR-05`) · Q&A UX |
| **Lê Thị Mỹ Duyên** | `Gate 3` — BA PRD (`BR-01..38`, Ma trận truy vết) | `5` | Q&A Nghiệp vụ / Quy tắc `BR-*` |
| **Trần Thu Phương** | `Gate 3` — BA User Stories (`US-001..036`, `108 AC`) | `6` | Q&A User Story / Tiêu chí nghiệm thu / `TC-000-059` |
| **Nguyễn Tấn Duy** | `Gate 4` — Backend & System Design (`04-tech/`) | `7` | Demo Bếp KDS (`SCR-12`) · Q&A Kiến trúc / BE |
| **Đoàn Nguyên Bảo** | `Gate 5` — Frontend FSD & Bối cảnh AI Harness | `9, 10` | Demo Quản lý bàn (`SCR-11`) · Q&A FE / Realtime |
| **Lê Quốc Huy** | `Gate 5` — Tech Lead, SDD (`05-specs/`), Bảo mật & ArchUnit | `11, 12, 13` | Demo Thanh toán VietQR (`SCR-11`) · Q&A SDD / Bảo mật |
| **Đào Duy Nhật** | `Gate 6` — QA (`06-qa/`, `QA-G1..G4`, E2E & khoảng trống) | `15, 16` | Q&A Kết quả test / Khoảng trống Đợt 2 |

---

## 3. Nội dung chi tiết từng Slide

### Mở đầu

#### Slide 1 — Bìa + Câu hỏi mở
- **Tiêu đề:** **QROS** — *Smart QR Order & Restaurant Operating System* (`v1.2.0` · Alpha Team).
- **Câu hỏi mở:** *"Vì sao nhiều quán lắp QR Order rồi vẫn quay lại ghi giấy?"*
- **Câu trả lời ngắn:** Vì nhiều giải pháp chỉ dừng ở menu ảnh tĩnh — thiếu kết nối thời gian thực với Bếp KDS, Kho BOM, Gộp bàn và Đối soát Thanh toán.
- **Visual:** Ảnh [tc-000-001-scr05-menu.png](../artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png) (`SCR-05`) cạnh [deployed-v1.2.0-tables.png](../artifacts/qa-e2e/000-baseline/deployed-v1.2.0-tables.png) (`SCR-11`).

#### Slide 2 — QROS trong 1 trang + Chuỗi `Gate 1 → 6`
- **4 con số lớn:** **`6`** vai trò (`PER-01..06`) · **`28`** màn hình (`SCR-01..28`) · **`38`** tính năng (`F1.1..F6.8`) · **`37`** bảng DB (`V1–V1.29`).
- **Sơ đồ 6 Gates thuần chiều thuận:**

```mermaid
flowchart LR
    PO["1. PO<br/>01-po/"] -->|"Gate 1"| DES["2. Design<br/>02-design/"]
    DES -->|"Gate 2"| BA["3. BA<br/>03-ba/"]
    BA -->|"Gate 3"| SE["4. SE<br/>04-tech/"]
    SE -->|"Gate 4"| SDD["5. Vibe Coding / SDD<br/>05-specs/"]
    SDD -->|"Gate 5 (Archived)"| QA["6. QA<br/>06-qa/ (QA-G1..G4)"]
    QA -->|"Gate 6"| DONE["Bàn giao<br/>(Đạt Đợt 1)"]
    SDD -.->|"Change Proposal (có duyệt)"| DES & BA & SE
```

- *Speaker note:* Trình bày đi theo đúng trục `PO → Design → BA → SE → Vibe Coding → QA`, trong đó phần **Vibe Coding (`Slide 9–14`)** là trọng tâm chiếm ~`37%` thời lượng thuyết trình (`6:30` / `17:30` cho Slide `1–17`).

---

### Chuỗi tài liệu

#### Slide 3 — `Gate 1` · Product Owner (`01-po/`)
- **Nỗi đau 4 điểm chạm** giờ cao điểm (`11h30–13h30`, `18h30–20h30`): Thực khách chờ gọi món/tính tiền · Phục vụ rối khi ghép bàn · Bếp sót phiếu/thiếu cảnh báo `> 20p` · Thu ngân/Chủ quán đối soát chuyển khoản & kiểm kho thủ công.
- **`6` Personas minh họa (`PER-01..06`):** Khách (`Public guest`), Phục vụ (`STAFF`), Bếp (`CHEF`), Thu ngân (`CASHIER`), Quản lý (`MANAGER`), Chủ quán (`ADMIN`).
- **Mô hình SaaS 2 tầng (`F6.8`):** **`FREE`** (bán hàng lõi, KDS, thanh toán, Kho/BOM thủ công; giới hạn 10 bàn & 5 nhân sự) ↔ **`PRO`** (dùng thử 14 ngày 1 lần, nâng cấp VietQR, mở khóa AI & không giới hạn quy mô).
- **Minh bạch số liệu:** **Chưa có số liệu baseline định lượng hay biên bản phỏng vấn thực địa**; các chỉ số `VAL-01..04` và mục tiêu Bắc Đẩu `PTJR ≥ 95%` sẽ được đo qua pilot tại quán thật.
- *Tài liệu chi tiết:* [PRESENTATION_PO.md](./PRESENTATION_PO.md) · [source-preparation.md](./knowledge/01-po/source-preparation.md) · [roadmap.md](./knowledge/01-po/roadmap.md) *(Lộ trình 4 giai đoạn: MVP → Operational Hardening → AI & Multi-Platform → Enterprise)*.

#### Slide 4 — `Gate 2` · UI/UX Design (`02-design/`)
- **Visual duy nhất:** 1 màn hình/board thể hiện đồng thời bảng màu **`QROS v4.0 (Lyly Edition)`**, bộ 3 font và 5 trạng thái UI.
- **Bảng màu 8 token + Dark Forest (WCAG 2.1 AA):** Xanh Rừng `#17482A` · Cam Đỏ `#C4471A` · Xanh Chanh `#C3D62F` · Kem `#FBF5E6` · Trắng `#FFFFFF` · Mực Rêu `#1C2A1B` · Viền Kem `#E8DFC8` · Chữ Phụ `#55624F` (+ Dark Forest `#102016`/`#162A1D`, `--qros-danger-ink` `#9A2E0D` `6.63:1`, Dark `info` `#93C5FD` `5.74:1`, họa tiết nền `12%` Light / `14%` Dark).
- **Typography & chuẩn chạm:** **`Anton`** (`400`, Hero `40–56px`, không faux-bold) · **`Lobster`** (`400`, phụ đề/chip) · **`Montserrat`** (`tabular-nums`, tiền `VND`, ngày `dd/MM/yyyy`, giờ `24h +07:00`, song ngữ `VI/EN`); chạm `≥ 44px`, CTA `52px`.
- **`5` trạng thái UI bắt buộc:** **Loading · Empty · Error & Validation · Offline / Live Sync · Success / Populated**.
- *Tài liệu chi tiết:* [PRESENTATION_DESIGN_SYSTEM.md](./PRESENTATION_DESIGN_SYSTEM.md) · [DESIGN_SYSTEM.md](./knowledge/02-design/DESIGN_SYSTEM.md) · [figma-tokens.json](./knowledge/02-design/figma-tokens.json) · [PROTOTYPE_SCREEN_MAP.md](./knowledge/02-design/PROTOTYPE_SCREEN_MAP.md).

#### Slide 5 — `Gate 3` · Business Analyst (`03-ba/`)
- **3 con số chốt:** **`38 BR`** (`BR-01..38` chia theo `STG-01..06`) · **`36 US`** (`US-001..036`, `P0: 13 / P1: 15 / P2: 8`) · **`108 AC`** (`Given/When/Then`).
- **Ranh giới ngôn ngữ sạch:** BA đọc đầu vào kép `01-po/ + 02-design/`, viết **thuần nghiệp vụ** — không đưa tên bảng SQL, HTTP status hay endpoint vào tài liệu BA.
- **Ma trận truy vết `0%` tính năng mồ côi:** `F1.1..F6.8 → SCR-01..28 → BR-01..38 → US-001..036 → TC-000-001..108` ([KNOWLEDGE_HUB.md](./knowledge/KNOWLEDGE_HUB.md)).
- *Speaker note:* Điểm nhấn phân nhóm `BR-01..38`: `STG-01` (`BR-01..04`) · `STG-02` (`BR-05..08, 25..26, 29..30`) · `STG-03` (`BR-09..12, 32, 34..36`) · `STG-04` (`BR-13..15, 27..28, 34`) · `STG-05` (`BR-16..19`) · `STG-06` (`BR-20..24, 31..33, 35..38`). Tài liệu chi tiết: [PRESENTATION_PRD_USER_STORIES.md](./PRESENTATION_PRD_USER_STORIES.md) · [PRD_BY_USER_STAGE.md](./knowledge/03-ba/PRD_BY_USER_STAGE.md) · [USER_STORIES.md](./knowledge/03-ba/USER_STORIES.md).

#### Slide 6 — Ví dụ ưu đãi nối tiếp (`TC-000-059`) — Cầu nối sang QA
- **Quy tắc (`BR-16`, `BR-17` · `US-016`):** Khuyến mãi tự động tính trước trên *Tạm tính*; điều kiện tối thiểu & mức giảm Voucher tính trên **giá trị còn lại sau khuyến mãi** (nếu không có khuyến mãi thì tính trên *Tạm tính*).
- **Chuỗi số thực tế từ Playwright `TC-000-059` (`2026-12-12`, `0%` phí DV & `0%` VAT):**
  - Tạm tính: **`278.000 VND`**
  - Khuyến mãi `10%`: **`−27.800 VND`** → còn **`250.200 VND`**
  - Voucher `CUCKIT (98%)`: **`−245.196 VND`**
  - **Khách thanh toán:** **`5.004 VND`** *(tránh lỗi tụt về `0 VND` như cách cộng dồn cũ)*
- **Bằng chứng E2E:** [tc-000-059-cash-tab.png](../artifacts/qa-e2e/000-baseline/tc-000-059-cash-tab.png) · [tc-000-059-vietqr-tab.png](../artifacts/qa-e2e/000-baseline/tc-000-059-vietqr-tab.png) · [tc-000-059-result.json](../artifacts/qa-e2e/000-baseline/tc-000-059-result.json).
- *Speaker note:* Ví dụ minh họa trong `Spec 014` (`557.000 → −55.700 → −451.170 → 50.130 VND`) cũng giả định `0%` phí DV & `0%` VAT; khi đưa lên slide, **`TC-000-059`** thuyết phục hơn vì có ảnh Playwright và file JSON kiểm chứng thật.

#### Slide 7 — `Gate 4` · System Engineering (`04-tech/`)
- **1 sơ đồ kiến trúc duy nhất:**
  - **Backend Modular Monolith:** Spring Boot `4.1.2` / Java `25` LTS (`Virtual Threads`), **`16` domain modules** + `core` + `infrastructure` (`mail/sms/storage`) + `shared`, giao tiếp đồng bộ qua `*Port`, bất đồng bộ qua `DomainEvents`, cấm cross-repository, **zero cycles**.
  - **Frontend FSD:** React `19.2` / Vite `7` / Tailwind v4 (PWA + Capacitor `8.6`), import 1 chiều `app → pages → widgets [2] → features [20] → entities [17] → shared` (**`29` routes**).
  - **Dữ liệu & Realtime:** PostgreSQL `16+` (**`37` bảng**, **`30` migrations `V1–V1.29`**, `ddl-auto: validate`), Redis `7` (Prod) / Caffeine (Dev), **`12` STOMP/SockJS topics** (`5` public + `7` protected).
  - **Bảo mật & Tích hợp ngoài:** HMAC QR (`?sig=`/`qrValid`), JWT + Refresh Cookie (tối đa 10 thiết bị, phát hiện tái sử dụng token), 2FA OTP Redis Lua, `@RequiresPlanFeature`, Gemini AI, PayOS VietQR (webhook + fallback polling), Cloudinary, Brevo, Twilio.
- *Tài liệu chi tiết:* [SYSTEM_DESIGN.md](./knowledge/04-tech/SYSTEM_DESIGN.md) · [CONSTITUTION.md](./knowledge/05-specs/CONSTITUTION.md).

#### Slide 8 — Triển khai Production: `Vercel` · `Render` · `Cloudflare`
- **Kiến trúc custom domain & DNS trên Cloudflare (`wqros.app`):**
  - **`wqros.app` & `app.wqros.app`** → `CNAME` → `c173c216f1f8500f.vercel-dns-017.com` (**`DNS only`** — Vercel tự quản lý edge/SSL).
  - **`api.wqros.app`** → `CNAME` → `wqros-backend.onrender.com` (**`Proxied`** — đi qua Cloudflare proxy/TLS trước Render).
- **Tầng Frontend (Vercel · [vercel.json](../frontend/vercel.json)):** Vite `dist/` (Node `22`), `VITE_API_URL=""` + rewrite `/api/v1/*` & `/ws` sang `https://api.wqros.app` (cùng origin cho REST), `VITE_WS_URL="https://api.wqros.app/ws"` (Capacitor `.env.capacitor` trỏ thẳng `api.wqros.app`), header bảo mật CSP / `X-Frame-Options` / `/sw.js` `no-store`.
- **Tầng Backend & Dữ liệu (Render · [render.yaml](../render.yaml) · [Dockerfile](../Dockerfile)):** Docker multi-stage Java `25` non-root (`spring`), tối ưu RAM `512 MiB` (`-XX:+UseSerialGC`, `-XX:TieredStopAtLevel=1`), health check `/actuator/health/liveness`, đi kèm `qros-db` (PostgreSQL) & `qros-redis` (`allkeys-lru`), `autoDeploy` nhánh `master` & CI/CD GitHub Actions (`.github/workflows/ci.yml` → GHCR).
- **Điểm cần lưu ý vận hành (rà soát thực tế):** Kiểm tra biến `APP_TRUST_CLOUDFLARE_HEADER=true` trên Render khi bật `Proxied` (`ClientAddressResolver.java`), bổ sung `https://app.wqros.app` & `https://wqros.app` vào `APP_CORS_ALLOWED_ORIGINS` / `APP_FRONTEND_BASE_URL` trong `render.yaml`, và giữ Cloudflare SSL ở `Full (strict)`.
- *Tài liệu chi tiết:* [DEPLOYMENT_PRODUCTION.md](./DEPLOYMENT_PRODUCTION.md).

---

### Trọng tâm Vibe Coding — `Gate 5`

#### Slide 9 — Khi "prompt bừa" với AI
- **3 vấn đề thực tế khi QROS lớn lên với 6 vai trò:**
  1. **Quên rule giữa các phiên:** AI mất ngữ cảnh, sửa luồng sau làm lệch luồng trước.
  2. **Phá ranh giới kiến trúc & *AI Slop*:** Gọi chéo module, mỗi màn hình một kiểu màu, thiếu trạng thái rỗng/lỗi/mất mạng.
  3. **Docs chết & ảo giác *"đã xong"*:** Code đi một đường, tài liệu đứng yên một nẻo.
- *Thông điệp chuyển:* Muốn đi nhanh mà không vỡ dự án, phải đặt AI vào **bộ khung kiểm soát (Harness)**.

#### Slide 10 — Bộ não chung + Input Gate
- **Bộ não chung ([AGENTS.md](../AGENTS.md) + [docs/knowledge/](./knowledge/KNOWLEDGE_HUB.md)):**
  - **`4` rule files** trong `.agents/rules/`: `knowledge-governance.md` (`always_on`) + 3 scoped rules (`backend-core-patterns`, `ai-module-rules`, `frontend-fsd`).
  - **`7` Skills theo đúng vai:** `po-product-discovery`, `design-system-prototype`, `ba-prd`, `ba-user-story`, `se-system-design`, `sdd-coding-sync`, `qa-test-design`.
- **Input Gate chống tự bịa:** Tầng sau bắt buộc đọc đủ đầu vào của tầng trước; **thiếu `US-*`/`BR-*`/`SCR-*` thì AI phải dừng lại hỏi**, tuyệt đối cấm tự bịa Acceptance Criteria.

#### Slide 11 — SDD 2 nhánh + Chuỗi 5 bước
- **2 nhánh thuần chiều thuận (`sdd-coding-sync`):**
  - **`Nhánh A` (Full SDD):** Bắt buộc cho tính năng mới & vùng nhạy cảm (*auth, thanh toán/webhook, RBAC, kho/locking, idempotency, DB migration, API contract*).
  - **`Nhánh B` (Fast Track):** Chỉ cho bugfix nhỏ / refactor nội bộ không đổi `BR-*`/API/DB.
  - *(Chú thích minh bạch: nhóm đã gỡ hoàn toàn nhánh dựng ngược cũ và tách 3 hồ sơ demo `001–003` sang [_archive/baseline-demo/](./knowledge/_archive/baseline-demo/README.md) để giữ chuỗi chính thuần `Gate 1 → 6`.)*
- **Chuỗi 5 bước trong 1 phiên:** `Specify` → `Plan` *(chỉ đọc & thiết kế, dừng chờ duyệt)* → `Tasks` → `Implement` → **`Review & Align`** (đóng `Archived` sau khi người duyệt).
- *Kết quả:* Toàn bộ `Spec 004 → 015` đã triển khai và đóng `Archived`.

#### Slide 12 — Human-in-the-loop + Hàng rào tự động
- **Human-in-the-loop (`Change Proposal`):** AI **tuyệt đối không tự ghi đè** `01-po..04-tech` hay `KNOWLEDGE_HUB.md`; mọi thay đổi ID/hợp đồng phải xuất **`Change Proposal`**, người duyệt xong mới ghi kèm 1 dòng `Sync Changelog`.
- **Hàng rào tự động *(không tin lời AI)*:**
  - **Backend (`mvn verify`):** **`ArchUnit` (`11` luật)**, `Spotless`, `HibernateEntityMetadataTest`, `BackendMessageLanguageTest` (100% tiếng Anh), **`Testcontainers`** (`PostgreSQL 16` + `Redis 7` thật).
  - **Frontend & E2E:** `ESLint 9` FSD strict, `node:test`, `Vite + PWA build`, `npm run check` (`scripts/run_checks.sh`) và **Playwright E2E**.

#### Slide 13 — Case study: `Spec 014` (Ưu đãi nối tiếp đồng bộ hai đầu)
- **Bối cảnh (`Nhánh A`):** Khách áp đồng thời khuyến mãi tự động `10%` và voucher `90%` bị tính trên tạm tính thay vì giá sau khuyến mãi → đơn tụt về `0 VND`.
- **Xử lý theo SDD ([014-sequential-promotion-voucher-pricing/spec.md](./knowledge/05-specs/014-sequential-promotion-voucher-pricing/spec.md)):**
  - `Specify/Plan/Tasks` khóa rõ công thức ở cả 4 service Backend (`OrderPricingService`...) và giao diện tự thanh toán Frontend (`selfCheckout`).
  - Phối hợp kiểm chứng: unit test hai đầu + Playwright E2E `TC-000-059` (`278.000 → 5.004 VND`).
  - `Change Proposal` (`SB-014-01`) được duyệt để cập nhật `BR-16`, `BR-17`, `US-016` và đóng `Spec 014` sang `Archived`.
- *Speaker note:* Có thể nhắc thêm 1 câu về ví dụ `Nhánh B`: refactor hợp nhất `customer-menu` (`v2 → v1`) được ESLint FSD & unit test source-text khóa chặt hợp đồng `useCustomerSelfCheckout` / `CurrentOrderBanner`.

#### Slide 14 — AI sai ở đâu, người chặn thế nào
> **Slide mạnh nhất:** Thành thật chỉ ra lỗi AI có thật trong lịch sử dự án thay vì chỉ khen quy trình.

| Lỗi AI thực tế đã xảy ra | Vì sao sai / Rủi ro | Người phát hiện & chặn thế nào |
|---|---|---|
| **Sai đường dẫn tương đối (`test-plan.md`, `2026-12-06`)** | AI sinh `test-cases.md` chứa 3 link `././03-ba/...` và `././02-design/...` (không đi lên 2 cấp) → 3 broken links | Lê Quốc Huy rà soát, sửa thành `../../` và kiểm tra tự động về `0` broken links |
| **Quên nối bàn giao QA (`test-plan.md`, `2026-12-06`)** | Thêm `qa-test-design` và sửa `AGENTS.md`/`KNOWLEDGE_HUB.md`, nhưng quên nối bước chuyển giao trong `sdd-coding-sync/SKILL.md` | Lê Quốc Huy yêu cầu bổ sung bàn giao QA & điều kiện `QA-G4` vào `SKILL.md` và `tasks.template.md` |
| **Giữ số liệu cũ / giả & nhánh dựng ngược (`KNOWLEDGE_HUB.md`, `2026-12-20`)** | AI còn để số liệu ước lượng chưa kiểm chứng ở `01-po/`, hard-code số đếm ở tài liệu kiến trúc và trộn nhánh dựng ngược / `001–003` vào chuỗi chính | Nhóm rà soát toàn repo, gỡ số giả (thay `[chưa có dữ liệu]`), gỡ nhánh dựng ngược cũ, tách `001–003` sang `_archive/baseline-demo/` |
| **Rủi ro kiểm duyệt cổng (`test-plan.md` mục 9)** | AI không được phép tự điền tên người duyệt hay giữ `PASS` cho TC đã bị chỉnh nội dung sau khi `Approved` | Khóa quy tắc **người thật ký cổng**; `7` TC thay đổi sau rà soát `OQ`/`D-*` (`005/011/022/059/060/068/104`) đều được duyệt lại & chạy lại (`Run #4`, `2026-12-12`) |

- *Nguồn đối chiếu:* [test-plan.md (mục 9 & mục 10)](./knowledge/06-qa/000-baseline/test-plan.md#L95-L112) · [KNOWLEDGE_HUB.md (Sync Changelog)](./knowledge/KNOWLEDGE_HUB.md#L145-L172).

---

### QA (`Gate 6`) & Kết

#### Slide 15 — QA đọc chiều thuận (`06-qa/`)
- **Nguyên tắc chống tự bịa:** **`108` Test Cases** (`TC-000-001..108`) sinh trực tiếp từ `US-*`/`BR-*`/`SCR-*` — **không sinh từ code**.
- **Phân tầng rủi ro:** `P0: 48` · `P1: 38` · `P2: 22` (bao phủ `108/108 AC`).
- **4 cổng người duyệt nội bộ QA (`QA-G1..QA-G4`):** `QA-G1` Test Plan & `OQ-01..17` → `QA-G2` Test Data → `QA-G3` Test Cases *(chỉ TC `Approved` mới chạy)* → `QA-G4` Test Report.

#### Slide 16 — Kết quả Đợt 1 & Khoảng trống minh bạch
- **Tiến trình `Run #1 → Run #4` (`2026-12-06` → `2026-12-12`):**
  - `Run #2` (Playwright E2E) bắt **`BUG-001..003`** trên `SCR-05` → sửa qua [Spec 013](./knowledge/05-specs/013-scr05-qa-bugfixes/spec.md) → đóng `Verified` ở `Run #3`.
  - **`Run #4` (Đạt Đợt 1):** **`37/37` TC `P0` `Approved` `PASS`** (`0` bug mở trong Đợt 1), kèm log CI **`426/426` Backend** (`418` Surefire + `8` Testcontainers PG16/Redis7) + **`214/214` Frontend** + Playwright `TC-000-059`.
- **Khoảng trống chưa đóng (trình bày thẳng trước hội đồng):**
  - **`71` TC Đợt 2** (`11` `P0` + `38` `P1` + `22` `P2`) vẫn ở trạng thái **`Draft` / `NOT RUN`**.
  - **Chưa test live PayOS sandbox** (`UAT-11`) & thiếu DB seed món có topping thật.
  - **`BD-01..05`** (nổi bật `BUG-FE-026`: quyền xem đơn Mang về của `STAFF` trả `403`) đã duyệt hướng `Option A`, **chưa triển khai code**. *(Riêng `BUG-AG-005` & `BUG-AG-007` đã sửa trong code ở `Batch C1/C2`.)*
- *Nguồn:* [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) · [UAT_RESULTS.md](./UAT_RESULTS.md).

#### Slide 17 — Bài học, Định hướng & Sẵn sàng Production
- **4 bài học cốt lõi về Vibe Coding:**
  1. Context chuẩn & tách sạch ngôn ngữ 6 tầng quyết định chất lượng đầu ra của AI.
  2. Spec nhỏ + Plan rõ trước khi sửa giúp AI không đi lạc ở vùng nhạy cảm.
  3. Compiler, ArchUnit & Test thật đáng tin hơn câu *"đã xong"* của AI.
  4. Tài liệu chỉ sống khi gắn `Change Proposal` có người duyệt vào cuối mỗi task.
- **Trạng thái Production (`v1.2.0` · `UAT-13` `2026-12-17`):** Smoke-test live đạt `PASS` (`0` lỗi HTTP `>= 400`, `0` console error); tên miền custom đã cấu hình trên **Cloudflare + Vercel (`app.wqros.app`, `wqros.app`) + Render (`api.wqros.app`)** — xem [DEPLOYMENT_PRODUCTION.md](./DEPLOYMENT_PRODUCTION.md).
- **Định hướng tiếp theo:** Khép `71` TC Đợt 2 & PayOS sandbox · triển khai code `BD-01..05` · chạy pilot thực địa đo `VAL-01..04` / `PTJR` · mở rộng Phase 4 Enterprise (đa chi nhánh, e-Invoice, in nhiệt ESC/POS bản mobile, dự báo nhập hàng).
- *Nguồn:* [TEAM_RETROSPECTIVE.md](./TEAM_RETROSPECTIVE.md) · [PRODUCT_VALUE_ASSESSMENT.md](./PRODUCT_VALUE_ASSESSMENT.md) · [RELEASE_NOTES.md](../RELEASE_NOTES.md).

#### Slide 18 — Live Demo (`2–3p`) + Q&A
1. **Điều phối & mở bản deployed `app.wqros.app` (`v1.2.0`):** **Phan Hữu Khôi Nguyên**
2. **Khách hàng (`SCR-05`):** **Nguyễn Thị Linh Chi** — Quét QR bàn `08` → chọn món/tùy chọn → gửi đơn.
3. **Quản lý bàn (`SCR-11`):** **Đoàn Nguyên Bảo** — Nhận đơn realtime, xem sơ đồ bàn phân khu.
4. **Bếp KDS (`SCR-12`):** **Nguyễn Tấn Duy** — Nhận nấu → hoàn tất món (cập nhật trạng thái realtime).
5. **Thanh toán VietQR (`SCR-11`):** **Lê Quốc Huy** — Áp khuyến mãi + voucher nối tiếp, tạo QR đối soát.
6. **Q&A theo chuyên môn:** Sản phẩm/Pilot (**Thanh Thảo**) · Design/Kiểm soát AI (**Lưu Ly**, **Linh Chi**) · Nghiệp vụ/Truy vết (**Mỹ Duyên**, **Thu Phương**) · Kiến trúc/SDD/Bảo mật (**Quốc Huy**, **Tấn Duy**, **Nguyên Bảo**) · QA/Khoảng trống (**Duy Nhật**) · Triển khai/Tổng quan (**Khôi Nguyên**).

---

## 4. Bộ tài liệu chi tiết đi kèm

- **PO (`Gate 1`):** [PRESENTATION_PO.md](./PRESENTATION_PO.md) · [docs/knowledge/01-po/](./knowledge/01-po/)
- **Design (`Gate 2`):** [PRESENTATION_DESIGN_SYSTEM.md](./PRESENTATION_DESIGN_SYSTEM.md) · [docs/knowledge/02-design/](./knowledge/02-design/)
- **BA (`Gate 3`):** [PRESENTATION_PRD_USER_STORIES.md](./PRESENTATION_PRD_USER_STORIES.md) · [docs/knowledge/03-ba/](./knowledge/03-ba/)
- **SE & Deploy (`Gate 4`):** [SYSTEM_DESIGN.md](./knowledge/04-tech/SYSTEM_DESIGN.md) · [CONSTITUTION.md](./knowledge/05-specs/CONSTITUTION.md) · [DEPLOYMENT_PRODUCTION.md](./DEPLOYMENT_PRODUCTION.md)
- **Vibe Coding / SDD (`Gate 5`):** [PRESENTATION_VIBE_CODING.md](./PRESENTATION_VIBE_CODING.md) · [docs/knowledge/05-specs/](./knowledge/05-specs/) · [AGENTS.md](../AGENTS.md)
- **QA (`Gate 6`):** [test-plan.md](./knowledge/06-qa/000-baseline/test-plan.md) · [test-cases.md](./knowledge/06-qa/000-baseline/test-cases.md) · [test-report.md](./knowledge/06-qa/000-baseline/test-report.md) · [UAT_RESULTS.md](./UAT_RESULTS.md)
- **Tổng hợp cuối kỳ:** [README.md](../README.md) · [RELEASE_NOTES.md](../RELEASE_NOTES.md) · [TEAM_RETROSPECTIVE.md](./TEAM_RETROSPECTIVE.md) · [PRODUCT_VALUE_ASSESSMENT.md](./PRODUCT_VALUE_ASSESSMENT.md)
