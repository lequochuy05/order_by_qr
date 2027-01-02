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
        when(analyticsQueryRepository.orderFilterSummary("COMPLETED", from, to.plusDays(1), 42L, "A1"))
                .thenReturn(orderFilterSummary);
        when(orderFilterSummary.getTotalOrders()).thenReturn(3L);
        when(orderFilterSummary.getTotalRevenue()).thenReturn(BigDecimal.valueOf(450_000));

        OrderAnalyticsSummaryResponse result =
                analyticsService.getOrderAnalytics(" completed ", from, to, "#42", " A1 ");

        assertThat(result.totalOrders()).isEqualTo(3L);
        assertThat(result.totalRevenue()).isEqualByComparingTo("450000.00");
        assertThat(result.totalRevenue().scale()).isEqualTo(2);
        verify(analyticsQueryRepository).orderFilterSummary("COMPLETED", from, to.plusDays(1), 42L, "A1");
    }

    @Test
    void invalidOrderIdReturnsEmptySummaryWithoutQueryingOperationalOrders() {
        OrderAnalyticsSummaryResponse result = analyticsService.getOrderAnalytics(null, null, null, "abc", null);

        assertThat(result.totalOrders()).isZero();
        assertThat(result.totalRevenue()).isEqualByComparingTo("0.00");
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
