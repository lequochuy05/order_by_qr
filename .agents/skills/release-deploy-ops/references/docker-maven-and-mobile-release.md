# Docker/Maven Render Build & Mobile Release Runbook (`release-deploy-ops`)

> Tài liệu tham chiếu tách từ `release-deploy-ops/SKILL.md`. Đọc file này khi sửa `Dockerfile`/`backend/pom.xml`, xử lý lỗi Maven `HTTP 429` trên Render, build/audit Capacitor Android/iOS, hoặc phát hành GitHub Release kèm APK/IPA.

---

## 1. Quy tắc Docker / Maven Build trên Render & Gỡ lỗi `429`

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

---

## 2. Build Capacitor Android APK, iOS IPA & Phát hành GitHub Release

1. **Khi nào cần build lại APK / IPA:** mỗi khi frontend đổi giao thức WebSocket, auth/session header (`X-Session-Token`), route API, `sw.js`/`preloadRecovery`, hoặc phát hành bản mới (Capacitor đóng gói tĩnh `dist/` bên trong APK/IPA).
2. **Đồng bộ phiên bản trước khi tag (đủ 5 file):**
   - `backend/pom.xml` (`<version>X.Y.Z</version>`)
   - `frontend/package.json` & `frontend/package-lock.json` (root + `packages[""]`)
   - `frontend/android/app/build.gradle` (`versionCode`, `versionName`)
   - `frontend/ios/App/App.xcodeproj/project.pbxproj` (`CURRENT_PROJECT_VERSION`, `MARKETING_VERSION` ở cả `Debug` & `Release`)
3. **Build & kiểm nội dung APK (`.github/workflows/android-build.yml`):**
   - **Ưu tiên GitHub Actions (không cần Android SDK local):** đẩy tag `v*` sẽ tự chạy Java 21 + Node 22 (`npm run build:android` → `./gradlew --no-daemon assembleDebug`), xác minh `assets/public/` chứa `https://api.wqros.app`, `wss://api.wqros.app/ws`, `/public/catalog` và `0` chuỗi cũ (`sockjs-client`, `CACHEABLE_PUBLIC_API_PATHS`, `navigate-to`), rồi upload artifact `QROS-android-debug.apk` (đính kèm GitHub Release với nhãn `QROS-vX.Y.Z-android.apk`).
   - **Fallback local (khi máy có Android SDK):** `npm --prefix frontend run build:android && ANDROID_HOME=<sdk-path> frontend/android/gradlew -p frontend/android assembleDebug`, kiểm tra chuỗi trong `assets/public/` và tính `sha256sum`.
4. **Build & kiểm nội dung iOS IPA (`.github/workflows/ios-build.yml`):**
   - Chạy trên `macos-latest` với Node 22: `npm run build:ios` → `xcodebuild -project App.xcodeproj -scheme App -resolvePackageDependencies` → build unsigned Release ARM64 (`CODE_SIGNING_ALLOWED=NO`).
   - Đóng gói `Payload/App.app` thành `QROS-ios-unsigned.ipa`, tính `shasum -a 256`, upload artifact `QROS-ios-unsigned-ipa`, và đính kèm GitHub Release với nhãn `QROS-vX.Y.Z-ios-unsigned.ipa` khi đẩy tag `v*`.
5. **Lưu ý kiểm thử / audit mobile Capacitor local:**
   - Script audit giao diện mobile: `npm run audit:android` (`scripts/android_audit.js`, xuất log/ảnh vào `artifacts/android-audit/`).
   - **Tách JDK:** Backend dùng **Java 25**, còn Android Gradle Plugin 8.13 (Capacitor Android 8) yêu cầu **Java 21**.
   - Kiểm tra `frontend/.env.capacitor` luôn giữ `VITE_API_URL=https://api.wqros.app` và `VITE_WS_URL=wss://api.wqros.app/ws`; CORS backend giữ `capacitor://localhost` & `https://localhost`; giữ cơ chế tự phục hồi chunk cũ `frontend/src/app/lib/preloadRecovery.js` (`vite:preloadError`).
6. **Tạo GitHub Release & xác nhận checksum:**
   - Chạy `git tag -l --sort=-creatordate | head -n 10`, `gh release list --limit 5`, và xác nhận `CI` trên `master` đã `success` trước khi tạo release.
   - `gh release create vX.Y.Z --target <commit-sha> --latest --title "..." --notes-file ...` *(nếu build APK local thì đính kèm đường dẫn file APK; nếu dùng workflow `Build Android APK` / `Build iOS IPA` thì không cần truyền file — cả 2 workflow sẽ tự upload khi tag `v*` được đẩy)*.
   - Kiểm tra trạng thái `Latest` qua `gh release list --limit 3` (`gh release view --json` không hỗ trợ trường `isLatest`).
   - Chờ `CI`, `Build Android APK` và `Build iOS IPA` đều `PASS`, lấy `digest` SHA-256 thật qua `gh release view vX.Y.Z --json tagName,url,assets` để cập nhật lại body Release (`gh release edit`) và `RELEASE_NOTES.md` (chỉ commit/push `RELEASE_NOTES.md` khi chủ dự án yêu cầu; nếu có thay đổi ngoài phạm vi xuất hiện trong `git status`, giữ nguyên và không stage chung).
