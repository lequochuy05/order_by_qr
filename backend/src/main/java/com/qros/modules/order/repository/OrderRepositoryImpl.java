package com.qros.modules.order.repository;

import com.qros.shared.pagination.OrderSearchCriteria;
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
public class OrderRepositoryImpl implements OrderRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<OrderCursorRow> findHistoryCursorRows(
            String normalizedStatus,
            LocalDateTime fromStart,
            LocalDateTime toExclusiveStart,
            String normalizedOrderType,
            OrderSearchCriteria searchCriteria,
            TimestampIdCursor cursor,
            int limit) {
        if (searchCriteria != null && searchCriteria.impossibleMatch()) {
            return List.of();
        }

        StringBuilder sql = new StringBuilder("SELECT o.id, o.created_at FROM orders o WHERE o.is_deleted = false");
        Map<String, Object> params = new LinkedHashMap<>();

        if (normalizedStatus != null) {
            if ("PREPARING".equals(normalizedStatus)) {
                sql.append(" AND o.status IN ('PENDING', 'SERVING')");
            } else {
                sql.append(" AND o.status = :status");
                params.put("status", normalizedStatus);
            }
        }

        if (fromStart != null) {
            sql.append(" AND o.created_at >= :fromStart");
            params.put("fromStart", fromStart);
        }

        if (toExclusiveStart != null) {
            sql.append(" AND o.created_at < :toExclusiveStart");
            params.put("toExclusiveStart", toExclusiveStart);
        }

        if (normalizedOrderType != null) {
            sql.append(" AND o.order_type = :orderType");
            params.put("orderType", normalizedOrderType);
        }

        if (searchCriteria != null && !searchCriteria.isEmpty()) {
            appendSearchPredicate(sql, params, searchCriteria);
        }

        // Separate cursor predicate — never emit ":cursorTs IS NULL OR ...".
        if (cursor != null) {
            sql.append(" AND (o.created_at, o.id) < (:cursorTs, :cursorId)");
            params.put("cursorTs", cursor.timestamp());
            params.put("cursorId", cursor.id());
        }

        sql.append(" ORDER BY o.created_at DESC, o.id DESC LIMIT :limit");
        params.put("limit", limit);

        Query query = entityManager.createNativeQuery(sql.toString());
        params.forEach(query::setParameter);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = query.getResultList();
        List<OrderCursorRow> result = new ArrayList<>(rows.size());
        for (Object[] row : rows) {
            Long id = ((Number) row[0]).longValue();
            LocalDateTime createdAt = toLocalDateTime(row[1]);
            result.add(new OrderCursorRow(id, createdAt));
        }
        return result;
    }

    private void appendSearchPredicate(StringBuilder sql, Map<String, Object> params, OrderSearchCriteria criteria) {
        if (criteria.exactOrderId() != null && criteria.rawLowerLikePattern() == null && !criteria.matchesTakeaway()) {
            sql.append(" AND o.id = :exactOrderId");
            params.put("exactOrderId", criteria.exactOrderId());
            return;
        }

        List<String> branches = new ArrayList<>();
        if (criteria.exactOrderId() != null) {
            branches.add("o.id = :exactOrderId");
            params.put("exactOrderId", criteria.exactOrderId());
        }
        if (criteria.numericOrderId() != null) {
            branches.add("o.id = :numericOrderId");
            params.put("numericOrderId", criteria.numericOrderId());
        }
        if (criteria.rawLowerLikePattern() != null) {
            branches.add("EXISTS (SELECT 1 FROM tables t WHERE t.id = o.table_id AND t.is_deleted = false"
                    + " AND LOWER(t.table_number) LIKE :tablePattern ESCAPE '\\')");
            params.put("tablePattern", criteria.rawLowerLikePattern());
        }
        if (criteria.matchesTakeaway()) {
            branches.add("o.order_type = 'TAKEAWAY'");
        }

        if (!branches.isEmpty()) {
            if (criteria.exactOrderId() != null && criteria.rawLowerLikePattern() != null) {
                // Legacy dual filter (orderId AND tableNumber)
                sql.append(" AND o.id = :exactOrderId AND EXISTS (SELECT 1 FROM tables t WHERE t.id = o.table_id"
                        + " AND t.is_deleted = false AND LOWER(t.table_number) LIKE :tablePattern ESCAPE '\\')");
            } else {
                sql.append(" AND (").append(String.join(" OR ", branches)).append(")");
            }
        }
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
