package com.qros.modules.order.service;

import com.qros.modules.order.dto.response.OrderResponse;
import com.qros.modules.order.dto.response.PublicOrderResponse;
import com.qros.modules.order.dto.response.TableBoardResponse;
import com.qros.modules.order.dto.response.TakeawayTodaySummaryResponse;
import com.qros.modules.order.mapper.OrderMapper;
import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.order.model.enums.PaymentStatus;
import com.qros.modules.order.repository.OrderRepository;
import com.qros.modules.table.model.DiningTable;
import com.qros.modules.table.model.TableSession;
import com.qros.modules.table.model.enums.TableSessionStatus;
import com.qros.modules.table.service.TableLookupService;
import com.qros.modules.table.service.TableSessionResolver;
import com.qros.modules.table.service.TableSessionService;
import com.qros.shared.cache.CacheNames;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.pagination.OrderSearchCriteria;
import com.qros.shared.pagination.TimestampIdCursor;
import com.qros.shared.response.CursorPageResponse;
import com.qros.shared.time.AppTime;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderQueryService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final TableLookupService tableLookupService;
    private final TableSessionService tableSessionService;
    private final TableSessionResolver tableSessionResolver;

    @PersistenceContext
    private EntityManager entityManager;

    /**
     * Temporary full list query.
     * Prefer getOrderHistory(...) with Pageable for admin screens.
     */
    public Page<OrderResponse> getAllOrders(@NonNull Pageable pageable) {
        Page<Order> orderPage = orderRepository.findAll(pageable);

        List<Long> orderIds = orderPage.getContent().stream().map(Order::getId).toList();

        if (orderIds.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, orderPage.getTotalElements());
        }

        Map<Long, Order> ordersById = orderRepository.findDistinctByIdIn(orderIds).stream()
                .collect(
                        Collectors.toMap(Order::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));

        List<OrderResponse> responses = orderIds.stream()
                .map(ordersById::get)
                .filter(java.util.Objects::nonNull)
                .map(orderMapper::toResponse)
                .toList();

        return new PageImpl<>(responses, pageable, orderPage.getTotalElements());
    }

    public Page<OrderResponse> getOrderHistory(
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber,
            @NonNull Pageable pageable) {
        Specification<Order> spec = (root, query, cb) -> {
            List<Predicate> predicates = buildPredicates(root, query, cb, status, from, to, orderId, tableNumber);

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Order> orderPage = orderRepository.findAll(spec, pageable);

        List<Long> orderIds = orderPage.getContent().stream().map(Order::getId).toList();

        if (orderIds.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, orderPage.getTotalElements());
        }

        Map<Long, Order> ordersById = orderRepository.findDistinctByIdIn(orderIds).stream()
                .collect(
                        Collectors.toMap(Order::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));

        List<OrderResponse> responses = orderIds.stream()
                .map(ordersById::get)
                .filter(java.util.Objects::nonNull)
                .map(orderMapper::toResponse)
                .toList();

        return new PageImpl<>(responses, pageable, orderPage.getTotalElements());
    }

    public CursorPageResponse<OrderResponse> getOrderHistoryCursor(
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber,
            String orderType,
            String search,
            String cursor,
            int size) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BusinessException(ErrorCode.INVALID_DATE_RANGE);
        }
        int safeSize = TimestampIdCursor.clampSize(size, 25, 100);
        String normalizedStatus = normalizeHistoryStatus(status);
        String normalizedOrderType = normalizeOrderType(orderType);
        TimestampIdCursor decodedCursor = TimestampIdCursor.decode(cursor);
        OrderSearchCriteria searchCriteria = OrderSearchCriteria.from(search, orderId, tableNumber);
        if (searchCriteria.impossibleMatch()) {
            return CursorPageResponse.empty(safeSize);
        }

        java.time.LocalDateTime fromStart = from != null ? from.atStartOfDay() : null;
        java.time.LocalDateTime toExclusiveStart = to != null ? to.plusDays(1).atStartOfDay() : null;

        List<com.qros.modules.order.repository.OrderCursorRow> rows = orderRepository.findHistoryCursorRows(
                normalizedStatus,
                fromStart,
                toExclusiveStart,
                normalizedOrderType,
                searchCriteria,
                decodedCursor,
                safeSize + 1);

        if (rows.isEmpty()) {
            return CursorPageResponse.empty(safeSize);
        }

        boolean hasNext = rows.size() > safeSize;
        List<com.qros.modules.order.repository.OrderCursorRow> pageRows = hasNext ? rows.subList(0, safeSize) : rows;
        List<Long> orderIds = pageRows.stream()
                .map(com.qros.modules.order.repository.OrderCursorRow::id)
                .toList();

        Map<Long, Order> ordersById = orderRepository.findDistinctByIdIn(orderIds).stream()
                .collect(
                        Collectors.toMap(Order::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));

        List<OrderResponse> responses = orderIds.stream()
                .map(ordersById::get)
                .filter(java.util.Objects::nonNull)
                .map(orderMapper::toResponse)
                .toList();

        String nextCursor = null;
        if (hasNext) {
            com.qros.modules.order.repository.OrderCursorRow last = pageRows.get(pageRows.size() - 1);
            nextCursor = TimestampIdCursor.encode(last.createdAt(), last.id());
        }

        return new CursorPageResponse<>(responses, safeSize, hasNext, nextCursor);
    }

    private String normalizeHistoryStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        String normalized = status.trim().toUpperCase(java.util.Locale.ROOT);
        if ("ALL".equals(normalized)) {
            return null;
        }
        if ("PREPARING".equals(normalized)) {
            return "PREPARING";
        }
        try {
            return OrderStatus.valueOf(normalized).name();
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid order status: " + status.trim());
        }
    }

    private String normalizeOrderType(String orderType) {
        if (orderType == null || orderType.isBlank()) {
            return null;
        }
        String normalized = orderType.trim().toUpperCase(java.util.Locale.ROOT);
        if ("ALL".equals(normalized)) {
            return null;
        }
        try {
            return OrderType.valueOf(normalized).name();
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid order type: " + orderType.trim());
        }
    }

    @Cacheable(value = CacheNames.ORDER_STATS)
    public Map<String, Object> getOrderAnalytics(
            String status, LocalDate from, LocalDate to, String orderId, String tableNumber) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Object[]> cq = cb.createQuery(Object[].class);
        Root<Order> root = cq.from(Order.class);

        List<Predicate> predicates = buildPredicates(root, cq, cb, status, from, to, orderId, tableNumber);

        Predicate completedPaid = cb.and(
                cb.equal(root.get("status"), OrderStatus.COMPLETED),
                cb.equal(root.get("paymentStatus"), PaymentStatus.PAID));
        var revenueExpr = cb.<BigDecimal>selectCase()
                .when(completedPaid, root.get("finalAmount"))
                .otherwise(BigDecimal.ZERO);

        cq.multiselect(cb.count(root), cb.coalesce(cb.sum(revenueExpr), BigDecimal.ZERO));

        if (!predicates.isEmpty()) {
            cq.where(cb.and(predicates.toArray(new Predicate[0])));
        }

        Object[] result = entityManager.createQuery(cq).getSingleResult();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalOrders", result[0]);
        stats.put("totalRevenue", result[1]);

        return stats;
    }

    public List<OrderResponse> getActiveTakeawayOrders() {
        return orderRepository.findActiveOrdersByType(OrderType.TAKEAWAY, activeStatuses()).stream()
                .map(orderMapper::toResponse)
                .toList();
    }

    public TakeawayTodaySummaryResponse getTakeawayTodaySummary() {
        LocalDate today = AppTime.today();
        List<Object[]> rows = orderRepository.summarizeOrdersByTypeBetween(
                OrderType.TAKEAWAY,
                OrderStatus.CANCELLED,
                PaymentStatus.PAID,
                OrderStatus.COMPLETED,
                today.atStartOfDay(),
                today.plusDays(1).atStartOfDay());
        if (rows == null || rows.isEmpty()) {
            return new TakeawayTodaySummaryResponse(0L, BigDecimal.ZERO, BigDecimal.ZERO);
        }
        Object[] row = rows.get(0);
        long totalCount = row[0] instanceof Number n ? n.longValue() : 0L;
        BigDecimal totalRevenue = toBigDecimal(row[1]);
        BigDecimal paidRevenue = toBigDecimal(row[2]);
        return new TakeawayTodaySummaryResponse(totalCount, totalRevenue, paidRevenue);
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value instanceof BigDecimal bd) {
            return bd;
        }
        if (value instanceof Number n) {
            return BigDecimal.valueOf(n.doubleValue());
        }
        return BigDecimal.ZERO;
    }

    public TableBoardResponse getTableBoard() {
        return TableBoardAssembler.assemble(
                tableSessionResolver.findActiveBySessionStatus(TableSessionStatus.OPEN),
                tableLookupService.findAllTablesOrdered(),
                orderRepository.findActiveOrderSummariesForTableBoard(),
                tableSessionResolver);
    }

    public Optional<OrderResponse> getCurrentOrderByTable(@NonNull Long tableId) {
        return findLatestActiveOrderByTableId(tableId).map(orderMapper::toResponse);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderByTableCode(@NonNull String tableCode) {
        Optional<TableSession> session = tableSessionResolver.findOpenSessionByTableCode(tableCode);
        if (session.isPresent()) {
            return orderRepository
                    .findFirstByTableSessionIdAndStatusInOrderByCreatedAtDesc(
                            session.get().getId(), activeStatuses())
                    .map(orderMapper::toPublicResponse);
        }

        return orderRepository
                .findFirstByTable_TableCodeAndStatusInOrderByCreatedAtDesc(tableCode, activeStatuses())
                .map(orderMapper::toPublicResponse);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderBySession(
            @NonNull String tableCode, @NonNull String sessionToken) {
        TableSession session = tableSessionService.requireSessionForRead(tableCode, sessionToken);

        if (!session.isOpen()) {
            return Optional.empty();
        }

        return orderRepository
                .findFirstByTableSessionIdAndStatusInOrderByCreatedAtDesc(session.getId(), activeStatuses())
                .map(orderMapper::toPublicResponse);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderByTable(@NonNull Long tableId) {
        return findLatestActiveOrderByTableId(tableId).map(orderMapper::toPublicResponse);
    }

    private Optional<Order> findLatestActiveOrderByTableId(Long tableId) {
        Optional<TableSession> session = tableSessionResolver.findOpenSessionByTableId(tableId);
        if (session.isPresent()) {
            return orderRepository.findFirstByTableSessionIdAndStatusInOrderByCreatedAtDesc(
                    session.get().getId(), activeStatuses());
        }
        return orderRepository.findFirstByTableIdAndStatusInOrderByCreatedAtDesc(tableId, activeStatuses());
    }

    @Cacheable(value = CacheNames.ORDER_ID_CACHE, key = "#id")
    public OrderResponse getOrderById(@NonNull Long id) {
        Order order =
                orderRepository.findDetailById(id).orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));

        return orderMapper.toResponse(order);
    }

    public OrderResponse getActiveTakeawayOrderById(@NonNull Long id) {
        Order order =
                orderRepository.findDetailById(id).orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));

        if (order.getOrderType() != OrderType.TAKEAWAY
                || order.getStatus() == null
                || !activeStatuses().contains(order.getStatus())) {
            throw new BusinessException(
                    ErrorCode.FORBIDDEN, "Only active takeaway orders can be viewed through this endpoint");
        }

        return orderMapper.toResponse(order);
    }

    private List<Predicate> buildPredicates(
            Root<Order> root,
            CriteriaQuery<?> query,
            CriteriaBuilder cb,
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber) {
        List<Predicate> predicates = new ArrayList<>();

        if (status != null && !status.isBlank()) {
            try {
                predicates.add(cb.equal(
                        root.get("status"), OrderStatus.valueOf(status.trim().toUpperCase(java.util.Locale.ROOT))));
            } catch (IllegalArgumentException e) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid order status: " + status.trim());
            }
        }

        if (from != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from.atStartOfDay()));
        }

        if (to != null) {
            predicates.add(cb.lessThan(root.get("createdAt"), to.plusDays(1).atStartOfDay()));
        }

        if (orderId != null && !orderId.isBlank()) {
            try {
                String normalizedOrderId =
                        orderId.trim().replaceFirst("^#+", "").trim();
                Long parsedId = Long.parseLong(normalizedOrderId);
                predicates.add(cb.equal(root.get("id"), parsedId));
            } catch (NumberFormatException e) {
                predicates.add(cb.disjunction());
            }
        }

        if (tableNumber != null && !tableNumber.isBlank()) {
            String escaped = escapeLikePattern(tableNumber.trim().toLowerCase(java.util.Locale.ROOT));
            String pattern = "%" + escaped + "%";

            Subquery<Long> subquery = query.subquery(Long.class);
            Root<Order> subRoot = subquery.from(Order.class);
            Join<Order, DiningTable> subTable = subRoot.join("table");

            subquery.select(subRoot.get("id")).where(cb.like(cb.lower(subTable.get("tableNumber")), pattern, '\\'));

            predicates.add(root.get("id").in(subquery));
        }

        return predicates;
    }

    private String escapeLikePattern(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    private List<OrderStatus> activeStatuses() {
        return OrderStatus.ACTIVE_STATUSES;
    }

    private BigDecimal safe(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
