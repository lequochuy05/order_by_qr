# Spec 014 — Sequential Promotion → Voucher Pricing (Option A)

- **Feature:** `014-sequential-promotion-voucher-pricing`
- **Branch:** Nhánh A (Payment / Pricing / Business Rule)
- **Status:** Archived
- **Date:** 2026-12-07
- **Traceability:** `BR-16`, `BR-17`, `US-016`, `US-017`, `SCR-05`, `SCR-11`, `SCR-13`

## Problem Statement
Previously, when an order qualified for an automatic time/weekday Promotion (e.g. 10%) and the customer/cashier applied a Voucher (e.g. 90%), both discounts were calculated independently against `subtotal` and summed (`subtotal * 10% + subtotal * 90% = 100%`), dropping the payable total to `0 VND` instead of discounting sequentially on the remaining post-promotion amount.

## Business Rule Change (Option A)
1. Compute automatic promotion discount first (`promotionDiscount = 0` when no promotion applies).
2. Compute the post-promotion base:
   `voucherBase = max(0, subtotal - promotionDiscount)`
   (when no promotion applies, `voucherBase == subtotal`).
3. Evaluate both voucher **minimum order amount** (`minOrderAmount`) and voucher **discount calculation** (`PERCENTAGE` or `FIXED_AMOUNT`) against `voucherBase`.
4. Combine discounts sequentially:
   `totalDiscount = min(subtotal, promotionDiscount + voucherDiscount)`
   Then compute Service Charge & VAT from `taxableBase = subtotal - totalDiscount`.

### Reference Calculation Example *(ví dụ minh họa giả định 0% phí dịch vụ & 0% VAT — khác dữ liệu E2E thật `TC-000-059`: `278.000 → -27.800 → -245.196 → 5.004 VND`)*
- `subtotal` = `557.000 VND`
- Active promotion `10%` → `promotionDiscount` = `55.700 VND`
- `voucherBase` = `557.000 - 55.700 = 501.300 VND`
- Voucher `90%` (`CUCKIT`) → `voucherDiscount` = `501.300 × 90% = 451.170 VND`
- `totalDiscount` = `55.700 + 451.170 = 506.870 VND`
- `finalAmount` (0% service/VAT) = `557.000 - 506.870 = 50.130 VND`
