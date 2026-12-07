# Test Report — `000-baseline`

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6) · **Run #3 (Re-test sau Spec `013`) — Đợt 1 (`37` TC `P0` `Approved`)**
> **Quy tắc:** không ghi `PASS` cho TC chưa chạy; mỗi kết quả kèm lệnh/test/ảnh thật. `67` TC `Draft` giữ nguyên `NOT RUN`. **✅ GATE 4 (Run #3) — ĐÃ XÁC NHẬN** bởi **Lê Quốc Huy** (`2026-12-07`): **`Đạt`** cho Đợt 1 (`37/37 PASS`, đóng `BUG-001..003` `Verified`) & đã đồng bộ `SB-013-01`, `SB-013-02`, `SB-QA-03`.

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Lần chạy # / Ngày | **Run #3** (`2026-12-07 10:36:13 +07:00`, re-test sau Spec [013](../../05-specs/013-scr05-qa-bugfixes/spec.md); nối tiếp **Run #1** `2026-12-06 20:09` & **Run #2** `2026-12-06 20:52`) |
| Commit nền & phạm vi thay đổi | `60869b8` + bản sửa `Spec 013` (`BUG-001..003` & điều chỉnh `VI/EN` dưới nút chế độ tối, bỏ thanh tìm kiếm) |
| Môi trường & lệnh chạy thật (Run #3) | 1. `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify` — **BUILD SUCCESS** (`01:13 min` tại `10:11:39 +07:00`): Spotless clean (`632` Java + `1` POM); Surefire `413` tests (`0` fail, `0` skipped — gồm `+3` test mới trong `TableSessionServiceTest`); Failsafe Testcontainers IT `8` tests (`PostgresFlywayAndDomainIT` `5` + `RedisAuthAndConcurrencyIT` `3`) → **Tổng BE: `421/421` PASS**.<br/>2. `npm --prefix frontend test` — **`191/191` PASS** (`0` fail, `0` skipped, `410.08 ms` — gồm `+4` test mới trong `customerMenuHelpers.test.js`).<br/>3. `npm --prefix frontend run lint && npm --prefix frontend run build` — **Exit `0`** (ESLint clean; Vite + PWA `built in 3.96s`, precache `75 entries / 1625.98 KiB`).<br/>4. `node scripts/qa_e2e_baseline_batch1.js` — Playwright Chromium headless trên `http://localhost:5173` & `http://localhost:8080` (bàn thật `TB-B02`, 4 tài khoản `CHEF`/`STAFF`/`CASHIER`/`MANAGER`), lưu JSON & PNG tại `artifacts/qa-e2e/000-baseline/`. |
| Dịch vụ ngoài | PayOS dùng **Mock webhook** (`OQ-17`); AI dùng **mock/unit gateway**. |
| Người chạy / Người duyệt | **QA Agent** *(thực thi lệnh & lập báo cáo)* / **Lê Quốc Huy** *(đã duyệt Gate 4 Run #1, Run #2 & **Run #3 ngày `2026-12-07`**)* |
| Điều kiện vào (Gate 1–3) | ✅ **Gate 1 Đã duyệt** (`OQ-01..17`) · ✅ **Gate 2 Đã duyệt** · ✅ **Gate 3 Đã duyệt Đợt 1** (`37/57` TC `P0`). |

## 2. Tóm tắt (sau Run #3 — Đợt 1)

| Chỉ số | Giá trị |
|---|---|
| Tổng TC / `Approved` (Đợt 1) / `Draft` (Đợt 2) | `104` / `37` / `67` |
| Kết quả trong `37` TC `Approved` | **`37` PASS** (`31` Backend/FE CI từ Run #1–#3 + `6` Playwright E2E Run #3) · **`0` FAIL** · **`0` BLOCKED** · **`0` NOT RUN** |
| Kết quả trong `67` TC `Draft` (Đợt 2) | **`67` NOT RUN** *(chưa qua Gate 3)* |
| Theo ưu tiên `P0` (`57`) / `P1` (`47`) | `P0`: `37 PASS`, `0 FAIL`, `20 NOT RUN` (`Draft`) · `P1`: `47 NOT RUN` (`Draft`) |
| Độ bao phủ AC Đợt 1 (`Approved`) | **`37 / 37` AC Đạt** (`37 / 104` toàn hệ thống) |
| `BUG` mở / đã đóng | **`0` mở** (Critical `0`, Major `0`, Minor `0`, Trivial `0`) · Đã verify đóng `3` bug (`BUG-001`, `BUG-002`, `BUG-003`) |
| Đối chiếu Exit Criteria ([test-plan.md](./test-plan.md) mục 5) | **Đạt cho Đợt 1** *(đã xác nhận Gate 4 Run #3 ngày `2026-12-07`: 100% `37` TC `Approved` Đợt 1 `PASS`, `0` BUG mở; Exit Criteria toàn hệ thống 104 TC còn chờ duyệt & chạy `67` TC Đợt 2)* |

## 3. Kết quả chi tiết (`37` TC `Approved` Đợt 1)

| TC | Kết quả | Lệnh / Bằng chứng (`60869b8` + `Spec 013`, `2026-12-07`) | BUG | Ghi chú phạm vi |
|---|---|---|---|---|
| `TC-000-001` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` · [tc-000-001-scr05-menu.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png) | `BUG-001` *(Verified)* | `SCR-05` hiển thị `Bàn B02`, `25` nút món, và nút `VI/EN` chuyển đổi ngôn ngữ thực sự `VI ↔ EN` (`DANH SÁCH MÓN/Bàn ↔ MENU/Table`). |
| `TC-000-002` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `TableSessionServiceTest#getPublicStateMarksQrInvalidAndBlocksStartWhenSignatureTampered` · [tc-000-002-invalid-qr.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-002-invalid-qr.png) | `BUG-002` *(Verified)* | Mở QR chữ ký giả khóa ngay toàn bộ nút đặt món (`enabledAddButtonCountOnLoad: 0`) và hiện cảnh báo đỏ mời liên hệ nhân viên ngay khi tải `SCR-05`. |
| `TC-000-003` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · [offline](../../../../artifacts/qa-e2e/000-baseline/tc-000-003-offline.png), [404](../../../../artifacts/qa-e2e/000-baseline/tc-000-003-404.png), [500](../../../../artifacts/qa-e2e/000-baseline/tc-000-003-500.png) | — | Cả 3 màn hình `SCR-08`/`SCR-07`/`SCR-09` hiển thị thân thiện, có nút thử lại/trang chủ, `0` `pageerror`. |
| `TC-000-004` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · [chef](../../../../artifacts/qa-e2e/000-baseline/tc-000-004-redirect-chef.png), [staff](../../../../artifacts/qa-e2e/000-baseline/tc-000-004-redirect-staff.png), [cashier](../../../../artifacts/qa-e2e/000-baseline/tc-000-004-redirect-cashier.png), [manager](../../../../artifacts/qa-e2e/000-baseline/tc-000-004-redirect-manager.png) | — | Cả 4 vai trò login HTTP `200` và điều hướng đúng (`CHEF`→`/admin/kitchen`, `STAFF`/`CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard`). |
| `TC-000-005` | `PASS` | `mvn verify`: `AccountLockoutServiceTest#recordFailedAttemptThrowsAccountLockedWhenThresholdReached`, `AuthServiceTest#loginWhenAccountIsLockedThrowsAccountLocked` | — | Xác minh logic khóa sau ngưỡng `5` lần sai (`15` phút). |
| `TC-000-006` | `PASS` | `mvn verify`: `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest` · `npm test`: `frontendHardening.test.js` | — | Xác minh RBAC 6 vai trò cả tầng Spring Security lẫn guard UI. |
| `TC-000-007` | `PASS` | `mvn verify`: `UserServiceTest#updateCannotDemoteLastActiveManager`, `updateCannotDeactivateLastActiveManager`, `deleteRejectsSelfDelete`, `deleteRejectsLastActiveManager` | — | Bảo vệ quyền quản trị tối thiểu (`BR-04`). |
| `TC-000-008` | `PASS` | `mvn verify`: `RedisAuthAndConcurrencyIT#multiDeviceRefreshTokensRotateIndependentlyAndRevokeAllClearsEveryDevice`, `RefreshTokenServiceTest#refreshTokenIssuedBeforePasswordChangeCannotBeRefreshed`, `UserServiceTest#updateRevokesTokensWhenUserDeactivated` | — | Chạy trên **Redis 7 thật** (Testcontainers). |
| `TC-000-009` | `PASS` | `mvn verify`: `AuthServiceTest#loginWithAdminRoleInitiates2faAndReturnsPreAuthTokenWithoutSessionTokens`, `Admin2faServiceTest#initiate2faStoresHashedOtpInHashAndSetsEmailCooldown` | — | Chế độ mock mail; xác minh phát sinh pre-auth token & OTP hash. |
| `TC-000-010` | `PASS` | `mvn verify`: `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis`, `Admin2faServiceTest#verify2faWithValidOtpExecutesAtomicLuaScriptWithSha256Hash`, `AuthServiceTest#complete2faLoginWithActiveAdminIssuesAccessToken` | — | Xác minh Lua script OTP trên **Redis 7 thật** (Testcontainers). |
| `TC-000-011` | `PASS` | `mvn verify`: `Admin2faServiceTest#resend2faDuringCooldownThrowsCooldownError`, `verify2faWhenMaxAttemptsReachedThrowsTooManyAttempts`, `initiate2faCleansUpTicketAndThrowsDependencyUnavailableWhenMailFails`, `RedisAuthAndConcurrencyIT` | — | Cooldown `60s`, tối đa `5` lần sai, rollback khi gửi mail lỗi. |
| `TC-000-015` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · [options](../../../../artifacts/qa-e2e/000-baseline/tc-000-015-options-modal.png), [cart](../../../../artifacts/qa-e2e/000-baseline/tc-000-015-cart-note.png) | — | Chọn `Trân Châu Hoàng Kim · +8.000`, `TẠM TÍNH` cập nhật `39.000 VND → 47.000 VND`, lưu ghi chú `Ít cay, không hành` trong giỏ `Bàn B02`. |
| `TC-000-016` | `PASS` | `mvn verify`: `PublicCatalogServiceTest#getCatalogFiltersUnavailableItemsAndHidesCombosWhenDisabled`, `getCombosAppliesInventoryAvailability`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | — | Xác minh cascade trạng thái hết hàng ở Backend & hiển thị `HẾT MÓN`. |
| `TC-000-017` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` · [tc-000-017-search-empty.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-017-search-empty.png) | `BUG-003` *(Verified)* | Chọn danh mục trống hiển thị `Empty State` thân thiện + nút `Xóa bộ lọc`, bấm vào khôi phục đủ `25` nút món (không có thanh tìm kiếm theo `SB-013-02`). |
| `TC-000-018` | `PASS` | `npm test`: `wave2Hardening.test.js` (`CartModal`, `selectBestActivePromotion`), `promotion.test.js` · `mvn verify`: `InventoryAvailabilityServiceTest#getComboAvailabilityReturnsFalseWhenAnyConstituentDishIsUnavailable` | — | Xác minh combo stepper, trạng thái hết hàng và lịch Giờ vàng. |
| `TC-000-021` | `PASS` | `mvn verify`: `OrderCreationServiceTest#createOrderBatchLoadsSelectedOptionValuesOnceForAllItems`, `createCustomerOrderMergesDuplicatesInSameRequestIntoSingleItemWithinSameBatch` | — | Xác minh tạo đợt gọi và gộp dòng trùng trong cùng batch. |
| `TC-000-022` | `PASS` | `mvn verify`: `PostgresFlywayAndDomainIT#idempotencyClaimBlocksActiveDuplicateAndReclaimsExpiredKeyImmediately`, `IdempotencyServiceTest#storesSuccessfulResponseAndRunsActionOnce`, `rejectsSameKeyWithDifferentPayload` | — | Chạy trên **PostgreSQL 16 thật** (Testcontainers). |
| `TC-000-023` | `PASS` | `mvn verify`: `OrderCreationServiceTest#createCustomerOrderWithAdditionalItemsAssignsToNewBatchWithoutOrphanedBatches`, `OrderStatusServiceTest#addingPendingItemReopensAwaitingPaymentOrderToServing` | — | Gọi thêm nhiều đợt chung hóa đơn & mở lại trạng thái từ chờ thanh toán. |
| `TC-000-024` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue025_operatingHoursValidatorBlocksOutsideWindowIncludingOvernightSupport` | — | Xác minh chặn đặt QR ngoài giờ (gồm ca qua đêm). |
| `TC-000-040` | `PASS` | `mvn verify`: `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | — | Giữ/trừ tồn kho theo BOM và cascade trạng thái món. |
| `TC-000-041` | `PASS` | `mvn verify`: `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory`, `OrderStatusServiceTest#cancelOrderRestoresOnlyReservableItems`, `deleteOrderRestoresOnlyReservableItems` | — | Hoàn trả tồn kho khi hủy món / hủy đơn. |
| `TC-000-042` | `PASS` | `mvn verify`: `RecipeMapperTest#toResponseIncludesStockStatusForKitchenViewer`, `toResponseMarksOutOfStockWhenAvailableIsZero`, `AiExecutiveInsightsServiceTest` (`lowStockThreshold = 5.000`) | — | Kiểm chứng cờ `lowStock` & `outOfStock` với ngưỡng `5`. |
| `TC-000-059` | `PASS` | `mvn verify`: `OrderPricingServiceTest#previewStaffOrderAutomaticallyAppliesPromotionAndStacksVoucher`, `AuditHardeningFinancialTest#orderPricingCalculatesServiceChargeThenTaxAndPersistsSnapshots`, `DiscountCalculatorTest#fixedDiscountIsCappedAtSubtotal` · `npm test`: `orderMoney.test.js`, `selfCheckout.test.js` | — | Khớp công thức phí dịch vụ + VAT giữa BE và FE. |
| `TC-000-060` | `PASS` | `mvn verify`: `DiscountCalculatorTest#incrementUsageThrowsWhenAtomicIncrementFails` · `npm test`: `selfCheckout.test.js#getVoucherValidationError`, `promotion.test.js#errorMessages` | — | Chặn voucher hết lượt/không hợp lệ và thông dịch mã lỗi. |
| `TC-000-061` | `PASS` | `mvn verify`: `PaymentHardeningRegressionTest#zeroAmountOnlinePaymentSettlesDirectlyWithoutCallingPayosGateway` · `npm test`: `orderMoney.test.js` | — | Chốt đơn `0đ` trực tiếp không gọi cổng PayOS. |
| `TC-000-062` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_happyHourSnapshotSurvivesAfterPromotionWindowEnds` | — | Giữ nguyên snapshot khuyến mãi Giờ vàng sau khi hết khung giờ. |
| `TC-000-063` | `PASS` | `mvn verify`: `PaymentServiceTest#createPaymentSettlesCashImmediatelyWithUnifiedResponse` · `npm test`: `frontendHardening.test.js`, `invoiceGenerator.test.js` | — | Thanh toán tiền mặt, idempotency và chống XSS hóa đơn in. |
| `TC-000-064` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_settleCashRejectsShortTenderAndComputesChangeOnServer` | — | Từ chối tiền đưa thiếu & tính tiền thối phía server (`BR-16`). |
| `TC-000-065` | `PASS` | `mvn verify`: `OrderSettlementServiceTest#prepareForPaymentThrowsWhenUnfinishedItemsAndSettingDisabled`, `prepareForPaymentSucceedsWhenUnfinishedItemsSettingEnabledAndConfirmed`, `earlySettlementFromAwaitingPaymentTransitionsToServingViaStateFactory`, `AuditHardeningFinancialTest#earlySettlementWithUnfinishedItemsMarksOrderPaidWhileKeepingKitchenActive` | — | Thanh toán sớm giữ luồng bếp tiếp tục chế biến (`BR-16`). |
| `TC-000-066` | `PASS` | `mvn verify`: `PaymentServiceTest#createPaymentLinkUsesOrderFinalAmountInsteadOfClientAmount`, `createPaymentLinkReusesMatchingIdempotentTransaction`, `CustomerSelfCheckoutServiceTest#createSelfCheckoutDelegatesPayosPaymentWhenEnabled` · `npm test`: `frontendHardening.test.js`, `selfCheckout.test.js` | — | Tạo link VietQR & countdown từ `expiresAt` phía server. |
| `TC-000-067` | `PASS` | `mvn verify`: `PayosWebhookControllerTest#fallsBackToOrderPaymentServiceForNonSubscriptionOrderCodes`, `PaymentServiceTest#confirmPaymentFromWebhookLocksOrderBeforeTransaction`, `PaymentHardeningRegressionTest#partialWebhookAmountRejectsSettlementWithoutMarkingPaid` | — | Đối soát webhook mock & từ chối lệch số tiền (`BR-18`). |
| `TC-000-068` | `PASS` | `mvn verify`: `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PaymentHardeningRegressionTest#lateWebhookOnCancelledOrderMarksTransactionPaidWithManualRefundAuditWithoutThrowing`, `CustomerSelfCheckoutServiceTest#syncSelfCheckoutStatusAuthenticatesSessionBeforeLoadingTransactionToPreventOracle`, `syncSelfCheckoutStatusRejectsCrossSessionTransactionId` | — | Idempotency webhook trễ + chặn xem chéo bàn khác (`BR-19`). |
| `TC-000-091` | `PASS` | `mvn verify`: `NoteSafetyAnalyzerTest#detectsVietnameseAllergensWithAndWithoutDiacritics`, `foldsVietnameseDAndDetectsHighUrgencyNotes`, `avoidsFalsePositivesOnAccentedVietnameseHomographs` · `npm test`: `noteSafety.test.js` | — | Phát hiện dị ứng/khẩn tiếng Việt có dấu & không dấu (`BR-34`). |
| `TC-000-092` | `PASS` | `mvn verify`: `AiNoteTriageServiceTest#combinesKitchenAndServiceNotesAndNeverDowngradesCriticalRisk`, `usesEnglishFallbackSortedByRiskThenWaitMinutes`, `NoteSafetyAnalyzerTest#maxRiskAndRankNeverDowngradeCritical` · `npm test`: `noteSafety.test.js` | — | Xếp thứ tự `CRITICAL → HIGH → NORMAL`, không hạ cấp `CRITICAL`. |
| `TC-000-093` | `PASS` | `mvn verify`: `AiNoteTriageServiceTest#returnsEmptyWithoutCallingAiWhenNoNotesExist`, `Wave2HardeningRegressionTest#issue062_noteTriageSkipsQuotaWhenNoNotesExistAndPromptIsolatesUntrustedData`, `CoreApiSecurityIntegrationTest#noteTriageAllowsStaffChefCashierManagerAndAdminButBlocksAnonymous` | — | Chặn khách anonymous (`401`/`403`), Empty State an toàn không tốn quota AI. |
| `TC-000-103` | `PASS` | `mvn verify`: `SubscriptionServiceTest#expiredProGracefullyDowngradesToFreeExpired` · `npm test`: `subscription.test.js` | — | Hạ gói an toàn về Free giữ thao tác thủ công và hiển thị nhãn `PRO` (`BR-37`). |
| `TC-000-104` | `PASS` | `mvn verify`: `SubscriptionFeatureInterceptorTest`, `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits`, `UserServiceTest#updateEnforcesPlanLimitWhenReactivatingInactiveOrLockedUser`, `PostgresFlywayAndDomainIT#concurrentUserReactivationRespectsFreePlanLimitViaSubscriptionRowLock` | — | Chặn tầng Backend & khóa cạnh tranh trên **PostgreSQL 16 thật** (`BR-37`). |

## 4. Bug Reports (`BUG-001..003` — Đã xác minh đóng `Verified` ở Run #3)

### BUG-001: Màn hình đặt món `SCR-05` (`CustomerMenuV2`) thiếu nút chuyển đổi ngôn ngữ `VI/EN`
- **Mức độ:** Minor | **Trạng thái:** **`Verified`** *(khắc phục trong `Spec 013`, verified tại Run #3 ngày `2026-12-07`)*
- **Truy vết:** `TC-000-001` · `US-001` (AC #1) · `BR-01`, `BR-24` · `SCR-05` (`CustomerMenuV2Header.jsx`, `vi.js`, `en.js`)
- **Xác minh khắc phục:** Bổ sung nút `[data-testid="language-toggle-btn"]` (`VI`/`EN`) xếp dọc ngay dưới nút chế độ sáng/tối và kết nối namespace `customerMenu` ở cả `vi.js` & `en.js`; Playwright Run #3 xác nhận bấm đổi `VI ↔ EN` chuyển đổi tức thì `DANH SÁCH MÓN/Bàn ↔ MENU/Table`.
- **Bằng chứng:** [tc-000-001-scr05-menu.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png) · `customerMenuHelpers.test.js` · `artifacts/qa-e2e/000-baseline/results.json`

### BUG-002: Mở QR chữ ký không hợp lệ không vô hiệu hóa đặt món từ đầu & không hiện thông báo mời liên hệ nhân viên
- **Mức độ:** Major | **Trạng thái:** **`Verified`** *(khắc phục trong `Spec 013`, verified tại Run #3 ngày `2026-12-07`)*
- **Truy vết:** `TC-000-002` · `US-001` (AC #2) · `BR-01` · `SCR-05` (`PublicTableSessionController.java`, `TableSessionService.java`, `TableSessionStateResponse.java`, `CustomerMenuV2.jsx`, `OrderingUnavailableBanner.jsx`)
- **Xác minh khắc phục:** Backend trả `qrValid` tại `GET /api/v1/public/tables/{tableCode}/session-state?sig=...` (khóa `canStartSession` và `canOrder` khi sai chữ ký hoặc bàn `INACTIVE`); Frontend khóa toàn bộ nút thêm/tùy chọn món ngay khi tải (`enabledAddButtonCountOnLoad: 0`) và hiện banner mời liên hệ nhân viên (`hasNoticeOnLoad: true`).
- **Bằng chứng:** [tc-000-002-invalid-qr.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-002-invalid-qr.png) · `TableSessionServiceTest` · `customerMenuHelpers.test.js`

### BUG-003: Màn hình `SCR-05` (`CustomerMenuV2`) thiếu cơ chế `Empty State` & nút `Xóa bộ lọc` theo `US-005` AC3
- **Mức độ:** Major | **Trạng thái:** **`Verified`** *(khắc phục trong `Spec 013`, verified tại Run #3 ngày `2026-12-07` + Sync-Back `SB-013-02`)*
- **Truy vết:** `TC-000-017` · `US-005` (AC #3) · `BR-05` · `SCR-05` (`CustomerMenuV2.jsx`, `MenuItemGridV2.jsx`, `menuFilterHelpers.js`)
- **Xác minh khắc phục:** Bổ sung `Empty State` `[data-testid="menu-empty-state"]` và nút `Xóa bộ lọc` `[data-testid="clear-menu-filters-btn"]`; giữ nguyên `SCR-05` v2 **không có thanh tìm kiếm** theo phản hồi UI/PO ngày `2026-12-07` (kèm `SB-013-02` bỏ cụm từ *"hoặc từ khóa tìm kiếm"* trong `US-005` AC3). Playwright Run #3 xác nhận lọc danh mục rỗng hiện Empty State và bấm `Xóa bộ lọc` khôi phục `25` nút món.
- **Bằng chứng:** [tc-000-017-search-empty.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-017-search-empty.png) · `customerMenuHelpers.test.js`

## 5. Discrepancies & Sync-Back Proposal

> Ghi các điểm **tài liệu ≠ hiện trạng mã nguồn** & đề xuất Sync-Back chờ người dùng duyệt. Không tự sửa `01-po/`…`04-tech/` hay `KNOWLEDGE_HUB.md`.

| ID | Phát hiện đã xác minh (`60869b8` + `Spec 013`) | ID / File bị ảnh hưởng | Đề xuất Sync-Back / Hành động (chờ duyệt) |
|---|---|---|---|
| `D-01` | Số test CI thực tế sau `Spec 013`: **421 Backend** (`413` Surefire + `8` Failsafe) + **191 Frontend** (tăng `+3` BE / `+4` FE từ `Spec 013`; `README.md` vẫn ghi số cũ `364`/`160`). | `README.md`, `SYSTEM_DESIGN.md` | Cập nhật số liệu CI `421` BE / `191` FE khi đồng bộ. |
| `D-02` | Đếm thực tế `db/migration/`: **29 file SQL** (`V1` + `V1.1`..`V1.28`), lệch `README.md` (`27` files). | `README.md` | Cập nhật `README.md` về `29` migration (`V1`→`V1.28`). |
| `D-03` | Đếm thực tế `com.qros.modules/`: **16 modules** (khớp `AGENTS.md`/`KNOWLEDGE_HUB.md`, lệch `README.md` `15`). | `README.md` | Cập nhật `README.md` lên `16` module. |
| `D-04` | `US-024` ghi "**8 tab**" còn `README.md` ghi "**7 tab**". | `USER_STORIES.md` ↔ `README.md` | Đối chiếu `SettingsPage.jsx` với BA/PO để chốt 7 hay 8 tab. |
| `D-05` | `BUG-001` đã khôi phục nút `VI/EN` trên `SCR-05` khớp `US-001` AC1; phần thanh tìm kiếm trên `SCR-05` được chủ sản phẩm giữ lược bỏ (`2026-12-07`), xử lý qua `SB-013-02`. | `BUG-001`, `BUG-003` · `US-005` | Đã duyệt `SB-013-02` bởi **Lê Quốc Huy** (`2026-12-07`) — đã đồng bộ `US-005` AC3 & `TC-000-017`. |
| `SB-013-01` | `GET /api/v1/public/tables/{tableCode}/session-state` có thêm tham số query tùy chọn `?sig=` và trường response `qrValid` (`Spec 013`); cập nhật bảng CI lên `421` BE + `191` FE. | `docs/knowledge/04-tech/SYSTEM_DESIGN.md` | Sau khi người dùng duyệt, bổ sung mô tả `?sig=` & `qrValid` vào `SYSTEM_DESIGN.md` và cập nhật số test CI. |
| `SB-013-02` | Theo phản hồi thiết kế `SCR-05` v2 (`2026-12-07`), giữ nguyên không có ô tìm kiếm từ khóa trên `SCR-05` và chỉ lọc theo danh mục/combo + nút `Xóa bộ lọc`. | `docs/knowledge/03-ba/USER_STORIES.md` (`US-005` AC3), `TC-000-017` | Sau khi người dùng duyệt, sửa `US-005` AC3 thành *"Given danh mục đã chọn không có món phù hợp..."* và cập nhật lại điều kiện tiên quyết `TC-000-017`. |
| `SB-QA-03` | **Run #3** xác nhận **`37/37` TC `P0` `Approved` `PASS`** (`0` bug mở, `BUG-001..003` đã `Verified`), `Spec 013` hoàn tất Pha 4. | `docs/knowledge/KNOWLEDGE_HUB.md` (Tầng 5 + Tầng 6 + Gate 6 + `Sync Changelog`), `05-specs/013-*/` (`Archived`) | Sau khi **Lê Quốc Huy** duyệt **Gate 4 (Run #3)** & `SB-013-01`/`SB-013-02`, đồng bộ `KNOWLEDGE_HUB.md` và đóng `Spec 013` sang `Archived`. |

## 6. Kết luận & rủi ro còn lại *(✅ GATE 4 Run #3 — ĐÃ XÁC NHẬN)*

- **Kết luận đề xuất cho Run #3 (Đợt 1 đầy đủ `37/37` TC `Approved`):** **`Đạt`** cho phạm vi Đợt 1 (`37/37` TC `P0` rủi ro cao nhất `PASS` trên cả CI lẫn Playwright E2E, `BUG-001..003` đã đóng `Verified`, `0` bug mở; `421/421` Backend + `191/191` Frontend tests xanh).
- **Khoảng trống còn lại so với Exit Criteria toàn hệ thống (`104` TC):** Còn `67` TC Đợt 2 (`20` `P0` + `47` `P1`) đang ở trạng thái `Draft` (chưa duyệt Gate 3 để chạy).

| Cổng | Trạng thái | Người xác nhận | Ngày | Quyết định |
|---|---|---|---|---|
| **GATE 4 (Run #1)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-06 | Đạt có điều kiện (Automated CI `31/37 PASS`, `6 NOT RUN` UI-only) & đã đồng bộ `SB-QA-01`. |
| **GATE 4 (Run #2)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-06 / 2026-12-07 | Không đạt (`34 PASS / 3 FAIL` mở `BUG-001..003`), bàn giao Dev/BA & đồng bộ `SB-QA-02`. |
| **GATE 4 (Run #3)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-07 | Xác nhận kết luận **`Đạt`** cho Đợt 1 `37/37 PASS`, đóng `BUG-001..003` `Verified`, đã đồng bộ `SB-013-01`, `SB-013-02`, `SB-QA-03` và đóng `Spec 013` `Archived` |
