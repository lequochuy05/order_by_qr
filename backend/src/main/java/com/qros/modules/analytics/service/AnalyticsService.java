package com.qros.modules.analytics.service;

import com.qros.modules.analytics.dto.projection.DashboardSummaryProjection;
import com.qros.modules.analytics.dto.projection.OrderFilterSummaryProjection;
import com.qros.modules.analytics.dto.projection.OrderSummaryProjection;
import com.qros.modules.analytics.dto.projection.TableSummaryProjection;
import com.qros.modules.analytics.dto.projection.TodayRevenueSummaryProjection;
import com.qros.modules.analytics.dto.projection.UserPerformanceProjection;
import com.qros.modules.analytics.dto.response.DashboardSummaryResponse;
import com.qros.modules.analytics.dto.response.OrderDetailResponse;
import com.qros.modules.analytics.dto.response.OrderSummaryResponse;
import com.qros.modules.analytics.dto.response.RecentOrderResponse;
import com.qros.modules.analytics.dto.response.RevenuePointResponse;
import com.qros.modules.analytics.dto.response.SalesTrendPointResponse;
import com.qros.modules.analytics.dto.response.TableSummaryResponse;
import com.qros.modules.analytics.dto.response.TopSellingItemResponse;
import com.qros.modules.analytics.dto.response.UserPerformanceResponse;
import com.qros.modules.analytics.repository.AnalyticsQueryRepository;
import com.qros.modules.order.dto.response.OrderResponse;
import com.qros.modules.order.service.OrderService;
import com.qros.shared.cache.CacheNames;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.pagination.OrderSearchCriteria;
import com.qros.shared.pagination.TimestampIdCursor;
import com.qros.shared.response.CursorPageResponse;
import com.qros.shared.time.AppTime;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalyticsService {

    private static final int DEFAULT_DAYS = 30;
    private static final int DASHBOARD_DAYS = 7;
    private static final int MAX_DATE_RANGE_DAYS = 366;
    private static final int DEFAULT_LIMIT = 10;
    private static final int MAX_LIMIT = 50;

    private final AnalyticsQueryRepository analyticsQueryRepository;
    private final AnalyticsForecastService analyticsForecastService;
    private final OrderService orderService;

    @Cacheable(
            value = CacheNames.STATS_DASHBOARD,
            key = "'dashboard:' + T(com.qros.shared.time.AppTime).today() + ':' + #from + ':' + #to")
    public DashboardSummaryResponse getDashboardSummary(LocalDate from, LocalDate to) {
        DateRange range = normalizeDateRange(from, to, DASHBOARD_DAYS);

        DashboardSummaryProjection summary =
                analyticsQueryRepository.dashboardSummary(range.from(), range.toExclusive());

        LocalDate today = AppTime.now().toLocalDate();
        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime tomorrowStart = today.plusDays(1).atStartOfDay();

        OrderSummaryProjection orderSummary = analyticsQueryRepository.orderSummary(today, today.plusDays(1));

        TableSummaryProjection tableSummary = analyticsQueryRepository.tableSummary();

        TodayRevenueSummaryProjection todayRevenueSummary = analyticsQueryRepository.todayRevenueSummary(today);

        return new DashboardSummaryResponse(
                safeMoney(summary != null ? summary.getTotalRevenue() : null),
                safeLong(summary != null ? summary.getTotalOrders() : null),
                safeLong(summary != null ? summary.getTotalItemsSold() : null),
                safeMoney(summary != null ? summary.getAverageOrderValue() : null),
                safeMoney(todayRevenueSummary != null ? todayRevenueSummary.getTodayRevenue() : null),
                safeMoney(todayRevenueSummary != null ? todayRevenueSummary.getTodayAvgOrderValue() : null),
                loadRevenueSeries(range),
                loadUserPerformance(range, 5),
                loadOrderDetails(range, PageRequest.of(0, 5)).getContent(),
                loadTopSellingItems(range, 5),
                loadSalesTrend(range),
                analyticsForecastService.getRevenueForecast(),
                analyticsForecastService.getPopularItemsForecast(),
                toOrderSummaryResponse(orderSummary),
                toTableSummaryResponse(tableSummary),
                getRecentOrders(todayStart, tomorrowStart, 5));
    }

    @Cacheable(
            value = CacheNames.ANALYTICS,
            key = "'revenue:' + T(com.qros.shared.time.AppTime).today() + ':' + #from + ':' + #to")
    public List<RevenuePointResponse> getRevenueSeries(LocalDate from, LocalDate to) {
        return loadRevenueSeries(normalizeDateRange(from, to, DEFAULT_DAYS));
    }

    @Cacheable(
            value = CacheNames.ANALYTICS,
            key = "'users:' + T(com.qros.shared.time.AppTime).today() + ':' + #from + ':' + #to + ':' + #limit")
    public List<UserPerformanceResponse> getUserPerformance(LocalDate from, LocalDate to, int limit) {
        return loadUserPerformance(normalizeDateRange(from, to, DEFAULT_DAYS), limit);
    }

    public Page<OrderDetailResponse> getOrderDetails(LocalDate from, LocalDate to, Pageable pageable) {
        return loadOrderDetails(normalizeDateRange(from, to, DEFAULT_DAYS), pageable);
    }

    public CursorPageResponse<OrderDetailResponse> getOrderDetailsCursor(
            LocalDate from, LocalDate to, String cursor, int size) {
        DateRange range = normalizeDateRange(from, to, DEFAULT_DAYS);
        int safeSize = TimestampIdCursor.clampSize(size, 20, 100);
        TimestampIdCursor decodedCursor = TimestampIdCursor.decode(cursor);
        LocalDateTime fromStart = range.from().atStartOfDay();
        LocalDateTime toExclusiveStart = range.toExclusive().atStartOfDay();

        List<com.qros.modules.analytics.dto.projection.OrderDetailProjection> rows = decodedCursor == null
                ? analyticsQueryRepository.orderDetailsFirstPage(
                        range.from(), range.toExclusive(), fromStart, toExclusiveStart, safeSize + 1)
                : analyticsQueryRepository.orderDetailsAfterCursor(
                        range.from(),
                        range.toExclusive(),
                        fromStart,
                        toExclusiveStart,
                        decodedCursor.timestamp(),
                        decodedCursor.id(),
                        safeSize + 1);

        if (rows.isEmpty()) {
            return CursorPageResponse.empty(safeSize);
        }
        boolean hasNext = rows.size() > safeSize;
        List<com.qros.modules.analytics.dto.projection.OrderDetailProjection> pageRows =
                hasNext ? rows.subList(0, safeSize) : rows;
        List<OrderDetailResponse> content = pageRows.stream()
                .map(row -> new OrderDetailResponse(
                        row.getOrderId(),
                        row.getPaymentTime(),
                        row.getUserName(),
                        safeMoney(row.getFinalAmount()),
                        row.getTableNumber()))
                .toList();
        String nextCursor = null;
        if (hasNext) {
            OrderDetailResponse last = content.get(content.size() - 1);
            nextCursor = TimestampIdCursor.encode(last.paymentTime(), last.orderId());
        }
        return new CursorPageResponse<>(content, safeSize, hasNext, nextCursor);
    }

    @Cacheable(
            value = CacheNames.ANALYTICS,
            key = "'topItems:' + T(com.qros.shared.time.AppTime).today() + ':' + #from + ':' + #to + ':' + #limit")
    public List<TopSellingItemResponse> getTopSellingItems(LocalDate from, LocalDate to, int limit) {
        return loadTopSellingItems(normalizeDateRange(from, to, DEFAULT_DAYS), limit);
    }

    private List<RevenuePointResponse> loadRevenueSeries(DateRange range) {
        return analyticsQueryRepository.revenueByDay(range.from(), range.toExclusive()).stream()
                .map(row -> new RevenuePointResponse(
                        LocalDate.parse(row.getDate()), safeMoney(row.getRevenue()), safeLong(row.getOrderCount())))
                .toList();
    }

    private List<UserPerformanceResponse> loadUserPerformance(DateRange range, int limit) {
        int safeLimit = sanitizeLimit(limit);
        return analyticsQueryRepository.userPerformance(range.from(), range.toExclusive(), safeLimit).stream()
                .map(this::toUserPerformanceResponse)
                .toList();
    }

    private Page<OrderDetailResponse> loadOrderDetails(DateRange range, Pageable pageable) {
        return analyticsQueryRepository
                .orderDetails(range.from(), range.toExclusive(), pageable)
                .map(row -> new OrderDetailResponse(
                        row.getOrderId(),
                        row.getPaymentTime(),
                        row.getUserName(),
                        safeMoney(row.getFinalAmount()),
                        row.getTableNumber()));
    }

    private List<TopSellingItemResponse> loadTopSellingItems(DateRange range, int limit) {
        int safeLimit = sanitizeLimit(limit);
        return analyticsQueryRepository.topSellingItems(range.from(), range.toExclusive(), safeLimit).stream()
                .map(row -> new TopSellingItemResponse(
                        row.getMenuItemId(),
                        row.getItemName(),
                        row.getCategoryName(),
                        row.getImageUrl(),
                        safeLong(row.getQuantitySold()),
                        safeMoney(row.getRevenue())))
                .toList();
    }

    private List<SalesTrendPointResponse> loadSalesTrend(DateRange range) {
        return analyticsQueryRepository.salesTrendByDay(range.from(), range.toExclusive()).stream()
                .map(row ->
                        new SalesTrendPointResponse(LocalDate.parse(row.getDate()), safeLong(row.getQuantitySold())))
                .toList();
    }

    public Page<OrderResponse> getOrderHistory(
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber,
            @NonNull Pageable pageable) {
        return orderService.getOrderHistory(status, from, to, orderId, tableNumber, pageable);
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
        return orderService.getOrderHistoryCursor(
                status, from, to, orderId, tableNumber, orderType, search, cursor, size);
    }

    public com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse getOrderAnalytics(
            String status, LocalDate from, LocalDate to, String orderId, String tableNumber) {
        return getOrderAnalytics(status, from, to, orderId, tableNumber, null, null);
    }

    public com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse getOrderAnalytics(
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber,
            String orderType,
            String search) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BusinessException(ErrorCode.INVALID_DATE_RANGE);
        }
        String normalizedStatus = normalizeStatus(status);
        String normalizedOrderType = normalizeOrderType(orderType);
        OrderSearchCriteria searchCriteria = OrderSearchCriteria.from(search, orderId, tableNumber);
        if (searchCriteria.impossibleMatch()) {
            return com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse.empty();
        }

        LocalDateTime fromStart = from != null ? from.atStartOfDay() : null;
        LocalDateTime toExclusiveStart = to != null ? to.plusDays(1).atStartOfDay() : null;
        OrderFilterSummaryProjection summary = analyticsQueryRepository.orderFilterSummaryBreakdown(
                normalizedStatus, fromStart, toExclusiveStart, normalizedOrderType, searchCriteria);

        if (summary == null) {
            return com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse.empty();
        }

        return new com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse(
                safeLong(summary.getTotalOrders()),
                safeMoney(summary.getTotalRevenue()),
                safeLong(summary.getAllCount()),
                safeLong(summary.getCompletedCount()),
                safeMoney(summary.getCompletedRevenue()),
                safeLong(summary.getAwaitingCount()),
                safeMoney(summary.getAwaitingAmount()),
                safeLong(summary.getPreparingCount()),
                safeLong(summary.getCancelledCount()));
    }

    private List<RecentOrderResponse> getRecentOrders(
            @NonNull LocalDateTime from, @NonNull LocalDateTime toExclusive, int limit) {
        return analyticsQueryRepository.recentOrders(from, toExclusive, sanitizeLimit(limit)).stream()
                .map(row -> new RecentOrderResponse(
                        row.getOrderId(),
                        row.getStatus(),
                        safeMoney(row.getFinalAmount()),
                        row.getCreatedAt(),
                        row.getPaymentTime(),
                        row.getTableNumber()))
                .toList();
    }

    private UserPerformanceResponse toUserPerformanceResponse(UserPerformanceProjection projection) {
        return new UserPerformanceResponse(
                projection.getUserId(),
                projection.getFullName(),
                projection.getAvatarUrl(),
                safeLong(projection.getOrderCount()),
                safeMoney(projection.getRevenue()));
    }

    private OrderSummaryResponse toOrderSummaryResponse(OrderSummaryProjection projection) {
        return new OrderSummaryResponse(
                safeLong(projection != null ? projection.getTotalOrders() : null),
                safeLong(projection != null ? projection.getCompletedOrders() : null));
    }

    private TableSummaryResponse toTableSummaryResponse(TableSummaryProjection projection) {
        return new TableSummaryResponse(
                safeLong(projection != null ? projection.getTotalTables() : null),
                safeLong(projection != null ? projection.getOccupiedTables() : null));
    }

    private DateRange normalizeDateRange(LocalDate from, LocalDate to, int defaultDays) {
        LocalDate today = AppTime.now().toLocalDate();

        LocalDate safeTo = to != null ? to : today;
        LocalDate safeFrom = from != null ? from : safeTo.minusDays(defaultDays - 1L);

        if (safeFrom.isAfter(safeTo)) {
            throw new BusinessException(ErrorCode.INVALID_DATE_RANGE);
        }

        if (java.time.temporal.ChronoUnit.DAYS.between(safeFrom, safeTo) > MAX_DATE_RANGE_DAYS) {
            throw new BusinessException(
                    ErrorCode.INVALID_DATE_RANGE, "Date range cannot exceed " + MAX_DATE_RANGE_DAYS + " days");
        }

        return new DateRange(safeFrom, safeTo, safeTo.plusDays(1));
    }

    private int sanitizeLimit(int limit) {
        if (limit <= 0) {
            return DEFAULT_LIMIT;
        }

        return Math.min(limit, MAX_LIMIT);
    }

    private String normalizeStatus(String status) {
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
            com.qros.modules.order.model.enums.OrderStatus.valueOf(normalized);
            return normalized;
        } catch (IllegalArgumentException ex) {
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
            com.qros.modules.order.model.enums.OrderType.valueOf(normalized);
            return normalized;
        } catch (IllegalArgumentException ex) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid order type: " + orderType.trim());
        }
    }

    private BigDecimal safeMoney(BigDecimal value) {
        return com.qros.shared.constants.NumericDefaults.safeMoney(value);
    }

    private Long safeLong(Long value) {
        return com.qros.shared.constants.NumericDefaults.safeLong(value);
    }

    private record DateRange(LocalDate from, LocalDate to, LocalDate toExclusive) {}
}
