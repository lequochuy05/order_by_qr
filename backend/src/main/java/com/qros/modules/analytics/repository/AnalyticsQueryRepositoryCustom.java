package com.qros.modules.analytics.repository;

import com.qros.modules.analytics.dto.projection.OrderFilterSummaryProjection;
import com.qros.shared.pagination.OrderSearchCriteria;
import java.time.LocalDateTime;

public interface AnalyticsQueryRepositoryCustom {

    OrderFilterSummaryProjection orderFilterSummaryBreakdown(
            String normalizedStatus,
            LocalDateTime fromStart,
            LocalDateTime toExclusiveStart,
            String normalizedOrderType,
            OrderSearchCriteria searchCriteria);
}
