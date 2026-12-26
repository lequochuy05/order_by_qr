---
trigger: always_on
---

# Git Branching & Protected `master` Rules

Quy tắc bắt buộc đối với mọi tác vụ sửa code, cấu hình hoặc tài liệu trong repo **QROS**.

## 1. Tuyệt đối CẤM push trực tiếp lên nhánh `master` (hoặc `main`) trên GitHub
- **Mọi tác vụ** (tính năng mới, sửa lỗi, refactor, tối ưu, cập nhật tài liệu) **bắt buộc** tạo nhánh làm việc mới từ `master` theo tiền tố chuẩn:
  - `feat/<ten-nhanh>` — tính năng mới
  - `fix/<ten-nhanh>` — sửa lỗi / bugfix / polish
  - `chore/<ten-nhanh>` — cấu hình, ops, rules, phụ thuộc
  - `docs/<ten-nhanh>` — tài liệu
- Commit và push **chỉ** lên nhánh làm việc đó (`git push -u origin <ten-nhanh>`).
- Tuyệt đối **không** dùng `git push origin master`, `git push --force origin master`, hoặc commit trực tiếp khi đang đứng trên `master`/`main`.

## 2. Điều kiện duy nhất được đưa code lên `master` (kích hoạt CI/CD)
Chỉ được merge / push vào `master` (hoặc mở và merge PR vào `master`) khi đồng thời thỏa mãn cả **2 điều kiện**:
1. **Toàn bộ kiểm chứng ở local đã ổn định và pass 100%:**
   - Backend: `JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify` (`BUILD SUCCESS`, Spotless sạch, ArchUnit pass, Testcontainers PG16 + Redis 7 pass)
   - Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build` (`0` lỗi test, ESLint sạch, build thành công)
   - Kiểm thử liên quan (E2E/Playwright/unit test mới cho thay đổi) đã chạy và đạt.
2. **Có lệnh xác nhận rõ ràng của chủ dự án (Lê Quốc Huy)** yêu cầu merge/push vào `master`.

> Nếu không có yêu cầu rõ ràng từ chủ dự án, **mặc định luôn chỉ push lên nhánh làm việc**.

## 3. Checklist lệnh an toàn bắt buộc trước commit / push
- Chạy `git branch --show-current` — bắt buộc khác `master` và `main`.
- **Không** chạy `git add -A` hoặc `git add .` bừa bãi khi working tree có file cục bộ (ví dụ `.vscode/settings.json`); chỉ stage đúng danh sách file thuộc phạm vi tác vụ.
- Không commit file bí mật (`.env`, API key, token, mật khẩu thật).
- Không dùng `--force` / `--force-with-lease` lên `master`.

### Quy trình lệnh chuẩn
```bash
# 1. Tạo nhánh làm việc mới từ master
git checkout -b <type>/<ten-nhanh>
git branch --show-current

# 2. Sau khi sửa xong, chạy kiểm chứng toàn bộ ở local
JAVA_HOME=/home/qhuy/.jdk/jdk-25 mvn -f backend/pom.xml --batch-mode verify
npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build

# 3. Chỉ stage đúng file trong phạm vi, commit và push lên nhánh làm việc
git add <file-1> <file-2> ...
git commit -m "<type>(<scope>): <mo-ta-ngan>"
git push -u origin <type>/<ten-nhanh>
```
