package com.qros.modules.inventory.repository;

import com.qros.modules.inventory.model.enums.StockMovementType;
import com.qros.shared.pagination.TimestampIdCursor;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Repository;

@Repository
public class StockMovementRepositoryImpl implements StockMovementRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<StockMovementCursorRow> findCursorRows(
            Long inventoryItemId, Long orderItemId, StockMovementType type, TimestampIdCursor cursor, int limit) {
        StringBuilder sql =
                new StringBuilder("SELECT sm.id, sm.created_at FROM stock_movements sm WHERE sm.is_deleted = false");
        Map<String, Object> params = new LinkedHashMap<>();

        if (inventoryItemId != null) {
            sql.append(" AND sm.inventory_item_id = :inventoryItemId");
            params.put("inventoryItemId", inventoryItemId);
        }
        if (orderItemId != null) {
            sql.append(" AND sm.order_item_id = :orderItemId");
            params.put("orderItemId", orderItemId);
        }
        if (type != null) {
            sql.append(" AND sm.type = :type");
            params.put("type", type.name());
        }
        // Separate cursor predicate — never emit ":cursorTs IS NULL OR ...".
        if (cursor != null) {
            sql.append(" AND (sm.created_at, sm.id) < (:cursorTs, :cursorId)");
            params.put("cursorTs", cursor.timestamp());
            params.put("cursorId", cursor.id());
        }

        sql.append(" ORDER BY sm.created_at DESC, sm.id DESC LIMIT :limit");
        params.put("limit", limit);

        Query query = entityManager.createNativeQuery(sql.toString());
        params.forEach(query::setParameter);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = query.getResultList();
        List<StockMovementCursorRow> result = new ArrayList<>(rows.size());
        for (Object[] row : rows) {
            Long id = ((Number) row[0]).longValue();
            LocalDateTime createdAt = toLocalDateTime(row[1]);
            result.add(new StockMovementCursorRow(id, createdAt));
        }
        return result;
    }

    private static LocalDateTime toLocalDateTime(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof LocalDateTime ldt) {
            return ldt;
        }
        if (value instanceof Timestamp ts) {
            return ts.toLocalDateTime();
        }
        throw new IllegalStateException(
                "Unexpected timestamp type: " + value.getClass().getName());
    }
}
