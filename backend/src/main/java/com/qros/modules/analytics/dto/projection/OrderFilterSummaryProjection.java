package com.qros.modules.analytics.dto.projection;

import java.math.BigDecimal;

public interface OrderFilterSummaryProjection {

    Long getTotalOrders();

    BigDecimal getTotalRevenue();

    default Long getAllCount() {
        return getTotalOrders();
    }

    default Long getCompletedCount() {
        return 0L;
    }

    default BigDecimal getCompletedRevenue() {
        return getTotalRevenue();
    }

    default Long getAwaitingCount() {
        return 0L;
    }

    default BigDecimal getAwaitingAmount() {
        return BigDecimal.ZERO;
    }

    default Long getPreparingCount() {
        return 0L;
    }

    default Long getCancelledCount() {
        return 0L;
    }
}
