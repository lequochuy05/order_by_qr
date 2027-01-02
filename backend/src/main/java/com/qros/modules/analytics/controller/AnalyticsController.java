package com.qros.modules.analytics.controller;

import com.qros.modules.analytics.dto.response.DashboardSummaryResponse;
import com.qros.modules.analytics.dto.response.OrderDetailResponse;
import com.qros.modules.analytics.dto.response.RevenuePointResponse;
import com.qros.modules.analytics.dto.response.TopSellingItemResponse;
import com.qros.modules.analytics.dto.response.UserPerformanceResponse;
import com.qros.modules.analytics.service.AnalyticsService;
import com.qros.modules.order.dto.response.OrderResponse;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(ApiRoutes.ANALYTICS)
@PreAuthorize("hasRole('MANAGER')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ApiResponse<DashboardSummaryResponse> dashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ApiResponse.success(analyticsService.getDashboardSummary(from, to));
    }

    @GetMapping("/revenue")
    public ApiResponse<List<RevenuePointResponse>> revenue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ApiResponse.success(analyticsService.getRevenueSeries(from, to));
    }

    @GetMapping("/users")
    public ApiResponse<List<UserPerformanceResponse>> users(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "10")
                    @Min(value = 1, message = "Limit must be at least 1") @Max(value = 50, message = "Limit cannot exceed 50") int limit) {
        return ApiResponse.success(analyticsService.getUserPerformance(from, to, limit));
    }

    @GetMapping("/orders")
    public ApiResponse<com.qros.shared.response.PageResponse<OrderDetailResponse>> orders(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 10) Pageable pageable) {
        return ApiResponse.success(
                com.qros.shared.response.PageResponse.from(analyticsService.getOrderDetails(from, to, pageable)));
    }

    @GetMapping("/orders/cursor")
    public ApiResponse<com.qros.shared.response.CursorPageResponse<OrderDetailResponse>> ordersCursor(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(analyticsService.getOrderDetailsCursor(from, to, cursor, size));
    }

    @GetMapping("/top-items")
    public ApiResponse<List<TopSellingItemResponse>> topItems(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "10")
                    @Min(value = 1, message = "Limit must be at least 1") @Max(value = 50, message = "Limit cannot exceed 50") int limit) {
        return ApiResponse.success(analyticsService.getTopSellingItems(from, to, limit));
    }

    @GetMapping("/orders/history")
    @PreAuthorize("hasAnyRole('MANAGER', 'CASHIER')")
    public ApiResponse<com.qros.shared.response.PageResponse<OrderResponse>> getOrderHistory(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String orderId,
            @RequestParam(required = false) String tableNumber,
            @PageableDefault(size = 15, sort = "createdAt", direction = Direction.DESC) Pageable pageable) {
        return ApiResponse.success(com.qros.shared.response.PageResponse.from(
                analyticsService.getOrderHistory(status, from, to, orderId, tableNumber, pageable)));
    }

    @GetMapping("/orders/history/cursor")
    @PreAuthorize("hasAnyRole('MANAGER', 'CASHIER')")
    public ApiResponse<com.qros.shared.response.CursorPageResponse<OrderResponse>> getOrderHistoryCursor(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String orderId,
            @RequestParam(required = false) String tableNumber,
            @RequestParam(required = false) String orderType,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "25") int size) {
        return ApiResponse.success(analyticsService.getOrderHistoryCursor(
                status, from, to, orderId, tableNumber, orderType, search, cursor, size));
    }

    @GetMapping("/orders/summary")
    @PreAuthorize("hasAnyRole('MANAGER', 'CASHIER')")
    public ApiResponse<com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse> getOrderAnalytics(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String orderId,
            @RequestParam(required = false) String tableNumber,
            @RequestParam(required = false) String orderType,
            @RequestParam(required = false) String search) {
        return ApiResponse.success(
                analyticsService.getOrderAnalytics(status, from, to, orderId, tableNumber, orderType, search));
    }
}
