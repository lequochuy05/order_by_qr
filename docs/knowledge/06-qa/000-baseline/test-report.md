# Test Report — `000-baseline`

> **Sinh bởi Skill:** `.agents/skills/qa-test-design/SKILL.md` (Pha 6) · **Run #5 (`2026-12-26`) — Toàn hệ thống (`108/108` TC `Approved`)**
> **Quy tắc:** không ghi `PASS` cho TC chưa chạy; mỗi kết quả kèm lệnh/test/ảnh/log thật. **✅ GATE 4 (Run #5) — ĐÃ XÁC NHẬN** bởi **Lê Quốc Huy** (`2026-12-26`): **`Đạt toàn hệ thống`** (`108/108` TC `PASS`, `0` bug Critical/Major mở; **Gate 6 đã đóng**). *(Lịch sử: Gate 4 Run #4 xác nhận `2026-12-12`; Gate 3 Đợt 2 duyệt `2026-12-26`.)*

## 1. Thông tin lần chạy

| Mục | Giá trị |
|---|---|
| Lần chạy # / Ngày | **Run #5** (`2026-12-26`, toàn hệ thống `108/108` TC — nối tiếp **Run #1** `2026-12-06`, **Run #2** `2026-12-06`, **Run #3** `2026-12-07`, **Run #4** `2026-12-12`) |
| Commit nền & phạm vi thay đổi | `392f7e4` + `Spec 016` + Group B (`B1–B5`) + IT song song `TC-000-106` (`PostgresFlywayAndDomainIT`) + Playwright E2E 6 vai trò |
| Môi trường & lệnh chạy thật (Run #5) | 1. `mvn -f backend/pom.xml --batch-mode verify` (Java 25) — **BUILD SUCCESS** (`01:11 min`): Spotless clean; Surefire **`425/425`** (gồm `11/11` ArchUnit, `1/1` `BackendMessageLanguageTest`); Failsafe Testcontainers PG16 + Redis 7 **`9/9`** → **Tổng BE: `434/434` PASS** ([ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log)).<br/>2. `npm --prefix frontend test && lint && build` — **`226/226` PASS** (`434.43 ms`, `37` file), ESLint clean (**Exit `0`**), Vite + PWA `built in 4.52s` (`78 entries / 1332.63 KiB`) ([ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log)).<br/>3. Playwright E2E: `qa_e2e_baseline_batch1.js` (Run #3), `qa_e2e_tc059_seq_promo_voucher.js` (Run #4) & `qa_e2e_baseline_batch2.js` (Run #5, 6 vai trò + realtime KDS `305ms`). |
| Dịch vụ ngoài | PayOS dùng **Mock webhook** (`OQ-17`); AI dùng **mock/unit gateway** (`22` TC `P2` AI mock). |
| Người chạy / Người duyệt | **QA Agent** *(thực thi lệnh & lập báo cáo)* / **Lê Quốc Huy** *(Chủ dự án — duyệt Gate 3 Đợt 2 & xác nhận Gate 4 Run #5 ngày `2026-12-26`)* |
| Điều kiện vào (Gate 1–3) | ✅ **Gate 1 Đã duyệt** (`OQ-01..17`) · ✅ **Gate 2 Đã duyệt** · ✅ **Gate 3 Đã duyệt toàn bộ (`108/108` TC `Approved`)**. |

## 2. Tóm tắt *(sau Run #5 — `2026-12-26`)*

| Chỉ số | Giá trị |
|---|---|
| Tổng TC / `Approved` / `Draft` | **`108`** / **`108`** / **`0`** *(Đợt 1 `37` TC + Đợt 2 Phương án A `71` TC)* |
| Kết quả trong `108` TC `Approved` | **`108` PASS** · **`0` FAIL** · **`0` BLOCKED** · **`0` NOT RUN** |
| Theo ưu tiên `P0` (`48`) / `P1` (`38`) / `P2` (`22`) | **`P0`: `48/48` PASS (`100%`)** · **`P1`: `38/38` PASS (`100%`)** · **`P2`: `22/22` PASS (`100%` — AI mock CI)** |
| Độ bao phủ AC | **`108 / 108` AC Đạt (`100%`)** |
| `BUG` mở / đã đóng | **`0` mở** (Critical `0`, Major `0`, Minor `0`, Trivial `0`) · Đã verify đóng `3` bug (`BUG-001`, `BUG-002`, `BUG-003`) |
| Đối chiếu Exit Criteria ([test-plan.md](./test-plan.md) mục 5) | **✅ Đạt toàn hệ thống — Gate 4 (Run #5) & Gate 6 đã đóng bởi Lê Quốc Huy (`2026-12-26`)** *(chi tiết §8)* |

## 3. Kết quả chi tiết (`37` TC `Approved` Đợt 1)

| TC | Kết quả | Lệnh / Bằng chứng (`Run #3` `2026-12-07` & `Run #4` `2026-12-12`) | BUG | Ghi chú phạm vi |
|---|---|---|---|---|
| `TC-000-001` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` · [tc-000-001-scr05-menu.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-001-scr05-menu.png) | `BUG-001` *(Verified)* | `SCR-05` hiển thị `Bàn B02`, `25` nút món, và nút `VI/EN` chuyển đổi ngôn ngữ thực sự `VI ↔ EN` (`DANH SÁCH MÓN/Bàn ↔ MENU/Table`). |
| `TC-000-002` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `TableSessionServiceTest#getPublicStateMarksQrInvalidAndBlocksStartWhenSignatureTampered` · [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json) | `BUG-002` *(Verified)* | Mở QR chữ ký giả khóa ngay toàn bộ nút đặt món (`enabledAddButtonCountOnLoad: 0`) và hiện cảnh báo đỏ mời liên hệ nhân viên ngay khi tải `SCR-05`. |
| `TC-000-003` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `artifacts/qa-e2e/000-baseline/results.json` *(3 ảnh `offline`/`404`/`500` đã gỡ khỏi working tree ngày `2026-12-20`)* | — | Cả 3 màn hình `SCR-08`/`SCR-07`/`SCR-09` hiển thị thân thiện, có nút thử lại/trang chủ, `0` `pageerror`. |
| `TC-000-004` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `artifacts/qa-e2e/000-baseline/results.json` *(4 ảnh redirect `chef`/`staff`/`cashier`/`manager` đã gỡ khỏi working tree ngày `2026-12-20`)* | — | Cả 4 vai trò login HTTP `200` và điều hướng đúng (`CHEF`→`/admin/kitchen`, `STAFF`/`CASHIER`→`/admin/tables`, `MANAGER`→`/admin/dashboard`). |
| `TC-000-005` | `PASS` | `mvn verify`: `AccountLockoutServiceTest#recordFailedAttemptThrowsAccountLockedWhenThresholdReached`, `AuthServiceTest#loginWhenAccountIsLockedThrowsAccountLocked` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): khóa sau `5` lần sai (`15` phút). |
| `TC-000-006` | `PASS` | `mvn verify`: `CoreApiSecurityIntegrationTest`, `RbacHardeningSecurityTest` · `npm test`: `frontendHardening.test.js` | — | Xác minh RBAC 6 vai trò cả tầng Spring Security lẫn guard UI. |
| `TC-000-007` | `PASS` | `mvn verify`: `UserServiceTest#updateCannotDemoteLastActiveManager`, `updateCannotDeactivateLastActiveManager`, `deleteRejectsSelfDelete`, `deleteRejectsLastActiveManager` | — | Bảo vệ quyền quản trị tối thiểu (`BR-04`). |
| `TC-000-008` | `PASS` | `mvn verify`: `RedisAuthAndConcurrencyIT#multiDeviceRefreshTokensRotateIndependentlyAndRevokeAllClearsEveryDevice`, `RefreshTokenServiceTest#refreshTokenIssuedBeforePasswordChangeCannotBeRefreshed`, `UserServiceTest#updateRevokesTokensWhenUserDeactivated` | — | Chạy trên **Redis 7 thật** (Testcontainers). |
| `TC-000-009` | `PASS` | `mvn verify`: `AuthServiceTest#loginWithAdminRoleInitiates2faAndReturnsPreAuthTokenWithoutSessionTokens`, `Admin2faServiceTest#initiate2faStoresHashedOtpInHashAndSetsEmailCooldown` | — | Chế độ mock mail; xác minh phát sinh pre-auth token & OTP hash. |
| `TC-000-010` | `PASS` | `mvn verify`: `RedisAuthAndConcurrencyIT#admin2faAtomicLuaVerificationAndResendCooldownPreserveAttemptsAgainstRealRedis`, `Admin2faServiceTest#verify2faWithValidOtpExecutesAtomicLuaScriptWithSha256Hash`, `AuthServiceTest#complete2faLoginWithActiveAdminIssuesAccessToken` | — | Xác minh Lua script OTP trên **Redis 7 thật** (Testcontainers). |
| `TC-000-011` | `PASS` | `mvn verify`: `Admin2faServiceTest#resend2faDuringCooldownThrowsCooldownError`, `resend2faRejectsWhenResendLimitReached`, `verify2faWhenMaxAttemptsReachedThrowsTooManyAttempts`, `initiate2faCleansUpTicketAndThrowsDependencyUnavailableWhenMailFails`, `RedisAuthAndConcurrencyIT` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): cooldown `60s`, tối đa `3` lần gửi lại/`5` phút, sai `5` lần. |
| `TC-000-015` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json), [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json) | — | Chọn `Trân Châu Hoàng Kim · +8.000`, `TẠM TÍNH` cập nhật `39.000 VND → 47.000 VND`, lưu ghi chú `Ít cay, không hành` trong giỏ `Bàn B02`. |
| `TC-000-016` | `PASS` | `mvn verify`: `PublicCatalogServiceTest#getCatalogFiltersUnavailableItemsAndHidesCombosWhenDisabled`, `getCombosAppliesInventoryAvailability`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | — | Xác minh cascade trạng thái hết hàng ở Backend & hiển thị `HẾT MÓN`. |
| `TC-000-017` | `PASS` | `node scripts/qa_e2e_baseline_batch1.js` · `customerMenuHelpers.test.js` · [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json) | `BUG-003` *(Verified)* | Chọn danh mục trống hiển thị `Empty State` thân thiện + nút `Xóa bộ lọc`, bấm vào khôi phục đủ `25` nút món (không có thanh tìm kiếm theo `SB-013-02`). |
| `TC-000-018` | `PASS` | `npm test`: `wave2Hardening.test.js` (`CartModal`, `selectBestActivePromotion`), `promotion.test.js` · `mvn verify`: `InventoryAvailabilityServiceTest#getComboAvailabilityReturnsFalseWhenAnyConstituentDishIsUnavailable` | — | Xác minh combo stepper, trạng thái hết hàng và lịch Giờ vàng. |
| `TC-000-021` | `PASS` | `mvn verify`: `OrderCreationServiceTest#createOrderBatchLoadsSelectedOptionValuesOnceForAllItems`, `createCustomerOrderMergesDuplicatesInSameRequestIntoSingleItemWithinSameBatch` | — | Xác minh tạo đợt gọi và gộp dòng trùng trong cùng batch. |
| `TC-000-022` | `PASS` | `mvn verify`: `PostgresFlywayAndDomainIT#idempotencyClaimBlocksActiveDuplicateAndReclaimsExpiredKeyImmediately`, `IdempotencyServiceTest#storesSuccessfulResponseAndRunsActionOnce`, `rejectsSameKeyWithDifferentPayload` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): gửi song song trên **PostgreSQL 16 thật** (Testcontainers). |
| `TC-000-023` | `PASS` | `mvn verify`: `OrderCreationServiceTest#createCustomerOrderWithAdditionalItemsAssignsToNewBatchWithoutOrphanedBatches`, `OrderStatusServiceTest#addingPendingItemReopensAwaitingPaymentOrderToServing` | — | Gọi thêm nhiều đợt chung hóa đơn & mở lại trạng thái từ chờ thanh toán. |
| `TC-000-024` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue025_operatingHoursValidatorBlocksOutsideWindowIncludingOvernightSupport` | — | Xác minh chặn đặt QR ngoài giờ (gồm ca qua đêm). |
| `TC-000-040` | `PASS` | `mvn verify`: `OrderItemWorkflowServiceTest#updateItemStatusConsumesInventoryWhenTransitioningToFinished`, `InventoryAvailabilityServiceTest#ingredientOutOfStockMarksMenuItemAndComboUnavailableAndRestockReEnablesThem` | — | Giữ/trừ tồn kho theo BOM và cascade trạng thái món. |
| `TC-000-041` | `PASS` | `mvn verify`: `OrderItemWorkflowServiceTest#cancelOrderItemAllowsCookingItemAndRestoresInventory`, `OrderStatusServiceTest#cancelOrderRestoresOnlyReservableItems`, `deleteOrderRestoresOnlyReservableItems` | — | Hoàn trả tồn kho khi hủy món / hủy đơn. |
| `TC-000-042` | `PASS` | `mvn verify`: `RecipeMapperTest#toResponseIncludesStockStatusForKitchenViewer`, `toResponseMarksOutOfStockWhenAvailableIsZero`, `AiExecutiveInsightsServiceTest` (`lowStockThreshold = 5.000`) | — | Kiểm chứng cờ `lowStock` & `outOfStock` với ngưỡng `5`. |
| `TC-000-059` | `PASS` | `node scripts/qa_e2e_tc059_seq_promo_voucher.js` · [tc-000-059-result.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json), [vietqr-tab](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-vietqr-tab.png), [result.json](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json) · `mvn verify` + `npm test` ([ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log), [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log)) | — | Playwright E2E thật xác minh tính nối tiếp (`278.000 → -27.800 (10%) → -245.196 (CUCKIT 98%) → 5.004 VND`) trên cả tab Tiền mặt & VietQR (`Spec 014`). |
| `TC-000-060` | `PASS` | `mvn verify`: `DiscountCalculatorTest#incrementUsageThrowsWhenAtomicIncrementFails` · `npm test`: `selfCheckout.test.js#getVoucherValidationError`, `promotion.test.js#errorMessages` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log), [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): chặn voucher hết lượt/tranh chấp lượt cuối (`OQ-08`). |
| `TC-000-061` | `PASS` | `mvn verify`: `PaymentHardeningRegressionTest#zeroAmountOnlinePaymentSettlesDirectlyWithoutCallingPayosGateway` · `npm test`: `orderMoney.test.js` | — | Chốt đơn `0đ` trực tiếp không gọi cổng PayOS. |
| `TC-000-062` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_happyHourSnapshotSurvivesAfterPromotionWindowEnds` | — | Giữ nguyên snapshot khuyến mãi Giờ vàng sau khi hết khung giờ. |
| `TC-000-063` | `PASS` | `mvn verify`: `PaymentServiceTest#createPaymentSettlesCashImmediatelyWithUnifiedResponse` · `npm test`: `frontendHardening.test.js`, `invoiceGenerator.test.js` | — | Thanh toán tiền mặt, idempotency và chống XSS hóa đơn in. |
| `TC-000-064` | `PASS` | `mvn verify`: `Wave2HardeningRegressionTest#issue024_settleCashRejectsShortTenderAndComputesChangeOnServer` | — | Từ chối tiền đưa thiếu & tính tiền thối phía server (`BR-16`). |
| `TC-000-065` | `PASS` | `mvn verify`: `OrderSettlementServiceTest#prepareForPaymentThrowsWhenUnfinishedItemsAndSettingDisabled`, `prepareForPaymentSucceedsWhenUnfinishedItemsSettingEnabledAndConfirmed`, `earlySettlementFromAwaitingPaymentTransitionsToServingViaStateFactory`, `AuditHardeningFinancialTest#earlySettlementWithUnfinishedItemsMarksOrderPaidWhileKeepingKitchenActive` | — | Thanh toán sớm giữ luồng bếp tiếp tục chế biến (`BR-16`). |
| `TC-000-066` | `PASS` | `mvn verify`: `PaymentServiceTest#createPaymentLinkUsesOrderFinalAmountInsteadOfClientAmount`, `createPaymentLinkReusesMatchingIdempotentTransaction`, `CustomerSelfCheckoutServiceTest#createSelfCheckoutDelegatesPayosPaymentWhenEnabled` · `npm test`: `frontendHardening.test.js`, `selfCheckout.test.js` | — | Tạo link VietQR & countdown từ `expiresAt` phía server. |
| `TC-000-067` | `PASS` | `mvn verify`: `PayosWebhookControllerTest#fallsBackToOrderPaymentServiceForNonSubscriptionOrderCodes`, `PaymentServiceTest#confirmPaymentFromWebhookLocksOrderBeforeTransaction`, `PaymentHardeningRegressionTest#partialWebhookAmountRejectsSettlementWithoutMarkingPaid` | — | Đối soát webhook mock & từ chối lệch số tiền (`BR-18`). |
| `TC-000-068` | `PASS` | `mvn verify`: `PaymentServiceTest#confirmPaymentFromWebhookIsIdempotentWhenAlreadyPaid`, `PaymentHardeningRegressionTest#lateWebhookOnCancelledOrderMarksTransactionPaidWithManualRefundAuditWithoutThrowing`, `CustomerSelfCheckoutServiceTest#syncSelfCheckoutStatusAuthenticatesSessionBeforeLoadingTransactionToPreventOracle`, `syncSelfCheckoutStatusRejectsCrossSessionTransactionId` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): idempotency webhook trễ + chặn xem chéo bàn (`BR-19`). |
| `TC-000-091` | `PASS` | `mvn verify`: `NoteSafetyAnalyzerTest#detectsVietnameseAllergensWithAndWithoutDiacritics`, `foldsVietnameseDAndDetectsHighUrgencyNotes`, `avoidsFalsePositivesOnAccentedVietnameseHomographs` · `npm test`: `noteSafety.test.js` | — | Phát hiện dị ứng/khẩn tiếng Việt có dấu & không dấu (`BR-34`). |
| `TC-000-092` | `PASS` | `mvn verify`: `AiNoteTriageServiceTest#combinesKitchenAndServiceNotesAndNeverDowngradesCriticalRisk`, `usesEnglishFallbackSortedByRiskThenWaitMinutes`, `NoteSafetyAnalyzerTest#maxRiskAndRankNeverDowngradeCritical` · `npm test`: `noteSafety.test.js` | — | Xếp thứ tự `CRITICAL → HIGH → NORMAL`, không hạ cấp `CRITICAL`. |
| `TC-000-093` | `PASS` | `mvn verify`: `AiNoteTriageServiceTest#returnsEmptyWithoutCallingAiWhenNoNotesExist`, `Wave2HardeningRegressionTest#issue062_noteTriageSkipsQuotaWhenNoNotesExistAndPromptIsolatesUntrustedData`, `CoreApiSecurityIntegrationTest#noteTriageAllowsStaffChefCashierManagerAndAdminButBlocksAnonymous` | — | Chặn khách anonymous (`401`/`403`), Empty State an toàn không tốn quota AI. |
| `TC-000-103` | `PASS` | `mvn verify`: `SubscriptionServiceTest#expiredProGracefullyDowngradesToFreeExpired` · `npm test`: `subscription.test.js` | — | Hạ gói an toàn về Free giữ thao tác thủ công và hiển thị nhãn `PRO` (`BR-37`). |
| `TC-000-104` | `PASS` | `mvn verify`: `SubscriptionServiceTest#freePlanBlocksProFeaturesAndResourceLimits`, `UserServiceTest#updateEnforcesPlanLimitWhenReactivatingInactiveOrLockedUser`, `PostgresFlywayAndDomainIT#concurrentUserReactivationRespectsFreePlanLimitViaSubscriptionRowLock` · [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) | — | Gate 3 duyệt lại (`2026-12-12`): hạn mức gói `FREE` trên **PostgreSQL 16 thật** (`BR-37`). |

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
- **Bằng chứng:** [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json) · `TableSessionServiceTest` · `customerMenuHelpers.test.js`

### BUG-003: Màn hình `SCR-05` (`CustomerMenuV2`) thiếu cơ chế `Empty State` & nút `Xóa bộ lọc` theo `US-005` AC3
- **Mức độ:** Major | **Trạng thái:** **`Verified`** *(khắc phục trong `Spec 013`, verified tại Run #3 ngày `2026-12-07` + Sync-Back `SB-013-02`)*
- **Truy vết:** `TC-000-017` · `US-005` (AC #3) · `BR-05` · `SCR-05` (`CustomerMenuV2.jsx`, `MenuItemGridV2.jsx`, `menuFilterHelpers.js`)
- **Xác minh khắc phục:** Bổ sung `Empty State` `[data-testid="menu-empty-state"]` và nút `Xóa bộ lọc` `[data-testid="clear-menu-filters-btn"]`; giữ nguyên `SCR-05` v2 **không có thanh tìm kiếm** theo phản hồi UI/PO ngày `2026-12-07` (kèm `SB-013-02` bỏ cụm từ *"hoặc từ khóa tìm kiếm"* trong `US-005` AC3). Playwright Run #3 xác nhận lọc danh mục rỗng hiện Empty State và bấm `Xóa bộ lọc` khôi phục `25` nút món.
- **Bằng chứng:** [results.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/results.json) · `customerMenuHelpers.test.js`

## 5. Discrepancies & Change Proposal

> Ghi các điểm **tài liệu ≠ hiện trạng mã nguồn** & đề xuất Sync-Back chờ người dùng duyệt. Không tự sửa `01-po/`…`04-tech/` hay `KNOWLEDGE_HUB.md`.

| ID | Phát hiện đã xác minh (`60869b8` + `Spec 013`) | ID / File bị ảnh hưởng | Đề xuất Sync-Back / Hành động (chờ duyệt) |
|---|---|---|---|
| `D-01` | Số test CI thực tế sau `Spec 013`/`014` tăng so với mốc cũ trong `README.md` (`364`/`160`) và số liệu tĩnh trong `SYSTEM_DESIGN.md`. | `README.md`, `SYSTEM_DESIGN.md` | **Đã xử lý (`2026-12-08`):** bỏ hard-code số test tĩnh trong `README.md` và `SYSTEM_DESIGN.md` để tham chiếu trực tiếp bộ lệnh CI (`mvn verify` / `npm test`). |
| `D-02` | Đếm thực tế `db/migration/`: **30 file SQL** (`V1` + `V1.1`..`V1.29`), lệch `README.md` cũ (`27` files). | `README.md` | **Đã xử lý (`2026-12-08`):** cập nhật `README.md` sang `V1 -> V1.29+` khớp `SYSTEM_DESIGN.md`. |
| `D-03` | Đếm thực tế `com.qros.modules/`: **16 modules** (khớp `AGENTS.md`/`KNOWLEDGE_HUB.md`, lệch `README.md` `15`). | `README.md` | **Đã xử lý (`2026-12-20`):** sửa `README.md:11` từ `15` lên **`16` modules** (38 REST Controllers trong `modules/` + 1 `ApiErrorController`) và bổ sung dòng `subscription`. |
| `D-04` | `US-024` ghi "**8 tab**" còn `README.md` ghi "**7 tab** hệ thống". | `USER_STORIES.md` ↔ `README.md` | Thực tế `SettingsManagement.jsx` có **8 tab tổng** (`1` cá nhân + `7` hệ thống); cần đồng bộ cách diễn đạt ở `US-024` khi cập nhật `03-ba/`. |
| `D-05` | `BUG-001` đã khôi phục nút `VI/EN` trên `SCR-05` khớp `US-001` AC1; phần thanh tìm kiếm trên `SCR-05` được chủ sản phẩm giữ lược bỏ (`2026-12-07`), xử lý qua `SB-013-02`. | `BUG-001`, `BUG-003` · `US-005` | Đã duyệt `SB-013-02` bởi **Lê Quốc Huy** (`2026-12-07`) — đã đồng bộ `US-005` AC3 & `TC-000-017`. |
| `SB-013-01` | `GET /api/v1/public/tables/{tableCode}/session-state` có thêm tham số query tùy chọn `?sig=` và trường response `qrValid` (`Spec 013`); cập nhật bảng CI lên `421` BE + `191` FE. | `docs/knowledge/04-tech/SYSTEM_DESIGN.md` | Sau khi người dùng duyệt, bổ sung mô tả `?sig=` & `qrValid` vào `SYSTEM_DESIGN.md` và cập nhật số test CI. |
| `SB-013-02` | Theo phản hồi thiết kế `SCR-05` v2 (`2026-12-07`), giữ nguyên không có ô tìm kiếm từ khóa trên `SCR-05` và chỉ lọc theo danh mục/combo + nút `Xóa bộ lọc`. | `docs/knowledge/03-ba/USER_STORIES.md` (`US-005` AC3), `TC-000-017` | Sau khi người dùng duyệt, sửa `US-005` AC3 thành *"Given danh mục đã chọn không có món phù hợp..."* và cập nhật lại điều kiện tiên quyết `TC-000-017`. |
| `SB-QA-03` | **Run #3** xác nhận **`37/37` TC `P0` `Approved` `PASS`** (`0` bug mở, `BUG-001..003` đã `Verified`), `Spec 013` hoàn tất Pha 4. | `docs/knowledge/KNOWLEDGE_HUB.md` (Tầng 5 + Tầng 6 + Gate 6 + `Sync Changelog`), `05-specs/013-*/` (`Archived`) | Sau khi **Lê Quốc Huy** duyệt **Gate 4 (Run #3)** & `SB-013-01`/`SB-013-02`, đồng bộ `KNOWLEDGE_HUB.md` và đóng `Spec 013` sang `Archived`. |

## 6. Kết luận & rủi ro còn lại *(✅ GATE 4 Run #5 & Gate 6 — ĐÃ ĐÓNG)*

- **Kết luận cho Run #5 (Toàn hệ thống `108/108` TC `Approved`):** **`Đạt toàn hệ thống`** (`48/48 P0` = `100%`, `38/38 P1` = `100%`, `22/22 P2` AI mock = `100%`, `BUG-001..003` đã đóng `Verified`, `0` bug Critical/Major mở; CI **`434/434` Backend + `226/226` Frontend** + Playwright E2E 6 vai trò; **Gate 6 đã đóng** bởi **Lê Quốc Huy** ngày `2026-12-26`).
- **Ranh giới dịch vụ ngoài & quan sát nhỏ còn lại (không chặn Exit Criteria):** Thanh toán PayOS dùng **Mock webhook** (`OQ-17`, chưa test live sandbox callback `UAT-11`); `22` TC `P2` chạy qua **AI mock CI**; `3` quan sát UI nhỏ mức Minor được ghi nhận minh bạch tại §8.3. *(Lịch sử Run #4 ngày `2026-12-12`: `37/37` TC Đợt 1 `PASS`, `426/426` BE + `214/214` FE; Run #3 ngày `2026-12-07`: `421/421` BE + `191/191` FE.)*

| Cổng | Trạng thái | Người xác nhận | Ngày | Quyết định |
|---|---|---|---|---|
| **GATE 4 (Run #1)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-06 | Đạt có điều kiện (Automated CI `31/37 PASS`, `6 NOT RUN` UI-only) & đã đồng bộ `SB-QA-01`. |
| **GATE 4 (Run #2)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-06 / 2026-12-07 | Không đạt (`34 PASS / 3 FAIL` mở `BUG-001..003`), bàn giao Dev/BA & đồng bộ `SB-QA-02`. |
| **GATE 4 (Run #3)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-07 | Xác nhận kết luận **`Đạt`** cho Đợt 1 `37/37 PASS`, đóng `BUG-001..003` `Verified`, đã đồng bộ `SB-013-01`, `SB-013-02`, `SB-QA-03` và đóng `Spec 013` `Archived`. |
| **GATE 4 (Run #4)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-12 | Xác nhận kết luận **`Đạt`** cho Đợt 1 `37/37 PASS` (`0` bug mở; `7` TC duyệt lại ở Gate 3, Playwright `TC-000-059` `PASS` & đính kèm log CI `426/426` BE + `214/214` FE); giữ `71` TC Đợt 2 ở trạng thái `Draft`. |
| **GATE 4 (Run #5)** | ✅ **Đã xác nhận** | Lê Quốc Huy | 2026-12-26 | Xác nhận kết luận **`Đạt toàn hệ thống`** (`108/108` TC `Approved` `PASS`: `48/48 P0`, `38/38 P1`, `22/22 P2` AI mock, CI `434/434` BE + `226/226` FE + Playwright E2E 6 vai trò, `0` bug Critical/Major mở); đã đồng bộ `SB-QA-04` (đóng **Gate 6**) & `SB-OWN-01` (Cách A). |

## 7. Run #4 — Hậu kiểm đồng bộ tài liệu, Playwright `TC-000-059` & Log CI đính kèm (`2026-12-12`)

- **Phạm vi thực hiện sau khi sửa `DESIGN_SYSTEM.md` / `tokens.css` / UI badges (`--qros-danger-ink`), `PRD_BY_USER_STAGE.md` (`BR-02/03`), `USER_STORIES.md` (`OQ` `B→A`, phân tầng `P0/P1/P2`), `journey-features.md` (PO xác nhận ưu tiên) và duyệt lại 7 TC tại Gate 3:**
  1. **Backend (`mvn -f backend/pom.xml --batch-mode verify`):** **BUILD SUCCESS** (`38.479 s`) — Spotless clean (`634` Java + `1` POM), Surefire **`418/418` PASS**, Failsafe Testcontainers PG16 + Redis 7 **`8/8` PASS** → **Tổng `426/426` PASS** (`0` fail, `0` skipped) · Log đầy đủ: [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log).
  2. **Frontend (`npm --prefix frontend test && lint && build`):** Unit tests **`214/214` PASS** (`667.16 ms`), ESLint clean (**Exit `0`**), Vite + PWA build sạch (**Exit `0`**, `built in 4.28s`, precache `77 entries / 1317.10 KiB`) · Log đầy đủ: [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log).
  3. **Playwright E2E (`node scripts/qa_e2e_tc059_seq_promo_voucher.js`):** **`TC-000-059` PASS** — kiểm chứng trên trình duyệt Chromium thực tế (`SCR-13` `PaymentModal`): `Tạm tính 278.000 VND` → `Khuyến mãi khung giờ -27.800 VND (10%)` → `Giảm giá voucher CUCKIT (98%): -245.196 VND` → `Cần thanh toán: 5.004 VND` đồng nhất trên cả tab Tiền mặt & VietQR · Bằng chứng: [tc-000-059-result.json *(log)*](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json), [tc-000-059-vietqr-tab.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-vietqr-tab.png), [tc-000-059-result.json](../../../../artifacts/qa-e2e/000-baseline/tc-000-059-result.json).
- **Minh bạch mức độ kiểm chứng:**
  - Trong `37` TC Đợt 1 (`Approved`): **`7` TC (`TC-000-001..004`, `015`, `017`, `059`)** có bằng chứng **Playwright E2E UI + ảnh PNG**; **`30` TC còn lại** được kiểm chứng ở mức **Automated Unit / MVC / Service / Testcontainers Integration** kèm log đầy đủ đính kèm; **`71` TC Đợt 2** (`TC-000-105..108` và `67` TC còn lại) vẫn ở trạng thái `Draft` (`NOT RUN`).
- **Trạng thái Gate 4 (Run #4):** ✅ **Đã xác nhận `Đạt` Đợt 1 (`37/37 PASS`)** bởi **Lê Quốc Huy** (`2026-12-12`).

---

## 8. Run #5 — Đợt 2 Toàn hệ thống & Đối chiếu Exit Criteria Gate 6 (`2026-12-26`)

> **Người duyệt Gate 3 Đợt 2:** **Lê Quốc Huy** (`2026-12-26`, Phương án A: `108/108` TC `Approved`, Cách 1: bổ sung IT song song `TC-000-106`).
> **Trạng thái Gate 4 (Run #5):** ✅ **Đã xác nhận `Đạt toàn hệ thống` bởi Lê Quốc Huy** (`2026-12-26`; **Gate 6 đã đóng**).

### 8.1 Tổng hợp lệnh chạy & Kết quả

| Hạng mục | Kết quả Run #5 | Bằng chứng |
|---|---|---|
| **Backend (`mvn -f backend/pom.xml --batch-mode verify`)** | **`BUILD SUCCESS`** (`01:11 min`) · Spotless clean · Surefire **`425/425`** (gồm `11/11` ArchUnit, `1/1` `BackendMessageLanguageTest`) · Failsafe Testcontainers **`9/9`** (`6` PG16 gồm test mới `TC-000-106` + `3` Redis 7) → **Tổng `434/434` PASS** | [ci-backend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-backend-verify.log) |
| **Frontend (`npm --prefix frontend test && lint && build`)** | Unit tests **`226/226` PASS** (`434.43 ms`, `37` file) · ESLint clean (Exit `0`) · Vite + PWA `built in 4.52s` (`78 entries / 1332.63 KiB`) | [ci-frontend-verify.log](../../../../artifacts/qa-e2e/000-baseline/ci-frontend-verify.log) |
| **Playwright E2E Đợt 2 (`node scripts/qa_e2e_baseline_batch2.js`)** | **6/6 vai trò đăng nhập đúng trang đích (`QT-02` Done):** `CUSTOMER` (`SV-02`), `STAFF` (`/admin/tables`), `CHEF` (`/admin/kitchen`), `CASHIER` (`/admin/tables`), `MANAGER` (`/admin/dashboard`), `ADMIN` (`/admin/dashboard` qua 2FA) · `0` `pageerror`/`console.error`/`httpError>=400` trên cả 5 vai trò nội bộ · độ trễ realtime KDS `305ms` (`< 1s`) | [batch2-results.json](../../../../artifacts/qa-e2e/000-baseline/batch2-results.json) + `13` ảnh PNG trong `artifacts/qa-e2e/000-baseline/` |
| **Dịch vụ ngoài** | PayOS dùng **Mock webhook** (`OQ-17`) · AI dùng **mock/unit gateway** (`22` TC `P2` gắn nhãn `AI mock`) | — |
| **Dọn dẹp sau E2E** | Đã hủy đơn test `#732/#733/#734`, đóng session `#565/#566/#567`, trả bàn `T2-01`/`T2-02`/`SV-02` về `AVAILABLE`, xóa mềm 5 user tạm (`24..28`), xóa `/tmp/qros_*`. DB còn đúng 5 user gốc (`3..7`). | — |

### 8.2 Đối chiếu Exit Criteria Gate 6 ([test-plan.md](./test-plan.md) §5)

| Tiêu chí Exit Criteria | Ngưỡng | Kết quả Run #5 | Đạt? |
|---|---:|---:|:---:|
| TC **`P0`** đã chạy & `PASS` kèm bằng chứng | **`100%` (`48/48`)** | **`48/48` (`100%`)** (`37` Đợt 1 + `11` Đợt 2, gồm `TC-000-106` PG16 IT & `TC-000-105` Sơ đồ bàn) | ✅ |
| TC **`P1`** đã chạy | **`>= 90%` (`>= 35/38`)** | **`38/38` (`100%`)** | ✅ |
| TC **`P2`** (AI mock) | Khuyến nghị | **`22/22` (`100%` — AI mock CI)** | ✅ |
| `BUG` Critical/Major mở | `0` | **`0`** (`BUG-001..003` đã `Verified`, Run #5 không phát sinh bug Critical/Major) | ✅ |
| Mọi `OQ-xx` đã quyết định | `17/17` | **`17/17`** | ✅ |
| Log đăng nhập 6 vai trò (`QT-02`) | Có bằng chứng | **`6/6` vai trò** (`batch2-results.json`) | ✅ |

### 8.3 Minh bạch mức độ kiểm chứng & Các điểm lệch script/UI nhỏ (KHÔNG phải bug sản phẩm)

- **Phân bổ kiểm chứng `108/108` TC `PASS`:**
  - **Playwright E2E UI + Ảnh PNG:** `7` TC Đợt 1 (`001..004`, `015`, `017`, `059`) + **`29` TC Đợt 2** (`012`, `014`, `025..029`, `033..037`, `039`, `043..046`, `048`, `052..056`, `069`, `073`, `080..081`, `102`, `105` — *gồm cả kiểm chứng API/RBAC kết hợp UI*).
  - **Testcontainers PG16/Redis 7 IT:** `TC-000-008`, `010`, `022`, `104`, **`106`** (mới thêm trong Run #5).
  - **Automated Unit / MVC / Service CI (gồm AI mock `P2` & PayOS mock webhook `OQ-17`):** các TC còn lại, có tên method đối chiếu trực tiếp trong [test-cases.md](./test-cases.md) và log `ci-backend-verify.log` / `ci-frontend-verify.log`.
- **4 cảnh báo giả của script Playwright (đã kiểm tra ảnh & mã nguồn, KHÔNG phải lỗi sản phẩm):**
  1. `TC-000-047`: `STAFF` có `payButtonVisibleForStaff: false`, nhưng nút `Chi tiết` trên thẻ bàn nằm dưới viewport fold `1440×900` (`hasDialog: false`). Đối chiếu CI: `frontendHardening.test.js` + `RbacHardeningSecurityTest` `PASS`.
  2. `TC-000-051`: `cancel-merge` trả `400` **đúng thiết kế** vì bàn `SV-02` đang có đơn mở `#733` (`BR-14`). Đối chiếu CI: `TableMergeServiceTest` `PASS`.
  3. `TC-000-070`: script click vào dòng bảng `SCR-14` thay vì nút mắt xem chi tiết (ảnh `tc-000-069-order-history.png` xác nhận đủ cột/bộ lọc/nút xem). Chi tiết hóa đơn & in lại đối chiếu CI: `invoiceGenerator.test.js`, `orderHistoryDates.test.js`, `wave2Hardening.test.js` `PASS`.
  4. `TC-000-081`: regex kiểm tra `/wi-fi/i` lệch nhãn thật **`WiFi & QR`** — ảnh [tc-000-081-admin-settings.png](../../../../artifacts/qa-e2e/000-baseline/tc-000-081-admin-settings.png) xác nhận đủ **8 tab** (`Thông tin quán`, `Thanh toán`, `Menu khách hàng`, `Vận hành`, `Hóa đơn`, `Thông báo`, `WiFi & QR`, `Cá nhân hóa`) và `MANAGER` bị chặn `403`.
- **Quan sát UI nhỏ (Minor, không chặn Exit Criteria Gate 6):**
  - Chế độ **Sơ đồ gọn** `SCR-11` (`tc-000-105-table-zones-compact.png`): tiêu đề `"Bàn T1..."` bị cắt bớt nhẹ khi đồng thời hiện badge chuông `1` và chip `Chờ TT` ở độ rộng `1440px`.
  - Danh sách `SCR-27` (`tc-000-053-service-req-scr27.png`): ô số bàn rút gọn bỏ tiền tố `SV-`/`T1-` (`BÀN 02` / `BÀN 102`); thẻ tổng hợp phía trên vẫn hiện đúng `Bàn T1-02`.
  - Ngữ cảnh `guest` ghi nhận 1 request `400` tại `current-order?sessionToken=...` ngay khi phiên bàn mới khởi tạo chưa có đơn.

### 8.4 Change Proposals đã duyệt & đồng bộ tại ✅ GATE 4 (Run #5 — `2026-12-26`)

| ID | Nội dung đã duyệt & đồng bộ | Trạng thái |
|---|---|---|
| **`SB-QA-04`** | Đánh dấu **`[x]` Gate 6** trong [KNOWLEDGE_HUB.md](../../KNOWLEDGE_HUB.md) (`108/108` TC `Approved` `PASS`, `434/434` BE + `226/226` FE, `0` bug Critical/Major mở; `22` TC `P2` chạy AI mock & PayOS dùng mock webhook `OQ-17`); cập nhật bảng Tầng 6 + `Sync Changelog` đứng tên **Lê Quốc Huy (`2026-12-26`)**. | ✅ Đã duyệt & đồng bộ |
| **`SB-OWN-01`** | **Cách A:** Đã xóa 3 file chỉ phục vụ môn học (`docs/TEAM_RETROSPECTIVE.md`, `docs/PR_AND_CODE_REVIEW_RECORDS.md`, `docs/PRESENTATION_MASTER_30MIN.md`), gỡ link ở `README.md` và cập nhật toàn bộ owner hiện hành sang duy nhất **Lê Quốc Huy**. | ✅ Đã duyệt & đồng bộ |
