# Implementation Plan `013`: Khắc phục `BUG-001..003` trên `SCR-05` & Public QR State

- **Spec:** [spec.md](./spec.md) · **Hiến pháp:** [CONSTITUTION.md](../CONSTITUTION.md)

---

## 1. Hợp đồng API & Kiến trúc thay đổi

### Backend (`com.qros.modules.table`)
- `GET /api/v1/public/tables/{tableCode}/session-state?sig={sig}` (`sig` optional):
  - Bổ sung trường `boolean qrValid` vào `TableSessionStateResponse`.
  - Tính `qrValid = tableQrSecurityService == null || tableQrSecurityService.isSignatureValid(tableCode, signature)`.
  - Ràng buộc `canStartSession = tableActive && qrValid` và `canOrder = tableActive && qrValid && session != null`.
  - Không đổi DB schema (không cần Flyway migration).

### Frontend (FSD `entities/table` → `features/customer-menu` → `shared/lib/i18n`)
- **i18n (`shared/lib/i18n`):** Thêm namespace `customerMenu` đồng bộ ở `vi.js` & `en.js`.
- **Entity (`entities/table`):** `tableService.getSessionState(tableCode, sig)` truyền `params: sig ? { sig } : undefined`; `useTableSessionQuery` thêm `sig` vào `queryKey` và map `qrValid` vào `tableInfo`.
- **Feature (`features/customer-menu`):**
  - `lib/menuFilterHelpers.js`: hàm thuần `normalizeSearchText`, `filterCustomerMenuItems`, `resolveCustomerOrderingBlock`.
  - `CustomerMenuV2Header.jsx`: nút đổi ngôn ngữ `VI/EN` xếp dọc ngay dưới nút chế độ sáng/tối + song ngữ `VI/EN`.
  - `OrderingUnavailableBanner.jsx`: hiển thị cảnh báo rõ ràng (gồm *"liên hệ nhân viên"* / *"contact staff"*) khi `invalidQr` hoặc `tableInactive` hoặc `maintenanceMode`.
  - `CustomerMenuV2.jsx`, `CategoryFilterV2.jsx`, `ComboSectionV2.jsx`, `ComboCardV2.jsx`, `RecommendationSectionV2.jsx`, `MenuItemGridV2.jsx`, `MenuCardV2.jsx`: lọc danh mục + `Empty State` + nút `Xóa bộ lọc` (không thêm thanh tìm kiếm để giữ gọn bố cục mobile v2), song ngữ `VI/EN`, và khóa nút thêm/tùy chọn món (`disabled`) khi QR không hợp lệ hoặc bàn tạm ngưng.

---

## 2. Danh sách File Thêm / Sửa chính xác

| Tầng | File | Thao tác |
|---|---|---|
| Backend | `backend/src/main/java/com/qros/modules/table/dto/response/TableSessionStateResponse.java` | Sửa (thêm `boolean qrValid`) |
| Backend | `backend/src/main/java/com/qros/modules/table/service/TableSessionService.java` | Sửa (`getPublicState(tableCode, signature)`) |
| Backend | `backend/src/main/java/com/qros/modules/table/controller/PublicTableSessionController.java` | Sửa (nhận `@RequestParam(required = false) String sig`) |
| Backend Test | `backend/src/test/java/com/qros/modules/table/service/TableSessionServiceTest.java` | Sửa (thêm 3 unit test `getPublicState` với `sig` hợp lệ, sai `sig`, bàn `INACTIVE`) |
| Frontend i18n | `frontend/src/shared/lib/i18n/locales/vi.js`, `en.js` | Sửa (thêm namespace `customerMenu`) |
| Frontend Entity | `frontend/src/entities/table/api/tableService.js`, `tableSessionQueries.js` | Sửa (truyền & expose `sig` / `qrValid`) |
| Frontend Feature | `frontend/src/features/customer-menu/lib/menuFilterHelpers.js` | Thêm (helper thuần lọc món & kiểm tra trạng thái khóa đặt món) |
| Frontend Feature | `frontend/src/features/customer-menu/model/useCustomerMenuSession.js` | Sửa (truyền `sig` hiệu lực vào `useTableSessionQuery`) |
| Frontend UI | `frontend/src/features/customer-menu/ui/OrderingUnavailableBanner.jsx`, `ui/v2/CustomerMenuV2.jsx`, `CustomerMenuV2Header.jsx`, `CategoryFilterV2.jsx`, `ComboSectionV2.jsx`, `ComboCardV2.jsx`, `RecommendationSectionV2.jsx`, `MenuItemGridV2.jsx`, `MenuCardV2.jsx` | Sửa (`BUG-001`, `BUG-002`, `BUG-003`) |
| Frontend Test | `frontend/tests/unit/customerMenuHelpers.test.js` | Thêm (unit test lọc tìm kiếm, trạng thái khóa QR/bàn, từ điển `VI/EN`) |
| QA E2E | `scripts/qa_e2e_baseline_batch1.js` | Sửa (kiểm chứng bấm đổi `VI/EN` ở `TC-000-001` & lọc danh mục rỗng + bấm `Xóa bộ lọc` ở `TC-000-017`) |

---

## 3. Kiểm tra nhanh Hiến pháp (`CONSTITUTION.md`)

| Nguyên tắc | Đáp ứng |
|---|---|
| Ranh giới module & không cyclic BE | Chỉ sửa nội bộ `com.qros.modules.table`, giữ ArchUnit `0` cycle |
| Ngôn ngữ Backend | Toàn bộ thông báo/chú thích BE bằng tiếng Anh (`BackendMessageLanguageTest`) |
| FSD Frontend 1 chiều + Public API | Chỉ import qua `@shared/lib/i18n`, `@shared/hooks/...`, `@entities/table`, intra-slice `@features/customer-menu/...` |
| Song ngữ `VI`/`EN` | Đầy đủ `vi.js` & `en.js` |
| DoD CI | `mvn -f backend/pom.xml --batch-mode verify` + `npm --prefix frontend test && lint && build` + QA Run #3 Playwright E2E |
