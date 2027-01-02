---
name: release-deploy-ops
description: >-
  Release, Production Deployment, and Post-Deploy Smoke-Test skill for QROS
  (Vercel frontend + Cloudflare Proxied custom domain + Render backend). Activate
  ONLY when the user explicitly asks to prepare a release, update deployment
  configuration, deploy to production, troubleshoot failed Render/Vercel builds
  or deployments, verify live endpoints/env vars, or write release notes /
  post-deploy smoke-test evidence. Do NOT activate for general Q&A or feature
  coding.
---

# Release & Deploy Ops Skill (`release-deploy-ops`)

## Vai trò
Chuẩn hóa quy trình phát hành và vận hành Production cho **QROS** sau khi hoàn tất **`Gate 1 → Gate 6`**, đảm bảo cấu hình domain, CORS, bảo mật runtime, migration và bằng chứng smoke-test luôn đồng bộ với [DEPLOYMENT_PRODUCTION.md](../../../docs/DEPLOYMENT_PRODUCTION.md).

## 1. Kiến trúc Production hiện hành
- **Frontend (Vercel):** `https://app.wqros.app` (primary) & `https://wqros.app` (`DNS only` → Vercel); domain cũ `https://wqros.vercel.app` giữ làm fallback/CORS.
- **Backend (Render + Cloudflare):** `https://api.wqros.app` (`Cloudflare Proxied`) → `wqros-backend.onrender.com` (Docker Java 25, cấu hình nền tại `render.yaml`).
- **Dịch vụ ngoài:** PostgreSQL 16+, Redis 7, PayOS VietQR webhook, Cloudinary, Brevo REST API (`prod`, `APP_SMTP_FALLBACK_ENABLED=false`; SMTP chỉ dùng ở `dev`), Gemini AI, Open-Meteo/MET Norway (proxy phía backend).

## 2. Checklist Trước khi Release / Push Tag
1. **Quality Gates sạch trên Java 25:**
   - Chạy `mvn -f backend/pom.xml --batch-mode verify` (yêu cầu Java 25 trên `PATH`; không chạy đè JAR khi tiến trình backend local đang chạy từ `backend/target/*.jar`).
   - Chạy `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`.
2. **Kiểm tra cấu hình triển khai & bảo mật (`render.yaml` & env trên Render/Vercel):**
   - `APP_BASE_URL=https://api.wqros.app`
   - `APP_FRONTEND_BASE_URL=https://app.wqros.app`
   - `APP_CORS_ALLOWED_ORIGINS` khớp đủ origin HTTPS (`app.wqros.app`, `wqros.app`, `wqros.vercel.app`, `https://localhost`, `capacitor://localhost` — tuân thủ `RuntimeEndpointValidator`).
   - `APP_TRUST_CLOUDFLARE_HEADER`: chỉ bật `true` khi backend thực sự đứng sau `Cloudflare Proxied` và đã khóa origin tránh bypass trực tiếp header `CF-Connecting-IP`.
   - Kiểm tra giá gói Pro thương mại cho profile `prod` (`SubscriptionStartupValidator` chặn giá test/không dương).
   - **Flyway:** chỉ chấp nhận migration thêm mới (`V1.xx__*.sql`); cấm sửa/xóa migration đã apply (`ddl-auto: validate`, `baseline-on-migrate: false`).
3. **Không lộ bí mật:** không commit `.env`, API key, mật khẩu hoặc token; kiểm tra `git status` & `git diff` trước khi push.

## 2.5. Quy tắc Docker / Maven Build trên Render & Gỡ lỗi `429`
1. **Bắt buộc giữ Maven Mirror GCS trong `Dockerfile`:**
   - Dải IP build dùng chung của Render hay bị `repo.maven.apache.org` chặn `HTTP 429 Too Many Requests` (biểu hiện: `MojoExecutionException` hoặc `ProjectBuildingException` / `UnresolvableModelException` sau ~30s–120s khi mất cache layer).
   - Giữ cấu hình `/root/.m2/settings.xml` trỏ `<mirrorOf>central</mirrorOf>` về `https://maven-central.storage-download.googleapis.com/maven2` để tránh gọi trực tiếp `repo.maven.apache.org`.
2. **Cache đủ `annotationProcessorPaths` & build JAR offline:**
   - `mvn dependency:go-offline` **không** tải các dependency trong `<annotationProcessorPaths>` (`lombok-mapstruct-binding`, `mapstruct-processor`).
   - Giữ bước warmup (`_Warmup.java` + `dependency:go-offline compile`) ở layer `pom.xml` rồi xóa file tạm trước khi đóng layer, và chạy bước `package` với `-Dmaven.test.skip=true -Dspotless.check.skip=true -B -o` để hoàn toàn offline khi `pom.xml` không đổi.
3. **Tránh rebuild không cần thiết:**
   - Giữ `buildFilter.paths` (`backend/**`, `Dockerfile`) trong `render.yaml` và loại trừ `docs`, `.agents`, `.codegraph`, `backend/target`, `frontend`, `scripts` trong `.dockerignore`.
4. **Kiểm chứng bắt buộc khi sửa `Dockerfile` hoặc `backend/pom.xml` (deploy build):**
   - Chạy `docker build --no-cache -t qros-backend:verify .` (không chỉ dựa vào cached build ở local vì máy local không bị Maven Central rate-limit như Render).
   - Xác nhận log có `0` request tới `repo.maven.apache.org`, bước `mvn clean package ... -B -o` pass hoàn toàn offline, sau đó dọn image tạm (`docker rmi qros-backend:verify`).

## 2.6. Checklist Chống Sự Cố Production (`Cloudflare` · `Render` · `Vercel` · `PWA`)
1. **Khóa Origin `Cloudflare → Render`:**
   - Chỉ bật `APP_TRUST_CLOUDFLARE_HEADER=true` khi đồng thời có `APP_ORIGIN_VERIFY_SECRET` (`>= 32` ký tự), `APP_ORIGIN_VERIFY_HEADER=X-Origin-Verify`, `APP_TRUSTED_PROXY_HOPS=1` trên Render **và** Request Header Transform Rule tương ứng cho `api.wqros.app` trên Cloudflare (menu **`Rules → Overview → Transform Rules`**).
   - Rà soát chính tả biến môi trường trước khi deploy (ví dụ `APP_TOTP_ENCRYPTION_KEY`, không nhầm `PP_TOTP_ENCRYPTION_KEY`; `BREVO_API_KEY` không để trống vì `prod` tắt SMTP fallback).
2. **WebSocket & SPA Rewrite trên Vercel:**
   - `frontend/.env.production` để trống `VITE_WS_URL=` (ghi đè `env` trong `vercel.json`), và Vercel rewrites **không** nâng cấp WebSocket handshake (gây lỗi `wss://app.wqros.app/ws` `400`). Bắt buộc đặt **`VITE_WS_URL=wss://api.wqros.app/ws`** trong **Vercel Dashboard → Environment Variables (Production)** rồi Redeploy.
   - Rewrite SPA fallback trong `frontend/vercel.json` bắt buộc loại trừ `/assets/`, `/api/v1/`, `/ws` (`/((?!assets/|api/v1/|ws(?:/|$)).*)`) để tránh trả `index.html` (`MIME text/html`) cho chunk cũ; giữ `frontend/src/app/lib/preloadRecovery.js` (`vite:preloadError`, cooldown 15s).
3. **Workbox `sw.js` & CSP:**
   - Mọi `urlPattern` trong `frontend/vite.config.js` phải **tự chứa hoàn toàn (self-contained)** — cấm tham chiếu biến closure bên ngoài vì Workbox serialize hàm qua `.toString()` vào `sw.js` (tránh `ReferenceError`).
   - **Cấm** dùng directive CSP lỗi thời `navigate-to`.

## 3. Checklist Smoke-Test Sau khi Deploy Live
1. **Health Check:** `GET https://api.wqros.app/actuator/health` → HTTP `200`, `status: UP` (`liveness`, `readiness`). Với route ảnh/public (`qr.png`, `catalog`, `settings`), kiểm tra bằng **`GET`** (`curl -sS -o /dev/null -w "%{http_code}"`), **không** dùng `curl -I` (`HEAD` trả `401` vì `PUBLIC_GET` chỉ mở `GET`).
2. **CORS & Auth:** Mở `https://app.wqros.app/login`, kiểm tra preflight OPTIONS, đăng nhập, `/auth/refresh` cookie `Secure`/`SameSite`, và kết nối WebSocket (`Trực tuyến`).
3. **Customer QR Flow (`SCR-05`):**
   - QR chữ ký hợp lệ tải đúng bàn/thực đơn, đổi `VI ↔ EN`, `Sáng ↔ Đêm`, thao tác giỏ hàng.
   - QR sai chữ ký (`?sig=` giả) khóa đặt món và `Gọi NV` ngay khi tải.
4. **Operational Sanity:** kiểm tra `SCR-11` (bộ lọc khu vực, `Chi tiết / Sơ đồ gọn`), `SCR-12` (KDS), `SCR-13` (Mang về) và log lỗi `0` console error / `0` HTTP `>= 400` bất thường.

## 4. Đồng bộ Tài liệu Phát hành (sau khi xác minh)
- Cập nhật [RELEASE_NOTES.md](../../../RELEASE_NOTES.md), [docs/DEPLOYMENT_PRODUCTION.md](../../../docs/DEPLOYMENT_PRODUCTION.md) và [docs/UAT_RESULTS.md](../../../docs/UAT_RESULTS.md) kèm commit hash/tag và ngày kiểm chứng live.
- **Không** tự ý sửa `docs/knowledge/01-po..04-tech/` hay `KNOWLEDGE_HUB.md` nếu phát sinh thay đổi hợp đồng — xuất **Change Proposal** trình **Lê Quốc Huy** duyệt trước.

## 5. Build Capacitor Android APK & Phát hành GitHub Release
1. **Khi nào cần build lại APK:** mỗi khi frontend đổi giao thức WebSocket, auth/session header (`X-Session-Token`), route API, `sw.js`/`preloadRecovery`, hoặc phát hành bản mới (Capacitor đóng gói tĩnh `dist/` bên trong APK).
2. **Đồng bộ phiên bản trước khi tag (đủ 5 file):**
   - `backend/pom.xml` (`<version>X.Y.Z</version>`)
   - `frontend/package.json` & `frontend/package-lock.json` (root + `packages[""]`)
   - `frontend/android/app/build.gradle` (`versionCode`, `versionName`)
   - `frontend/ios/App/App.xcodeproj/project.pbxproj` (`CURRENT_PROJECT_VERSION`, `MARKETING_VERSION` ở cả `Debug` & `Release`)
3. **Build & kiểm nội dung APK:**
   - **Ưu tiên GitHub Actions (`.github/workflows/android-build.yml`, không cần Android SDK local):** đẩy tag `v*` sẽ tự chạy Java 21 + Node 22 (`npm run build:android` → `./gradlew --no-daemon assembleDebug`), xác minh `assets/public/` chứa `https://api.wqros.app`, `wss://api.wqros.app/ws`, `/public/catalog` và `0` chuỗi cũ (`sockjs-client`, `CACHEABLE_PUBLIC_API_PATHS`, `navigate-to`), rồi upload `QROS-android-debug.apk` (label `QROS-vX.Y.Z-android.apk`).
   - **Fallback local (khi máy có Android SDK):** `npm --prefix frontend run build:android && ANDROID_HOME=<sdk-path> frontend/android/gradlew -p frontend/android assembleDebug`, kiểm tra chuỗi trong `assets/public/` và tính `sha256sum`.
4. **Tạo GitHub Release & xác nhận checksum:**
   - Chạy `git tag -l --sort=-creatordate | head -n 10`, `gh release list --limit 5`, và xác nhận `CI` trên `master` đã `success` trước khi tạo release.
   - `gh release create vX.Y.Z --target <commit-sha> --latest --title "..." --notes-file ...` *(nếu build APK local thì đính kèm đường dẫn file APK; nếu dùng workflow `Build Android APK` thì không cần truyền file APK — cả `android-build.yml` và `ios-build.yml` sẽ tự upload khi tag `v*` được đẩy)*.
   - Kiểm tra trạng thái `Latest` qua `gh release list --limit 3` (`gh release view --json` không hỗ trợ trường `isLatest`).
   - Chờ `CI`, `Build Android APK` và `Build iOS IPA` đều `PASS`, lấy `digest` SHA-256 thật qua `gh release view vX.Y.Z --json tagName,url,assets` để cập nhật lại body Release (`gh release edit`) và `RELEASE_NOTES.md` (chỉ commit/push `RELEASE_NOTES.md` khi chủ dự án yêu cầu; nếu có thay đổi ngoài phạm vi xuất hiện trong `git status`, giữ nguyên và không stage chung).
