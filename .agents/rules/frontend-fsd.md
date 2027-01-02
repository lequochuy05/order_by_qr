---
trigger: glob
globs: "frontend/src/**"
---

# Frontend Feature-Sliced Design (FSD) Rules (`frontend/src/**`)

Quy tắc kiến trúc này được khóa tự động bằng ESLint trong `frontend/eslint.config.js`. Vi phạm bất kỳ điều nào bên dưới sẽ làm fail `npm --prefix frontend run lint`.

## 1. Quy tắc Import Một Chiều (Strict Layer Hierarchy)

Luồng phụ thuộc duy nhất được phép đi từ trên xuống dưới:

```text
app  ->  pages  ->  widgets  ->  features  ->  entities  ->  shared
```

| Tầng | Path Alias | Được phép import từ | Cấm import từ |
|---|---|---|---|
| `app` | `@app` | `pages`, `widgets`, `features`, `entities`, `shared` | *(tầng cao nhất)* |
| `pages` | `@pages` | `widgets`, `features`, `entities`, `shared` | `@app` |
| `widgets` | `@widgets` | `widgets` (Public API), `features`, `entities`, `shared` | `@app`, `@pages` |
| `features` | `@features` | `entities`, `shared` | `@app`, `@pages`, `@widgets`, **`@features/<slice-khác>`** |
| `entities` | `@entities` | `shared` | `@app`, `@pages`, `@widgets`, `@features`, **`@entities/<slice-khác>`** |
| `shared` | `@shared` | *(nội bộ `@shared` & thư viện ngoài)* | `@app`, `@pages`, `@widgets`, `@features`, `@entities` |

## 2. Cấm Import Chéo Slice Cùng Tầng (`entities` & `features`)

- Một slice trong `src/entities/<slice>` **tuyệt đối không** import từ bất kỳ entity slice khác (`@entities/<other>`).
- Một slice trong `src/features/<slice>` **tuyệt đối không** import từ bất kỳ feature slice khác (`@features/<other>`).
- Khi cần ghép hoặc điều phối nhiều `features` / `entities` với nhau, đưa phần ghép nối lên tầng `widgets/` hoặc `pages/`.

## 3. Layer Aliases & Public API Barrel (`index.js`)

- **Cấm deep relative imports (`../../*` trở lên):** Luôn dùng alias đã cấu hình trong `frontend/vite.config.js`: `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.
- **Public API Barrel bắt buộc:** Khi import từ một slice bên ngoài thuộc `@entities/*`, `@features/*`, hoặc `@widgets/*`, **chỉ được import từ root barrel** (ví dụ `@entities/order`, `@features/auth`, `@widgets/admin-layout`), **cấm** trọc sâu vào đường dẫn nội bộ (`@entities/order/model/...`).
- Chỉ được phép import đường dẫn sâu bên trong **chính slice hiện tại** (intra-slice import, ví dụ trong `features/settings-management` được import `@features/settings-management/lib/...`).
- Mọi slice mới tạo trong `entities/`, `features/`, `widgets/` phải có file `index.js` export rõ ràng Public API.

## 4. UI Tokens & i18n

- **Design Tokens & Light/Dark:** Dùng semantic theme tokens trong `frontend/src/app/styles/tokens.css` (`@theme`, `:root`, `.dark`, được import qua `frontend/src/app/styles/index.css`) hỗ trợ đầy đủ Light/Dark đạt tương phản WCAG AA; **không hardcode mã màu hex** trong component. Ưu tiên tái sử dụng component & style chuẩn trong `@shared/ui` (kiểm tra tự động một phần qua `frontend/tests/unit/designSystem.test.js`).
  - **Tương phản chữ Dark Mode:** Với chữ/viền nhấn xanh trên nền thẻ (`--qros-white` / `--qros-cream`), **bắt buộc dùng `--qros-forest-ink`** (tự đổi `#17482a` ↔ `#c3d62f`), **không** dùng `--qros-forest` cho chữ trực tiếp; với nhãn nền cam nhạt (`bg-[var(--qros-orange)]/10`), thêm `dark:text-[var(--brand-secondary-hover)]` để đạt WCAG AA (`≥ 4.5:1`).
  - **Khớp nhãn enum Backend ↔ Frontend:** Mọi map nhãn hiển thị cho enum backend (vd. `StockMovementType`, `OrderStatus`) phải đối chiếu trực tiếp file enum Java tương ứng và có unit test khóa đủ từng giá trị (tránh lộ mã thô như `CONSUME`).
- **Song ngữ i18n (`VI`/`EN`):** Mọi chuỗi hiển thị mới cho người dùng bắt buộc đi qua hook `useTranslation` từ `@shared/lib/i18n` và cập nhật đồng bộ đủ cả 2 từ điển `frontend/src/shared/lib/i18n/locales/vi.js` và `frontend/src/shared/lib/i18n/locales/en.js`.

### 4.1. Phân trang Chuẩn (Offset vs Cursor)
- **Offset (`PaginationControls` + `PageResponse<T>`):** Dùng cho danh mục hữu hạn/quản trị theo trang (Danh mục, Combo, Thực đơn, Kho, Voucher, Billing, Sơ đồ bàn chi tiết **`24`**, sơ đồ gọn **`48`**). Luôn đọc `data?.number` (`0`-indexed), `totalPages`, `totalElements`, `size` — **không** phải `page`.
- **Cursor / Keyset (`CursorLoadMoreBar` + `CursorPageResponse<T>`):** Dùng cho luồng dữ liệu tăng vô hạn theo thời gian (`OrderHistory=25`, `RevenueStats=20`, `StockMovement=20`, `SecurityAuditLog=25`, tối đa `100`). Tái sử dụng `CursorLoadMoreBar` từ `@shared/ui` và `deduplicate` theo `id` ở phía client; với bảng có nhóm theo ngày, chuẩn hóa `createdAt` về `YYYY-MM-DD` trước khi gom để tránh lặp tiêu đề ngày.

## 5. Kiểm chứng Bắt buộc trước khi Hoàn tất

Sau khi sửa code trong `frontend/src/**`, chạy đủ:
- `npm --prefix frontend run lint` (xác minh FSD layer, cross-slice, Public API & React hooks)
- `npm --prefix frontend test` (`node tests/run-tests.js`) — **khi thêm file unit test mới trong `frontend/tests/unit/*.test.js`, bắt buộc đăng ký `import './unit/<ten-file>.test.js';` vào `frontend/tests/run-tests.js`** (runner không tự quét thư mục) và đối chiếu tổng số test tăng tương ứng.
- `npm --prefix frontend run build`
- **Khi xóa hoặc đổi tên hàm/wrapper trong `*Service.js` hoặc export dùng chung:** **Không** chỉ dùng `grep` 1 dòng — bắt buộc quét đệ quy toàn bộ `frontend/src/**/*.{js,jsx}` bằng regex đa dòng (`\s*\.\s*`, vd. `/authService\s*\.\s*refresh\s*\(/`) và thêm unit test hồi quy chặn tái diễn (tham chiếu `frontend/tests/unit/apiCleanupPhase1.test.js`).
