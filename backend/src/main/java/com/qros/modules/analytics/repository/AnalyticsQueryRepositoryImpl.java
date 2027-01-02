package com.qros.modules.analytics.repository;

import com.qros.modules.analytics.dto.projection.OrderFilterSummaryProjection;
import com.qros.shared.pagination.OrderSearchCriteria;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Repository;

@Repository
public class AnalyticsQueryRepositoryImpl implements AnalyticsQueryRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public OrderFilterSummaryProjection orderFilterSummaryBreakdown(
            String normalizedStatus,
            LocalDateTime fromStart,
            LocalDateTime toExclusiveStart,
            String normalizedOrderType,
            OrderSearchCriteria searchCriteria) {
        if (searchCriteria != null && searchCriteria.impossibleMatch()) {
            return new SummaryProjectionRecord(
                    0L, BigDecimal.ZERO, 0L, 0L, BigDecimal.ZERO, 0L, BigDecimal.ZERO, 0L, 0L);
        }

        Map<String, Object> params = new LinkedHashMap<>();
        String statusPredicate = buildStatusPredicate(normalizedStatus, params);

        StringBuilder sql = new StringBuilder();
        sql.append("SELECT ");
        if (statusPredicate != null) {
            sql.append("COUNT(fact.order_id) FILTER (WHERE ")
                    .append(statusPredicate)
                    .append(") AS totalOrders, ");
            sql.append("COALESCE(SUM(fact.final_amount) FILTER (WHERE ")
                    .append(statusPredicate)
                    .append(" AND fact.status = 'COMPLETED' AND fact.payment_status = 'PAID'), 0) AS totalRevenue, ");
        } else {
            sql.append("COUNT(fact.order_id) AS totalOrders, ");
            sql.append(
                    "COALESCE(SUM(fact.final_amount) FILTER (WHERE fact.status = 'COMPLETED' AND fact.payment_status = 'PAID'), 0) AS totalRevenue, ");
        }
        // Breakdown ignores `status` so all status filter chips remain populated when switching chips.
        sql.append("COUNT(fact.order_id) AS allCount, ");
        sql.append("COUNT(fact.order_id) FILTER (WHERE fact.status = 'COMPLETED') AS completedCount, ");
        sql.append(
                "COALESCE(SUM(fact.final_amount) FILTER (WHERE fact.status = 'COMPLETED' AND fact.payment_status = 'PAID'), 0) AS completedRevenue, ");
        sql.append("COUNT(fact.order_id) FILTER (WHERE fact.status = 'AWAITING_PAYMENT') AS awaitingCount, ");
        sql.append(
                "COALESCE(SUM(fact.final_amount) FILTER (WHERE fact.status = 'AWAITING_PAYMENT'), 0) AS awaitingAmount, ");
        sql.append("COUNT(fact.order_id) FILTER (WHERE fact.status IN ('PENDING', 'SERVING')) AS preparingCount, ");
        sql.append("COUNT(fact.order_id) FILTER (WHERE fact.status = 'CANCELLED') AS cancelledCount ");
        sql.append("FROM order_reporting_fact fact WHERE 1=1");

        if (fromStart != null) {
            sql.append(" AND fact.created_at >= :fromStart");
            params.put("fromStart", fromStart);
        }
        if (toExclusiveStart != null) {
            sql.append(" AND fact.created_at < :toExclusiveStart");
            params.put("toExclusiveStart", toExclusiveStart);
        }
        if (normalizedOrderType != null) {
            sql.append(" AND fact.order_type = :orderType");
            params.put("orderType", normalizedOrderType);
        }
        if (searchCriteria != null && !searchCriteria.isEmpty()) {
            appendSearchPredicate(sql, params, searchCriteria);
        }

        Query query = entityManager.createNativeQuery(sql.toString());
        params.forEach(query::setParameter);

        Object[] row = (Object[]) query.getSingleResult();
        return new SummaryProjectionRecord(
                toLong(row[0]),
                toBigDecimal(row[1]),
                toLong(row[2]),
                toLong(row[3]),
                toBigDecimal(row[4]),
                toLong(row[5]),
                toBigDecimal(row[6]),
                toLong(row[7]),
                toLong(row[8]));
    }

    private String buildStatusPredicate(String normalizedStatus, Map<String, Object> params) {
        if (normalizedStatus == null) {
            return null;
        }
        if ("PREPARING".equals(normalizedStatus)) {
            return "fact.status IN ('PENDING', 'SERVING')";
        }
        params.put("status", normalizedStatus);
        return "fact.status = :status";
    }

    private void appendSearchPredicate(StringBuilder sql, Map<String, Object> params, OrderSearchCriteria criteria) {
        if (criteria.exactOrderId() != null && criteria.rawLowerLikePattern() == null && !criteria.matchesTakeaway()) {
            sql.append(" AND fact.order_id = :exactOrderId");
            params.put("exactOrderId", criteria.exactOrderId());
            return;
        }

        if (criteria.exactOrderId() != null && criteria.rawLowerLikePattern() != null) {
            sql.append(" AND fact.order_id = :exactOrderId"
                    + " AND LOWER(COALESCE(fact.table_number_snapshot, '')) LIKE :tablePattern ESCAPE '\\'");
            params.put("exactOrderId", criteria.exactOrderId());
            params.put("tablePattern", criteria.rawLowerLikePattern());
            return;
        }

        List<String> branches = new ArrayList<>();
        if (criteria.numericOrderId() != null) {
            branches.add("fact.order_id = :numericOrderId");
            params.put("numericOrderId", criteria.numericOrderId());
        }
        if (criteria.rawLowerLikePattern() != null) {
            branches.add("LOWER(COALESCE(fact.table_number_snapshot, '')) LIKE :tablePattern ESCAPE '\\'");
            params.put("tablePattern", criteria.rawLowerLikePattern());
        }
        if (criteria.matchesTakeaway()) {
            branches.add("fact.order_type = 'TAKEAWAY'");
        }
        if (!branches.isEmpty()) {
            sql.append(" AND (").append(String.join(" OR ", branches)).append(")");
        }
    }

    private static Long toLong(Object value) {
        return value instanceof Number n ? n.longValue() : 0L;
    }

    private static BigDecimal toBigDecimal(Object value) {
        if (value instanceof BigDecimal bd) {
            return bd;
        }
        if (value instanceof Number n) {
            return BigDecimal.valueOf(n.doubleValue());
        }
        return BigDecimal.ZERO;
    }

    private record SummaryProjectionRecord(
            Long totalOrders,
            BigDecimal totalRevenue,
            Long allCount,
            Long completedCount,
            BigDecimal completedRevenue,
            Long awaitingCount,
            BigDecimal awaitingAmount,
            Long preparingCount,
            Long cancelledCount)
            implements OrderFilterSummaryProjection {

        @Override
        public Long getTotalOrders() {
            return totalOrders;
        }

        @Override
        public BigDecimal getTotalRevenue() {
            return totalRevenue;
        }

        @Override
        public Long getAllCount() {
            return allCount;
        }

        @Override
        public Long getCompletedCount() {
            return completedCount;
        }

        @Override
        public BigDecimal getCompletedRevenue() {
            return completedRevenue;
        }

        @Override
        public Long getAwaitingCount() {
            return awaitingCount;
        }

        @Override
        public BigDecimal getAwaitingAmount() {
            return awaitingAmount;
        }

        @Override
        public Long getPreparingCount() {
            return preparingCount;
        }

        @Override
        public Long getCancelledCount() {
            return cancelledCount;
        }
    }
}
