package com.qros.modules.inventory.repository;

import com.qros.modules.inventory.model.enums.StockMovementType;
import com.qros.shared.pagination.TimestampIdCursor;
import java.util.List;

public interface StockMovementRepositoryCustom {

    List<StockMovementCursorRow> findCursorRows(
            Long inventoryItemId, Long orderItemId, StockMovementType type, TimestampIdCursor cursor, int limit);
}
