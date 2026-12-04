package com.qros.modules.analytics.dto.response;

import java.math.BigDecimal;

public record OrderAnalyticsSummaryResponse(long totalOrders, BigDecimal totalRevenue) {}
