package com.qros.modules.order.dto.response;

import java.math.BigDecimal;

/**
 * Aggregated daily summary for takeaway orders (from 00:00 business time today).
 */
public record TakeawayTodaySummaryResponse(long totalCount, BigDecimal totalRevenue, BigDecimal paidRevenue) {}
