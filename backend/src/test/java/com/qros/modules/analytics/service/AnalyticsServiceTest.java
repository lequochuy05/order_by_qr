package com.qros.modules.analytics.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.analytics.dto.projection.OrderFilterSummaryProjection;
import com.qros.modules.analytics.dto.response.OrderAnalyticsSummaryResponse;
import com.qros.modules.analytics.repository.AnalyticsQueryRepository;
import com.qros.modules.order.service.OrderService;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock
    AnalyticsQueryRepository analyticsQueryRepository;

    @Mock
    AnalyticsForecastService analyticsForecastService;

    @Mock
    OrderService orderService;

    @Mock
    OrderFilterSummaryProjection orderFilterSummary;

    private AnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        analyticsService = new AnalyticsService(analyticsQueryRepository, analyticsForecastService, orderService);
    }

    @Test
    void orderAnalyticsReadsReportingFactSummaryAndAcceptsHashOrderIdPrefix() {
        LocalDate from = LocalDate.of(2026, 6, 1);
        LocalDate to = LocalDate.of(2026, 6, 19);
        var expectedCriteria = com.qros.shared.pagination.OrderSearchCriteria.from(null, "#42", " A1 ");
        when(analyticsQueryRepository.orderFilterSummaryBreakdown(
                        "COMPLETED", from.atStartOfDay(), to.plusDays(1).atStartOfDay(), null, expectedCriteria))
                .thenReturn(orderFilterSummary);
        when(orderFilterSummary.getTotalOrders()).thenReturn(3L);
        when(orderFilterSummary.getTotalRevenue()).thenReturn(BigDecimal.valueOf(450_000));
        when(orderFilterSummary.getAllCount()).thenReturn(8L);
        when(orderFilterSummary.getCompletedCount()).thenReturn(3L);
        when(orderFilterSummary.getCompletedRevenue()).thenReturn(BigDecimal.valueOf(450_000));
        when(orderFilterSummary.getAwaitingCount()).thenReturn(2L);
        when(orderFilterSummary.getAwaitingAmount()).thenReturn(BigDecimal.valueOf(120_000));
        when(orderFilterSummary.getPreparingCount()).thenReturn(2L);
        when(orderFilterSummary.getCancelledCount()).thenReturn(1L);

        OrderAnalyticsSummaryResponse result =
                analyticsService.getOrderAnalytics(" completed ", from, to, "#42", " A1 ");

        assertThat(result.totalOrders()).isEqualTo(3L);
        assertThat(result.totalRevenue()).isEqualByComparingTo("450000.00");
        assertThat(result.totalRevenue().scale()).isEqualTo(2);
        assertThat(result.allCount()).isEqualTo(8L);
        assertThat(result.completedCount()).isEqualTo(3L);
        assertThat(result.awaitingCount()).isEqualTo(2L);
        assertThat(result.awaitingAmount()).isEqualByComparingTo("120000.00");
        assertThat(result.preparingCount()).isEqualTo(2L);
        assertThat(result.cancelledCount()).isEqualTo(1L);
        verify(analyticsQueryRepository)
                .orderFilterSummaryBreakdown(
                        "COMPLETED", from.atStartOfDay(), to.plusDays(1).atStartOfDay(), null, expectedCriteria);
    }

    @Test
    void invalidOrderIdReturnsEmptySummaryWithoutQueryingOperationalOrders() {
        OrderAnalyticsSummaryResponse result = analyticsService.getOrderAnalytics(null, null, null, "abc", null);

        assertThat(result.totalOrders()).isZero();
        assertThat(result.totalRevenue()).isEqualByComparingTo("0.00");
        assertThat(result.allCount()).isZero();
    }

    @Test
    void orderDetailsCursorSplitsFirstPageAndNextPageWithPaymentTimeBounds() {
        LocalDate from = LocalDate.of(2027, 1, 1);
        LocalDate to = LocalDate.of(2027, 1, 2);
        var pt1 = java.time.LocalDateTime.of(2027, 1, 2, 11, 0, 0, 500_000);
        var pt2 = java.time.LocalDateTime.of(2027, 1, 2, 10, 0, 0, 400_000);
        var pt3 = java.time.LocalDateTime.of(2027, 1, 1, 9, 0, 0, 300_000);

        com.qros.modules.analytics.dto.projection.OrderDetailProjection p1 = detail(3L, pt1, "Cashier", "100000", "01");
        com.qros.modules.analytics.dto.projection.OrderDetailProjection p2 = detail(2L, pt2, "Cashier", "200000", "02");
        com.qros.modules.analytics.dto.projection.OrderDetailProjection p3 = detail(1L, pt3, "Cashier", "300000", "03");

        when(analyticsQueryRepository.orderDetailsFirstPage(
                        from,
                        to.plusDays(1),
                        from.atStartOfDay(),
                        to.plusDays(1).atStartOfDay(),
                        3))
                .thenReturn(java.util.List.of(p1, p2, p3));

        var first = analyticsService.getOrderDetailsCursor(from, to, null, 2);
        assertThat(first.hasNext()).isTrue();
        assertThat(first.content()).hasSize(2);
        assertThat(first.nextCursor()).isNotBlank();

        when(analyticsQueryRepository.orderDetailsAfterCursor(
                        from,
                        to.plusDays(1),
                        from.atStartOfDay(),
                        to.plusDays(1).atStartOfDay(),
                        pt2,
                        2L,
                        3))
                .thenReturn(java.util.List.of(p3));

        var second = analyticsService.getOrderDetailsCursor(from, to, first.nextCursor(), 2);
        assertThat(second.hasNext()).isFalse();
        assertThat(second.nextCursor()).isNull();
        assertThat(second.content()).hasSize(1);
    }

    private com.qros.modules.analytics.dto.projection.OrderDetailProjection detail(
            Long id, java.time.LocalDateTime paymentTime, String userName, String amount, String tableNumber) {
        return new com.qros.modules.analytics.dto.projection.OrderDetailProjection() {
            @Override
            public Long getOrderId() {
                return id;
            }

            @Override
            public java.time.LocalDateTime getPaymentTime() {
                return paymentTime;
            }

            @Override
            public String getUserName() {
                return userName;
            }

            @Override
            public BigDecimal getFinalAmount() {
                return new BigDecimal(amount);
            }

            @Override
            public String getTableNumber() {
                return tableNumber;
            }
        };
    }

    @Test
    void orderAnalyticsRejectsInvertedDateRange() {
        LocalDate from = LocalDate.of(2026, 6, 20);
        LocalDate to = LocalDate.of(2026, 6, 10);

        org.assertj.core.api.Assertions.assertThatThrownBy(
                        () -> analyticsService.getOrderAnalytics(null, from, to, null, null))
                .isInstanceOfSatisfying(
                        com.qros.shared.exception.BusinessException.class,
                        ex -> assertThat(ex.getErrorCode())
                                .isEqualTo(com.qros.shared.exception.ErrorCode.INVALID_DATE_RANGE));
    }
}
