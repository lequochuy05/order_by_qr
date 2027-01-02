package com.qros.modules.analytics.dto.response;

import java.math.BigDecimal;

public record OrderAnalyticsSummaryResponse(
        long totalOrders,
        BigDecimal totalRevenue,
        long allCount,
        long completedCount,
        BigDecimal completedRevenue,
        long awaitingCount,
        BigDecimal awaitingAmount,
        long preparingCount,
        long cancelledCount) {

    public static OrderAnalyticsSummaryResponse empty() {
        BigDecimal zero = com.qros.shared.constants.NumericDefaults.ZERO_MONEY;
        return new OrderAnalyticsSummaryResponse(0L, zero, 0L, 0L, zero, 0L, zero, 0L, 0L);
    }
}
