# Báo cáo dựng phần DÙNG CHUNG trên Figma — Page `0 - Share`

- **Figma file:** `ECZUd4VgUKBkklE2qMesOV` (QROS)
- **Page đích:** `0 - Share` (`580:3645`)
- **Chế độ màu:** Light + Dark (bind 100% vào collection `QROS Semantic` `VariableCollectionId:479:40` — mode Light `479:1` / Dark `479:2`, cùng `QROS Layout` `VariableCollectionId:479:67`, `QROS/*` Text Styles & Effect Styles).

---

## 1. Danh sách 6 Role và nguồn trong code

| Mã | Role | Mô tả | Nền tảng | File nguồn (`file:dòng`) |
| :--- | :--- | :--- | :--- | :--- |
| `PER-01` | **Customer** | Thực khách quét QR tại bàn, không cần đăng nhập; xem thực đơn, gọi món, gọi nhân viên, tự thanh toán | Mobile Web / PWA | `docs/knowledge/01-po/personas.md:40-54`, `frontend/src/app/router.jsx:67-68` |
| `PER-02` | **STAFF** | Nhân viên phục vụ sàn: sơ đồ bàn, đặt món hộ, gộp bàn, đơn mang về, xử lý yêu cầu bàn | Web Desktop + Mobile/Capacitor (`<=860px`) | `backend/.../UserRole.java:7`, `frontend/src/app/router.jsx:110-116`, `frontend/src/widgets/admin-layout/ui/AdminLayout.jsx:29` |
| `PER-03` | **CHEF** | Đầu bếp / Bếp trưởng (KDS): màn hình bếp 3 cột, gom mẻ, báo hết món, quản lý kho | Web Desktop/Tablet + Mobile | `backend/.../UserRole.java:8`, `frontend/src/app/router.jsx:118-121` |
| `PER-04` | **CASHIER** | Thu ngân quầy: bàn, đơn mang về, yêu cầu bàn, thanh toán tiền mặt/VietQR, lịch sử hóa đơn | Web Desktop + Mobile | `backend/.../UserRole.java:6`, `frontend/src/app/router.jsx:106-116` |
| `PER-05` | **MANAGER** | Quản lý cửa hàng: vận hành, thực đơn, kho, nhân sự, khuyến mãi, thống kê | Web Desktop + Mobile | `backend/.../UserRole.java:5`, `frontend/src/app/router.jsx:92-121` |
| `PER-06` | **ADMIN** | Chủ nhà hàng: toàn quyền hệ thống, cấu hình nhà hàng (`/admin/settings`), bảo mật 2FA OTP, thống kê/AI | Web Desktop + Mobile | `backend/.../UserRole.java:4`, `frontend/src/features/settings-management/ui/SettingsManagement.jsx:44` |

---

## 2. Ma trận Mục dùng chung × 6 Role

| Nhóm | Mục dùng chung | Customer | STAFF | CHEF | CASHIER | MANAGER | ADMIN | Tỷ lệ |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Xác thực** | Đăng nhập (`/login`) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Xác thực** | Xác thực 2 bước 2FA OTP (`/login`) | - | (hỗ trợ) | (hỗ trợ) | (hỗ trợ) | (hỗ trợ) | ✓ | Nội bộ |
| **Xác thực** | Quên mật khẩu (`/forgot-password`) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Xác thực** | Đặt lại mật khẩu (`/reset-password`) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Layout** | `AdminLayout` Desktop & Mobile (`AdminSidebar`, `AdminHeader`, `AdminMobileHeader`, `AdminMobileBottomNav`, `AdminMoreSheet`) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Tài khoản** | Hồ sơ cá nhân & Đổi mật khẩu (`/admin/profile`) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Cài đặt** | Tùy chọn cá nhân (`/admin/settings` tab `preferences`: Dark mode, VI/EN, Âm thanh) | - | ✓ | ✓ | ✓ | ✓ | ✓ | 5/6 |
| **Thông báo** | `Toast` hệ thống, `OfflineIndicator`, `GlobalConfirmModal`, `GlobalStatusModal` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **6/6** |
| **Thông báo** | Hàng đợi yêu cầu bàn (`/admin/service-requests`) | - | ✓ | - | ✓ | ✓ | ✓ | 4/6 |
| **Trạng thái** | `SystemErrorPage` (403, 404, 500/503, Offline, Runtime), `LoadingScreen`, `EmptyState` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **6/6** |

---

## 3. Danh sách đã dựng trên Page `0 - Share` (`580:3645`)

### Các Section (`SECTION`)
- `Component dùng chung` — `581:3645` (Note: `581:3646`)
- `Xác thực` — `581:3652` (Note: `581:3653`)
- `Layout & điều hướng` — `581:3659` (Note: `581:3660`)
- `Tài khoản & cài đặt` — `581:3666` (Note: `581:3667`)
- `Thông báo` — `581:3673` (Note: `581:3674`)
- `Trạng thái hệ thống` — `581:3680` (Note: `581:3681`)

### Màn hình đã dựng
| Tên Frame | Node ID | Nguồn code |
| :--- | :--- | :--- |
| `Xác thực / Login / Desktop / Light` | `583:391` | `frontend/src/pages/auth/LoginPage.jsx`, `LoginCredentialsForm.jsx`, `QrosAuthShell.jsx` |
| `Xác thực / Login / Desktop / Dark` | `583:414` | `frontend/src/pages/auth/LoginPage.jsx` (`QROS Semantic` Dark) |
| `Xác thực / Login / Mobile / Light` | `583:437` | `frontend/src/pages/auth/LoginPage.jsx`, `QrosAuthShell.jsx` |
| `Xác thực / Login 2FA OTP / Desktop / Light` | `583:475` | `frontend/src/features/auth/ui/LoginTwoFactorForm.jsx` |
| `Xác thực / Quên mật khẩu / Desktop / Light` | `583:495` | `frontend/src/pages/auth/ForgotPasswordPage.jsx` |
| `Xác thực / Đặt lại mật khẩu / Desktop / Light` | `583:513` | `frontend/src/pages/auth/ResetPasswordPage.jsx` |
| `Layout & điều hướng / AdminLayout / Desktop / Light` | `583:534` | `frontend/src/widgets/admin-layout/ui/AdminLayout.jsx`, `AdminSidebar.jsx`, `AdminHeader.jsx`, `AdminFooter.jsx` |
| `Layout & điều hướng / AdminLayout / Desktop / Dark` | `583:572` | `frontend/src/widgets/admin-layout/ui/AdminLayout.jsx` (`QROS Semantic` Dark) |
| `Layout & điều hướng / AdminLayout (Sidebar Thu gọn & Search Mở) / Desktop / Light` | `583:610` | `frontend/src/widgets/admin-layout/ui/AdminSidebar.jsx`, `AdminHeader.jsx` |
| `Layout & điều hướng / AdminLayout / Mobile / Light` | `583:639` | `frontend/src/widgets/admin-layout/ui/AdminMobileHeader.jsx`, `AdminMobileBottomNav.jsx` |
| `Layout & điều hướng / AdminMoreSheet (Mở) / Mobile / Light` | `583:717` | `frontend/src/widgets/admin-layout/ui/AdminMoreSheet.jsx` |
| `Tài khoản & cài đặt / Hồ sơ cá nhân / Desktop / Light` | `584:417` | `frontend/src/features/profile-management/ui/ProfileManagement.jsx` |
| `Tài khoản & cài đặt / Hồ sơ cá nhân / Desktop / Dark` | `584:461` | `frontend/src/features/profile-management/ui/ProfileManagement.jsx` (`QROS Semantic` Dark) |
| `Tài khoản & cài đặt / Hồ sơ cá nhân / Mobile / Light` | `584:505` | `frontend/src/features/profile-management/ui/ProfileManagement.jsx` |
| `Tài khoản & cài đặt / Tùy chọn cá nhân / Desktop / Light` | `584:624` | `frontend/src/features/settings-management/ui/tabs/PreferencesTab.jsx` |
| `Tài khoản & cài đặt / Tùy chọn cá nhân / Desktop / Dark` | `584:651` | `frontend/src/features/settings-management/ui/tabs/PreferencesTab.jsx` (`QROS Semantic` Dark) |
| `Thông báo / Toast & OfflineIndicator / Desktop / Light` | `584:678` | `frontend/src/app/providers.jsx:16-30`, `frontend/src/shared/ui/OfflineIndicator.jsx` |
| `Thông báo / GlobalConfirmModal & GlobalStatusModal / Desktop / Light` | `584:690` | `frontend/src/shared/ui/GlobalConfirmModal.jsx`, `GlobalStatusModal.jsx` |
| `Thông báo / Yêu cầu bàn (4/6 roles) / Mobile / Light` | `584:720` | `frontend/src/features/service-requests/ui/ServiceRequestQueue.jsx` |
| `Trạng thái hệ thống / 403 Không có quyền / Desktop / Light` | `584:806` | `frontend/src/pages/system/UnauthorizedPage.jsx`, `SystemErrorPage.jsx` |
| `Trạng thái hệ thống / 404 Không tìm thấy / Desktop / Dark` | `584:817` | `frontend/src/pages/system/NotFoundPage.jsx`, `SystemErrorPage.jsx` (`QROS Semantic` Dark) |
| `Trạng thái hệ thống / 503 Bảo trì / Mobile / Light` | `584:828` | `frontend/src/pages/system/SystemStatusPage.jsx`, `frontend/src/shared/lib/systemErrors.js:106-114` |
| `Trạng thái hệ thống / Loading & EmptyState / Desktop / Light` | `584:855` | `frontend/src/app/router.jsx:37-44`, `frontend/src/shared/ui/EmptyState.jsx` |

---

## 4. Component mới tạo và Component hiện có đã tái sử dụng

### Component mới tạo (trên `0 - Share` → `Component dùng chung`)
| Component | Node ID | Nguồn code |
| :--- | :--- | :--- |
| `Shared/Button` | `583:300` | `frontend/src/shared/ui/SaveButton.jsx:9-33`, `SystemErrorPage.jsx:68-75` |
| `Shared/TextField` | `583:318` | `frontend/src/shared/ui/form/TextField.jsx:11-59`, `formStyles.js:1-11` |
| `Shared/StatusBadge` | `583:333` | `frontend/src/shared/ui/StatusBadge.jsx:34-56` |
| `Shared/Toast` | `583:342` | `frontend/src/app/providers.jsx:16-30`, `toast.js:4-14` |
| `Shared/OfflineBanner` | `583:343` | `frontend/src/shared/ui/OfflineIndicator.jsx:24-34` |
| `Shared/EmptyState` | `583:355` | `frontend/src/shared/ui/EmptyState.jsx:3-22` |
| `Shared/Modal` | `583:385` | `frontend/src/shared/ui/ConfirmModal.jsx`, `StatusModal.jsx` |
| `Shared/SegmentedTabs` | `583:386` | `frontend/src/shared/ui/SegmentedTabs.jsx` |

### Component hiện có đã tái sử dụng (từ `1 - Customer` & `2 - Admin`)
- `Mobile/StatusBar` (`527:324`) — Light/Dark
- `Mobile/HomeIndicator` (`527:329`) — Light/Dark
- `Admin/MobileHeader` (`555:328`) — Online/Offline
- `Admin/MobileBottomNav` (`555:476`) — Overview/Orders/Kitchen/More
- `Admin/ServiceRequestCard` (`570:2785`)

---

## 5. Ghi chú kỹ thuật, mục bỏ qua & điểm chưa thống nhất trong code

1. **Tình trạng Design System trên Figma:** Page `Design System` (`107:580`) đã có đủ Variables (`QROS Semantic`, `QROS Primitives`, `QROS Layout`), Text Styles (20) và Effect Styles (8), nhưng chưa có sẵn `COMPONENT_SET` cho các primitive (`Button`, `TextField`, `Toast`, `Modal`, `EmptyState`, `StatusBadge`). Do quy tắc không sửa/thêm node trên các page khác, toàn bộ component dùng chung còn thiếu đã được dựng mới ngay trong section `Component dùng chung` của page `0 - Share`.
2. **Mục bỏ qua theo nguyên tắc "chỉ đưa phần dùng chung":**
   - `CustomerMenuHeader` (nút chuyển Light/Dark & VI/EN của Customer) chỉ dành riêng cho `PER-01` Customer, khác hoàn toàn giao diện `PreferencesTab` của 5 role nội bộ → không đưa vào `0 - Share`.
   - Các tab cấu hình nhà hàng trong `/admin/settings` (7 tab dành riêng cho `ADMIN`) → không đưa vào `0 - Share` (chỉ giữ `PreferencesTab` dùng chung 5/6 role).
   - Chuông thông báo dropdown nội bộ: không tồn tại trong source code hiện tại (`frontend/src/` chỉ dùng `Toaster`, `OfflineIndicator`, `GlobalStatusModal`, và hàng đợi `ServiceRequestQueue`).
3. **Chỗ code không thống nhất giữa các role:**
   - **Ngôn ngữ & Dark Mode:** 5 role nội bộ dùng `PreferencesTab` (`/admin/settings` + `useAdminPreferences`), trong khi `Customer` dùng 2 nút tròn trực tiếp trên `CustomerMenuHeader` (`Sun/Moon` và `VI/EN`) nhưng vẫn đọc/ghi cùng `dark` class trên `document.documentElement`.
   - **Mobile Bottom Navigation:** `AdminMobileBottomNav` đổi tập tab cứng theo nhóm role (`CHEF`: Bếp/Kho/Hồ sơ; `STAFF/CASHIER`: Bàn/Đơn/Yêu cầu; `MANAGER/ADMIN`: Tổng quan/Đơn/Bếp).
