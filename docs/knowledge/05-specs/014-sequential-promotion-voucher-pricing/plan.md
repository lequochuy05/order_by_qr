# Implementation Plan — Spec 014

## Backend
1. `OrderPricingService`: add `calculateVoucherBaseAmount(subtotal, promotionDiscount)` and use it in `recalculateOrderTotals`, `applyVoucher`, and `preview`.
2. `OrderSettlementService`: in `prepareForPayment`, compute `voucherBase` after `promotionDiscount` and pass `voucherBase` into `voucherCheckoutService.resolveForPayment(...)`.
3. `OrderQueryService`: in `getOrderPreviewByTableId`, compute `voucherBase` after `discountPromotion` and pass `voucherBase` into `voucherCheckoutService.previewVoucher(...)`.
4. `PaymentCompletionService`: in `claimVoucherUsage`, derive `promoDiscount` from the order's `appliedPromotionPercent` snapshot so `snapshotForSettledOrder` receives `voucherBase` and `remainingOrderDiscount`.

## Frontend
1. `selfCheckoutHelpers.js`: export `getVoucherBaseAmount(subtotalAmount, promotionDiscountAmount)`.
2. `useCustomerSelfCheckout.js`: validate vouchers against `voucherBaseAmount` (`subtotal - promotionDiscountAmount`) and re-validate an already-applied voucher while `payosStatus === 'idle'` if `voucherBaseAmount` changes.

## Verification
- Backend: `mvn -f backend/pom.xml spotless:apply && mvn -f backend/pom.xml --batch-mode verify`
- Frontend: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
