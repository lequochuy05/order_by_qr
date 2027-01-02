package com.qros.modules.order.repository;

import com.qros.shared.pagination.OrderSearchCriteria;
import com.qros.shared.pagination.TimestampIdCursor;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepositoryCustom {

    List<OrderCursorRow> findHistoryCursorRows(
            String normalizedStatus,
            LocalDateTime fromStart,
            LocalDateTime toExclusiveStart,
            String normalizedOrderType,
            OrderSearchCriteria searchCriteria,
            TimestampIdCursor cursor,
            int limit);
}
