---
trigger: always_on
---

# Git Branching & Protected `master` Rules

Quy tắc bắt buộc đối với mọi tác vụ sửa code, cấu hình hoặc tài liệu trong repo **QROS**.

## 1. Quy tắc làm việc theo nhánh & tạo nhánh mới
- **KHÔNG tự ý tạo nhánh mới** cho từng tác vụ. **Chỉ tạo nhánh mới** (`git checkout -b ...`) **khi chủ dự án (Lê Quốc Huy) yêu cầu rõ ràng**.
- Khi đang đứng trên một nhánh làm việc khác `master`/`main` (ví dụ `fix/...`, `feat/...`, `refactor/...`, `chore/...`), mặc định tiếp tục sửa, commit và push ngay trên **nhánh hiện tại** đó (`git push origin <nhanh-hien-tai>`).
- Khi chủ dự án yêu cầu tạo nhánh mới, đặt tên theo tiền tố chuẩn:
  - `feat/<ten-nhanh>` — tính năng mới
  - `fix/<ten-nhanh>` — sửa lỗi / bugfix / bảo mật
  - `refactor/<ten-nhanh>` — tái cấu trúc / dọn mã nguồn
  - `chore/<ten-nhanh>` — cấu hình, ops, rules, phụ thuộc
  - `docs/<ten-nhanh>` — tài liệu

## 2. Tuyệt đối CẤM commit/push bừa bãi lên `master` (hoặc `main`)
- Nếu `git branch --show-current` đang là `master` hoặc `main`: **DỪNG LẠI** trước khi commit hoặc push, báo cho chủ dự án và hỏi xem có muốn tạo nhánh làm việc mới hay đưa thẳng lên `master` (sau khi verify đầy đủ).
- Tuyệt đối **không** dùng `git push origin master` hoặc `git push --force origin master` khi chưa thỏa đồng thời **2 điều kiện**:
  1. **Toàn bộ kiểm chứng ở local đã ổn định và pass 100%:**
     - Backend: `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` (`BUILD SUCCESS`, Spotless sạch, ArchUnit pass, Testcontainers PG16 + Redis 7 pass)
     - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` (`0` lỗi test, ESLint sạch, build thành công)
     - Kiểm thử liên quan (E2E/Playwright/unit test mới cho thay đổi) đã chạy và đạt.
  2. **Có lệnh xác nhận rõ ràng của chủ dự án (Lê Quốc Huy)** yêu cầu merge/push vào `master` để chạy CI/CD.

> Mặc định khi chưa có lệnh merge/push `master` từ chủ dự án: chỉ push lên nhánh làm việc hiện tại.

## 3. Checklist lệnh an toàn trước commit / push
- Chạy `git branch --show-current` để xác nhận đang ở đúng nhánh được phép push (khác `master` / `main` trừ khi chủ dự án cho phép đưa lên `master`).
- **Không** chạy `git add -A` hoặc `git add .` bừa bãi khi working tree có file cục bộ (ví dụ `.vscode/settings.json`, file audit/tạm); chỉ `git add <file-1> <file-2> ...` đúng phạm vi tác vụ.
- Không commit file bí mật (`.env`, API key, token, mật khẩu thật).
- Không dùng `--force` / `--force-with-lease` lên `master`.

### Quy trình lệnh chuẩn trên nhánh hiện tại
```bash
# 1. Kiểm tra nhánh hiện tại (chỉ chạy git checkout -b nếu chủ dự án yêu cầu tạo nhánh mới)
git branch --show-current

# 2. Sau khi sửa xong, chạy kiểm chứng ở local
JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify
npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build

# 3. Chỉ stage đúng file trong phạm vi, commit và push lên nhánh hiện tại
git add <file-1> <file-2> ...
git commit -m "<type>(<scope>): <mo-ta-ngan>"
git push -u origin "$(git branch --show-current)"
```
