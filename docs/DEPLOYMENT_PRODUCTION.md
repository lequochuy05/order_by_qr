# Tài Liệu Triển Khai Production — QROS (`Vercel` · `Render` · `Cloudflare`)

> **Dự án:** **QROS** — *Smart QR Order & Restaurant Operating System* (Mốc phát hành `v1.5.0`, `2027-01-01` · cập nhật vận hành `2027-01-02` · cấu hình custom domain từ commit `d5e27b1`)  
> **Mục tiêu:** Tổng hợp kiến trúc triển khai thực tế trên **Cloudflare DNS**, **Vercel (Frontend)**, **Render (Backend + DB + Redis)**, **Docker** và **GitHub Actions CI/CD**, kèm checklist kiểm chứng & các điểm lệch cấu hình cần đồng bộ.  
> **Nguồn đối chiếu trực tiếp:** [render.yaml](../render.yaml) · [Dockerfile](../Dockerfile) · [frontend/vercel.json](../frontend/vercel.json) · [frontend/Dockerfile](../frontend/Dockerfile) · [application-prod.yml](../backend/src/main/resources/application-prod.yml) · [ClientAddressResolver.java](../backend/src/main/java/com/qros/shared/ratelimit/ClientAddressResolver.java) · [.github/workflows/ci.yml](../.github/workflows/ci.yml) · ảnh chụp bảng DNS Cloudflare (`2026-12-25`).

---

## 1. Sơ đồ luồng truy cập Production

```mermaid
flowchart LR
    U["Người dùng / Khách quét QR<br/>(Browser / PWA / Mobile)"]
    CAP["App Android / iOS<br/>(Capacitor 8.6)"]
    CF_FE["Cloudflare DNS<br/>wqros.app · app.wqros.app<br/>(DNS only)"]
    CF_API["Cloudflare DNS + Proxy<br/>api.wqros.app<br/>(Proxied · TLS)"]
    VC["Vercel Edge<br/>Frontend Vite (React 19)<br/>+ Rewrites /api/v1 & /ws"]
    RD["Render Web Service<br/>wqros-backend.onrender.com<br/>Docker · Spring Boot 4.1.4 / Java 25"]
    PG[("Render PostgreSQL<br/>qros-db · Flyway (ddl-auto: validate)")]
    RS[("Render Redis<br/>qros-redis · allkeys-lru")]
    EXT["Dịch vụ ngoài<br/>PayOS · Gemini · Cloudinary · Brevo"]

    U --> CF_FE --> VC
    VC -->|"Rewrite /api/v1/* & /ws"| CF_API
    U -->|"WSS / API (CSP connect-src)"| CF_API
    CAP -->|"VITE_API_URL / VITE_WS_URL"| CF_API
    CF_API --> RD
    RD --> PG
    RD --> RS
    RD --> EXT
```

- **Lợi thế của cùng origin trên Vercel (`VITE_API_URL=""`):** REST call từ trình duyệt gọi `/api/v1/*` ngay trên `app.wqros.app` rồi Vercel rewrite sang `https://api.wqros.app/api/v1/*`, giảm CORS preflight cho REST; riêng kết nối WebSocket (`VITE_WS_URL="wss://api.wqros.app/ws"`) và app Capacitor đi thẳng tới `api.wqros.app` (đã mở CSP `connect-src` cho cả `https://` và `wss://`). Lưu ý: `frontend/.env.production` để trống `VITE_WS_URL=` nên bắt buộc đặt `VITE_WS_URL=wss://api.wqros.app/ws` trên **Vercel Dashboard → Environment Variables (Production)** vì Vercel rewrites không nâng cấp WebSocket handshake.
- **Tách Proxy theo vai trò domain:** Vercel tự quản lý edge/SSL nên 2 bản ghi frontend để **`DNS only`**; backend trên Render đi qua **`Proxied`** của Cloudflare để bổ sung lớp TLS/edge proxy trước `wqros-backend.onrender.com`.

---

## 2. Cấu hình DNS trên Cloudflare (`wqros.app`)

| Name | Type | Content | Proxy status | TTL | Vai trò |
|---|---|---|---|---|---|
| `api.wqros.app` | `CNAME` | `wqros-backend.onrender.com` | **Proxied** *(bật cam)* | `Auto` | Backend REST API & WebSocket STOMP thuần (native WebSocket `/ws`) |
| `app.wqros.app` | `CNAME` | `c173c216f1f8500f.vercel-dns-017.com` | **DNS only** *(xám)* | `Auto` | Ứng dụng web / PWA chính (Khách hàng & Quản trị) |
| `wqros.app` | `CNAME` | `c173c216f1f8500f.vercel-dns-017.com` | **DNS only** *(xám)* | `Auto` | Domain gốc trỏ cùng Frontend Vercel |

> **Lưu ý khi bật `Proxied` trên `api.wqros.app`:**
> - Kiểm tra chế độ SSL/TLS trên Cloudflare đang là **`Full (strict)`** để tránh vòng lặp redirect HTTP/HTTPS khi kết nối tới Render.
> - WebSocket (`wss://api.wqros.app/ws`) hoạt động qua Cloudflare Proxy (cần đảm bảo tính năng WebSockets đang bật trên zone `wqros.app`).
> - Để backend nhận đúng IP thật của client cho rate limiting (`ClientAddressResolver.java`), cần cấu hình `APP_TRUST_CLOUDFLARE_HEADER=true` và kiểm soát `APP_TRUSTED_PROXY_HOPS` (xem mục 7).

---

## 3. Frontend — Vercel (`frontend/vercel.json`)

| Hạng mục | Cấu hình thực tế |
|---|---|
| **Framework & Build** | `vite` · `installCommand`: `npm ci` · `buildCommand`: `npm ci && npm run build` · `outputDirectory`: `dist` (Node.js `22.x`) |
| **Biến môi trường build** | `VITE_API_URL: ""` (dùng rewrite cùng origin) · `VITE_WS_URL: "wss://api.wqros.app/ws"` *(bắt buộc đặt trong Vercel Dashboard Production để ghi đè `frontend/.env.production` để trống)* |
| **Rewrites** | `/api/v1/(.*)` → `https://api.wqros.app/api/v1/$1`<br/>`/ws` → `https://api.wqros.app/ws`<br/>`/ws/(.*)` → `https://api.wqros.app/ws/$1`<br/>`/((?!assets/\|api/v1/\|ws(?:/\|$)).*)` → `/index.html` *(SPA fallback loại trừ assets/API/WS)* |
| **Cache Headers** | `/assets/*`: `public, immutable, max-age=31536000`<br/>`/sw.js`: `no-store, no-cache, must-revalidate, max-age=0` + `Service-Worker-Allowed: /` + CSP riêng (`connect-src` `self`, `api.wqros.app`, `wss://api.wqros.app`, `res.cloudinary.com`) |
| **Security Headers (`/*`)** | `CSP` (`default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'`; `img-src` `self`, `data:`, `blob:`, `res.cloudinary.com`, `api.wqros.app`, `tiles.openfreemap.org`; `font-src 'self' data:` tự host `@fontsource/*`; `connect-src` `self`, `https://api.wqros.app`, `wss://api.wqros.app`, `res.cloudinary.com`, `tiles.openfreemap.org`; `worker-src`/`child-src 'self' blob:`; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'self'`; `form-action 'self'`) · `X-Frame-Options: SAMEORIGIN` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin` · `Permissions-Policy` khóa `camera`, `microphone`, `payment`, `usb` (cho phép `geolocation=(self)`, `fullscreen=(self)`) |

- **Mobile App (Capacitor `8.6`):** `frontend/.env.capacitor` đã trỏ trực tiếp sang `VITE_API_URL=https://api.wqros.app` và `VITE_WS_URL=wss://api.wqros.app/ws`.
- **Phương án tự host Docker (tùy chọn):** `frontend/Dockerfile` dùng `nginxinc/nginx-unprivileged:stable-alpine` (non-root cổng `8080`, `HEALTHCHECK` HTTP `GET /`), cùng bộ CSP `api.wqros.app` trong `frontend/nginx.conf`.

---

## 4. Backend & Hạ tầng dữ liệu — Render (`render.yaml`, `Dockerfile`, `application-prod.yml`)

### 4.1 Render Blueprint Services

| Service | Loại | Cấu hình chính |
|---|---|---|
| `qros-backend` | Web Service (`docker`) | Repo `github.com/lequochuy05/order-by-qr`, nhánh `master`, `autoDeploy: true`, `buildFilter.paths: [backend/**, Dockerfile]`, `dockerfilePath: Dockerfile`, `healthCheckPath: /actuator/health/liveness`, `SPRING_PROFILES_ACTIVE=prod`, `APP_SMTP_FALLBACK_ENABLED=false` |
| `qros-db` | PostgreSQL (`free`) | `ipAllowList: []` (chỉ cho truy cập nội bộ Render), tự bơm `DB_HOST/PORT/NAME/USERNAME/PASSWORD`, schema quản lý bởi Flyway (`ddl-auto: validate`, `baseline-on-migrate: false`) |
| `qros-redis` | Redis (`free`) | `maxmemoryPolicy: allkeys-lru`, tự bơm `REDIS_HOST/PORT`, `REDIS_SSL_ENABLED=false` cho mạng nội bộ Render *(ghi chú: `application-prod.yml` mặc định `true` để an toàn khi dùng Redis TLS bên ngoài)* |

### 4.2 Tối ưu Container & JVM cho Render `512 MiB` RAM (`Dockerfile`)

- **Build multi-stage:** `maven:3.9.16-eclipse-temurin-25-alpine` build JAR & extract layers (`-Djarmode=tools ... extract --layers`) → runtime `eclipse-temurin:25-jre-alpine`, user non-root `spring`, `TZ=Asia/Ho_Chi_Minh`.
- **JVM flags mặc định (`JAVA_OPTS`):**
  - `-Xms48m`, `-XX:MaxRAMPercentage=40.0`, `-XX:MaxMetaspaceSize=192m`, `-XX:ReservedCodeCacheSize=48m`, `-Xss256k`
  - `-XX:+UseSerialGC`, `-XX:TieredStopAtLevel=1` *(giảm RAM & CPU startup trên container nhỏ `512 MiB / 0.1 vCPU`; ghi đè sang `G1GC` + `MaxRAMPercentage=65.0` khi chạy server `>= 2 GiB`)*
  - `-XX:+ExitOnOutOfMemoryError`, `-Djava.security.egd=file:/dev/./urandom`
- **Container `HEALTHCHECK`:** `curl -f http://localhost:${PORT:-8080}/actuator/health/liveness` (`interval=30s`, `start-period=60s`, `retries=3`).

### 4.3 Chính sách bảo mật profile `prod` (`application-prod.yml`)

- `enable-default-admin: false` · `bcrypt-strength: 12`
- `security.jwt.refresh-cookie-secure: true` · `refresh-cookie-same-site: None`
- `spring.jpa.show-sql: false` · `logging.level.org.hibernate.SQL: WARN` · `spring.cache.type: redis`

---

## 5. Checklist Biến môi trường Backend (Production)

| Nhóm | Biến môi trường | Nguồn / Ghi chú |
|---|---|---|
| **Runtime & DB/Cache** | `SPRING_PROFILES_ACTIVE=prod`, `DB_HOST/PORT/NAME/USERNAME/PASSWORD`, `REDIS_HOST/PORT/PASSWORD`, `REDIS_SSL_ENABLED` | `qros-db` / `qros-redis` (`REDIS_PASSWORD` nhập tay `sync: false`) |
| **Auth & QR** | `JWT_SECRET` (`generateValue: true`), `QR_SIGNING_SECRET` (`sync: false`), `APP_TOTP_ENCRYPTION_KEY` (`sync: false`), `JWT_EXPIRATION_MS=900000`, `JWT_REFRESH_EXPIRATION_MS=604800000` | Các secret độc lập (sinh bằng `openssl rand -hex 32`); rà kỹ tên biến `APP_TOTP_ENCRYPTION_KEY` |
| **URL & CORS** | `APP_BASE_URL=https://api.wqros.app`, `APP_FRONTEND_BASE_URL=https://app.wqros.app`, `APP_CORS_ALLOWED_ORIGINS=https://app.wqros.app,https://wqros.app,https://wqros.vercel.app,https://localhost,capacitor://localhost` | Đã đồng bộ & xác minh live preflight CORS `HTTP/2 200` cho cả 3 origin (`2026-12-26`); giữ `wqros.vercel.app` để tương thích ngược *(xem mục 7)* |
| **Proxy / IP** | `APP_TRUST_PROXY_HEADERS=true`, `APP_ORIGIN_VERIFY_HEADER=X-Origin-Verify`, `APP_ORIGIN_VERIFY_SECRET` (`sync: false`, `>= 32` ký tự), `APP_TRUST_CLOUDFLARE_HEADER`, `APP_TRUSTED_PROXY_HOPS` | Xem quy trình bật `OriginVerificationFilter` & `ClientAddressResolver.java` ở mục 7 |
| **Thanh toán & AI** | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `GEMINI_ENABLED=true`, `GEMINI_API_KEY`, `GEMINI_API_URL` | `gemini-3.5-flash-lite`; các khóa bí mật đều đặt `sync: false` |
| **Mail & Media** | `BREVO_API_KEY`, `MAIL_USERNAME`, `APP_SMTP_FALLBACK_ENABLED=false`, `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | Nhập tay trên Render Dashboard (`sync: false`); profile `prod` tắt SMTP fallback (`MAIL_HOST/PORT/PASSWORD` chỉ dùng ở `dev`) |
| **Gói cước SaaS** | `SUBSCRIPTION_ENFORCEMENT_ENABLED=true`, `SUBSCRIPTION_MONTHLY_PRICE_VND=49000`, `SUBSCRIPTION_YEARLY_PRICE_VND=599000`, `SUBSCRIPTION_TRIAL_DAYS=14`, `SUBSCRIPTION_FREE_MAX_TABLES=10`, `SUBSCRIPTION_FREE_MAX_USERS=5`, `SUBSCRIPTION_INVOICE_EXPIRES_MINUTES=15` | Khớp cấu hình thương mại gói FREE / PRO |

> Không ghi giá trị bí mật thật vào Git hoặc tài liệu.

---

## 6. Quy trình CI/CD & Triển khai (`.github/workflows/ci.yml`)

1. **Pull Request & Push (`main` / `master`):**
   - Job `backend`: Java `25` (Temurin) → `mvn --batch-mode verify` *(Spotless, unit/MVC, ArchUnit 11 luật, Hibernate metadata, Testcontainers PG16 + Redis 7)*.
   - Job `frontend`: Node `22` → `npm ci` → `npm test` → `npm run lint` (ESLint FSD) → `npm run build`.
2. **Đóng gói Container Image (chỉ khi push `master`/`main`):**
   - `deploy-backend`: build `Dockerfile` và push `ghcr.io/<repo>:latest` + `:<sha>`.
   - `deploy-frontend`: build `frontend/Dockerfile` (kèm `VITE_API_URL`, `VITE_WS_URL`) và push `ghcr.io/<repo>-frontend:latest` + `:<sha>`.
3. **Mobile Builds (tag `v*`):**
   - `.github/workflows/android-build.yml`: Java 21 + Node 22 build Capacitor debug-signed APK (`QROS-vX.Y.Z-android.apk`), verify chuỗi production trong `assets/public/` và tự đính kèm GitHub Release.
   - `.github/workflows/ios-build.yml`: `macos-latest` + Node 22 build unsigned Release ARM64 IPA (`QROS-vX.Y.Z-ios-unsigned.ipa`) và tự đính kèm GitHub Release.
4. **Auto-Deploy môi trường Production:**
   - **Render** tự build & triển khai `qros-backend` từ nhánh `master` (`autoDeploy: true`), chuyển traffic sau khi `/actuator/health/liveness` đạt `UP`.
   - **Vercel** tự build từ thư mục `frontend/` theo `frontend/vercel.json` và xuất bản lên `app.wqros.app` / `wqros.app`.
5. **Checklist kiểm chứng sau mỗi lần deploy:**
   - `curl https://api.wqros.app/actuator/health` → trả `"status":"UP"` (`liveness` & `readiness`).
   - Mở `https://app.wqros.app` → kiểm tra 0 lỗi console, tải `/sw.js` với `Cache-Control: no-store`.
   - Kiểm tra kết nối WebSocket (`wss://api.wqros.app/ws`) và đồng bộ realtime giữa `SCR-05` ↔ `SCR-11` ↔ `SCR-12`.
   - Kiểm tra QR hợp lệ (`?sig=`) đặt được món và QR sai chữ ký bị khóa.
   - Smoke-test gần nhất: **`UAT-15` (`2026-12-26`, bản `v1.3.0` — Public Live Smoke-Test)**; đối chiếu lịch sử: `UAT-13` (`2026-12-17`, bản `v1.2.0`) — xem [UAT_RESULTS.md](./UAT_RESULTS.md).

---

## 7. Các điểm lệch cấu hình phát hiện khi rà soát (Cần kiểm tra trên Dashboard / đồng bộ Repo)

Đối chiếu giữa ảnh DNS Cloudflare (`2026-12-25`), `render.yaml`, `application-prod.yml`, `ClientAddressResolver.java` và tài liệu cũ:

| # | Phát hiện | Ảnh hưởng | Hành động khuyến nghị |
|---|---|---|---|
| **1** | `APP_TRUST_CLOUDFLARE_HEADER` trước đây là **`false`** trong [render.yaml](../render.yaml#L85-L94) và [application-prod.yml](../backend/src/main/resources/application-prod.yml#L5-L8) dù `api.wqros.app` đang bật **Cloudflare `Proxied`** | Trong [ClientAddressResolver.java](../backend/src/main/java/com/qros/shared/ratelimit/ClientAddressResolver.java#L27-L32), backend sẽ **bỏ qua** `CF-Connecting-IP` và rơi về `X-Forwarded-For` (`hops=0`), có thể lấy nhầm IP proxy biên thay vì IP thật của khách khi rate limit | ✅ **Đã hoàn tất & xác minh live trên Production (`2027-01-02`):**<br/>Cloudflare Transform Rule trên `api.wqros.app` tiêm `X-Origin-Verify`, Render Dashboard đặt `APP_ORIGIN_VERIFY_SECRET` + `APP_TRUST_CLOUDFLARE_HEADER=true` + `APP_TRUSTED_PROXY_HOPS=1`. Kiểm chứng thực tế bằng `GET`:<br/>- `https://wqros-backend.onrender.com/api/v1/public/settings` → **`403`**<br/>- `https://wqros-backend.onrender.com/actuator/health` → **`200`**<br/>- `https://api.wqros.app/api/v1/public/settings` → **`200`**<br/>Đã đồng bộ `APP_TRUST_CLOUDFLARE_HEADER=true` và `APP_TRUSTED_PROXY_HOPS=1` vào [render.yaml](../render.yaml).<br/>*Lưu ý:* Khi Frontend vẫn đi qua Vercel rewrite (`/api/v1/*` → `api.wqros.app`), header `CF-Connecting-IP` của request REST qua rewrite sẽ là IP Vercel Edge cho tới khi chuyển Frontend thẳng sang Cloudflare Pages / gọi trực tiếp `api.wqros.app`. |
| **2** | `APP_FRONTEND_BASE_URL` và `APP_CORS_ALLOWED_ORIGINS` trong [render.yaml](../render.yaml#L74-L77) trước đây là `https://wqros.vercel.app`, chưa có `https://app.wqros.app` và `https://wqros.app` | Link email, return URL PayOS hoặc request cross-origin / WebSocket từ custom domain có thể bị chặn CORS hoặc trỏ về URL cũ nếu không override trên Render Dashboard | ✅ **Đã xác minh live CORS (`2026-12-26`):** `APP_CORS_ALLOWED_ORIGINS` phản hồi preflight `HTTP/2 200` (`access-control-allow-credentials: true`) cho cả `https://app.wqros.app`, `https://wqros.app` và `https://wqros.vercel.app`. `APP_FRONTEND_BASE_URL=https://app.wqros.app` đã đồng bộ trong `render.yaml` (cần kiểm chứng lại URL link QR/email ở đợt kiểm thử có đăng nhập). |
| **3** | Tài liệu cũ ([README.md](../README.md#L177-L183), [UAT_RESULTS.md](./UAT_RESULTS.md#L25)) vẫn ghi URL `order-by-qr.onrender.com` & `wqros.vercel.app`, trong khi DNS Cloudflare trỏ `api.wqros.app` → **`wqros-backend.onrender.com`** | Dễ gây nhầm lẫn khi demo, kiểm tra log hoặc bàn giao vận hành | ✅ **Đã đồng bộ & phát hành trong `v1.3.0` (`2026-12-26`):** cập nhật domain chính thức `app.wqros.app` / `api.wqros.app` ở `README.md`, `frontend/README.md`, `.env.example`, `docs/USER_GUIDE.md`, `RELEASE_NOTES.md`, và gắn ghi chú lịch sử cho `v1.2.0` / `UAT-13`. |
| **4** | `README.md` mô tả `DB_URL`, trong khi `render.yaml` bơm tách `DB_HOST/PORT/NAME/USERNAME/PASSWORD` | Không sai nếu code hỗ trợ cả hai, nhưng dễ gây hiểu nhầm khi thiết lập thủ công | ✅ **Đã đồng bộ & phát hành trong `v1.3.0` (`2026-12-26`):** ghi rõ dùng `DB_HOST/PORT/NAME/USERNAME/PASSWORD` từ Blueprint `render.yaml` (và `DB_URL` là biến ghi đè tùy chọn). |

**Trạng thái xác minh môi trường thật (`2026-12-26`, bản `v1.3.0`):**
1. ✅ `curl https://api.wqros.app/actuator/health` → `HTTP/2 200`, `{"groups":["liveness","readiness"],"status":"UP"}` (`server: cloudflare`, `x-render-origin-server: Render`).
2. ✅ Preflight CORS `OPTIONS /api/v1/public/catalog` đạt `HTTP/2 200` cho `app.wqros.app`, `wqros.app`, `wqros.vercel.app`; `GET /api/v1/orders/active-takeaway/1` trả `401 UNAUTHORIZED` xác nhận `Spec 016` đã live trên Render.
3. ✅ `https://wqros.app` (`HTTP/2 308 → https://app.wqros.app/`), `/sw.js` (`no-store`, `Service-Worker-Allowed: /`, CSP `api.wqros.app`), Vercel rewrite `/api/v1/public/settings` (`HTTP/2 200`), và giao diện public (`Landing`, `/login`, `SCR-05` QR không hợp lệ, `SCR-07` `404`) đều hoạt động sạch (`0` console/page error).
4. ✅ **Khóa origin `SEC-03` (`X-Origin-Verify`) đã xác minh live (`2027-01-02`):** `GET https://wqros-backend.onrender.com/api/v1/public/settings` → `403`, `/actuator/health` → `200`, `GET https://api.wqros.app/api/v1/public/settings` → `200`. `render.yaml` đã đồng bộ `APP_TRUST_CLOUDFLARE_HEADER=true`, `APP_TRUSTED_PROXY_HOPS=1`. ⏳ **Còn lại cho đợt kiểm tra ops có đăng nhập tiếp theo:** Đăng nhập `https://app.wqros.app/login` để kiểm tra WebSocket `wss://api.wqros.app/ws`, kiểm tra QR hợp lệ (`?sig=`) và xác nhận link QR sinh mới dùng đúng domain `APP_FRONTEND_BASE_URL=https://app.wqros.app`.
