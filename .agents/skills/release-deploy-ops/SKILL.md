---
name: release-deploy-ops
description: >-
  Release, Production Deployment, and Post-Deploy Smoke-Test skill for QROS
  (Vercel frontend + Cloudflare Proxied custom domain + Render backend). Activate
  ONLY when the user explicitly asks to prepare a release, update deployment
  configuration, deploy to production, verify live endpoints/env vars, or write
  release notes / post-deploy smoke-test evidence. Do NOT activate for general
  Q&A or feature coding.
---

# Release & Deploy Ops Skill (`release-deploy-ops`)

## Vai trò
Chuẩn hóa quy trình phát hành và vận hành Production cho **QROS** sau khi hoàn tất **`Gate 1 → Gate 6`**, đảm bảo cấu hình domain, CORS, bảo mật runtime, migration và bằng chứng smoke-test luôn đồng bộ với [DEPLOYMENT_PRODUCTION.md](../../../docs/DEPLOYMENT_PRODUCTION.md).

## 1. Kiến trúc Production hiện hành
- **Frontend (Vercel):** `https://app.wqros.app` (primary) & `https://wqros.app` (`DNS only` → Vercel); domain cũ `https://wqros.vercel.app` giữ làm fallback/CORS.
- **Backend (Render + Cloudflare):** `https://api.wqros.app` (`Cloudflare Proxied`) → `wqros-backend.onrender.com` (Docker Java 25, cấu hình nền tại `render.yaml`).
- **Dịch vụ ngoài:** PostgreSQL 16+, Redis 7, PayOS VietQR webhook, Cloudinary, Brevo/SMTP, Gemini AI.

## 2. Checklist Trước khi Release / Push Tag
1. **Quality Gates sạch trên Java 25:**
   - Chạy `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` (không chạy đè JAR khi tiến trình backend local đang chạy từ `backend/target/*.jar`).
   - Chạy `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`.
2. **Kiểm tra cấu hình triển khai & bảo mật (`render.yaml` & env trên Render/Vercel):**
   - `APP_BASE_URL=https://api.wqros.app`
   - `APP_FRONTEND_BASE_URL=https://app.wqros.app`
   - `APP_CORS_ALLOWED_ORIGINS` khớp đủ origin HTTPS (`app.wqros.app`, `wqros.app`, `wqros.vercel.app`, `https://localhost`, `capacitor://localhost` — tuân thủ `RuntimeEndpointValidator`).
   - `APP_TRUST_CLOUDFLARE_HEADER`: chỉ bật `true` khi backend thực sự đứng sau `Cloudflare Proxied` và đã khóa origin tránh bypass trực tiếp header `CF-Connecting-IP`.
   - Kiểm tra giá gói Pro thương mại cho profile `prod` (`SubscriptionStartupValidator` chặn giá test/không dương).
   - **Flyway:** chỉ chấp nhận migration thêm mới (`V1.xx__*.sql`); cấm sửa/xóa migration đã apply (`ddl-auto: validate`, `baseline-on-migrate: false`).
3. **Không lộ bí mật:** không commit `.env`, API key, mật khẩu hoặc token; kiểm tra `git status` & `git diff` trước khi push.

## 3. Checklist Smoke-Test Sau khi Deploy Live
1. **Health Check:** `GET https://api.wqros.app/actuator/health` → HTTP `200`, `status: UP` (`liveness`, `readiness`).
2. **CORS & Auth:** Mở `https://app.wqros.app/login`, kiểm tra preflight OPTIONS, đăng nhập, `/auth/refresh` cookie `Secure`/`SameSite`, và kết nối WebSocket (`Trực tuyến`).
3. **Customer QR Flow (`SCR-05`):**
   - QR chữ ký hợp lệ tải đúng bàn/thực đơn, đổi `VI ↔ EN`, `Sáng ↔ Đêm`, thao tác giỏ hàng.
   - QR sai chữ ký (`?sig=` giả) khóa đặt món và `Gọi NV` ngay khi tải.
4. **Operational Sanity:** kiểm tra `SCR-11` (bộ lọc khu vực, `Chi tiết / Sơ đồ gọn`), `SCR-12` (KDS), `SCR-13` (Mang về) và log lỗi `0` console error / `0` HTTP `>= 400` bất thường.

## 4. Đồng bộ Tài liệu Phát hành (sau khi xác minh)
- Cập nhật [RELEASE_NOTES.md](../../../RELEASE_NOTES.md), [docs/DEPLOYMENT_PRODUCTION.md](../../../docs/DEPLOYMENT_PRODUCTION.md) và [docs/UAT_RESULTS.md](../../../docs/UAT_RESULTS.md) kèm commit hash/tag và ngày kiểm chứng live.
- **Không** tự ý sửa `docs/knowledge/01-po..04-tech/` hay `KNOWLEDGE_HUB.md` nếu phát sinh thay đổi hợp đồng — xuất **Change Proposal** trình **Lê Quốc Huy** duyệt trước.
