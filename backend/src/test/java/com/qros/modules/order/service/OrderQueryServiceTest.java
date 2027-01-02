package com.qros.modules.order.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.qros.modules.order.dto.response.OrderResponse;
import com.qros.modules.order.mapper.OrderMapper;
import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.order.model.enums.PaymentStatus;
import com.qros.modules.order.repository.OrderRepository;
import com.qros.modules.table.service.TableLookupService;
import com.qros.modules.table.service.TableSessionResolver;
import com.qros.modules.table.service.TableSessionService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderQueryServiceTest {

    @Mock
    OrderRepository orderRepository;

    @Mock
    TableLookupService tableLookupService;

    @Mock
    TableSessionService tableSessionService;

    @Mock
    TableSessionResolver tableSessionResolver;

    private OrderQueryService orderQueryService;

    @BeforeEach
    void setUp() {
        orderQueryService = new OrderQueryService(
                orderRepository, new OrderMapper(), tableLookupService, tableSessionService, tableSessionResolver);
    }

    @Test
    void getActiveTakeawayOrderByIdReturnsMappedResponseForActiveTakeawayStatuses() {
        assertActiveTakeawayAllowed(1L, OrderStatus.PENDING, PaymentStatus.PENDING);
        assertActiveTakeawayAllowed(2L, OrderStatus.SERVING, PaymentStatus.PAID);
        assertActiveTakeawayAllowed(3L, OrderStatus.AWAITING_PAYMENT, PaymentStatus.PENDING);
    }

    @Test
    void getActiveTakeawayOrderByIdRejectsCompletedTakeawayOrder() {
        Order completed = Order.builder()
                .id(10L)
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .build();
        when(orderRepository.findDetailById(10L)).thenReturn(Optional.of(completed));

        assertThatThrownBy(() -> orderQueryService.getActiveTakeawayOrderById(10L))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
    }

    @Test
    void getActiveTakeawayOrderByIdRejectsCancelledTakeawayOrder() {
        Order cancelled = Order.builder()
                .id(11L)
                .orderType(OrderType.TAKEAWAY)
                .status(OrderStatus.CANCELLED)
                .paymentStatus(PaymentStatus.PENDING)
                .build();
        when(orderRepository.findDetailById(11L)).thenReturn(Optional.of(cancelled));

        assertThatThrownBy(() -> orderQueryService.getActiveTakeawayOrderById(11L))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
    }

    @Test
    void getActiveTakeawayOrderByIdRejectsActiveDineInOrder() {
        Order dineIn = Order.builder()
                .id(12L)
                .orderType(OrderType.DINE_IN)
                .status(OrderStatus.SERVING)
                .paymentStatus(PaymentStatus.PENDING)
                .build();
        when(orderRepository.findDetailById(12L)).thenReturn(Optional.of(dineIn));

        assertThatThrownBy(() -> orderQueryService.getActiveTakeawayOrderById(12L))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
    }

    @Test
    void getActiveTakeawayOrderByIdThrowsNotFoundWhenOrderDoesNotExist() {
        when(orderRepository.findDetailById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderQueryService.getActiveTakeawayOrderById(999L))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.ORDER_NOT_FOUND);
    }

    private void assertActiveTakeawayAllowed(Long id, OrderStatus status, PaymentStatus paymentStatus) {
        Order order = Order.builder()
                .id(id)
                .orderType(OrderType.TAKEAWAY)
                .status(status)
                .paymentStatus(paymentStatus)
                .build();
        when(orderRepository.findDetailById(id)).thenReturn(Optional.of(order));

        OrderResponse response = orderQueryService.getActiveTakeawayOrderById(id);

        assertThat(response.id()).isEqualTo(id);
        assertThat(response.orderType()).isEqualTo(OrderType.TAKEAWAY);
        assertThat(response.status()).isEqualTo(status);
        assertThat(response.paymentStatus()).isEqualTo(paymentStatus);
    }

    @Test
    void getOrderHistoryCursorReturnsHasNextAndPreservesOrderAndMicrosecondCursor() {
        java.time.LocalDateTime ts1 = java.time.LocalDateTime.of(2027, 1, 2, 12, 0, 0, 123_456_000);
        java.time.LocalDateTime ts2 = java.time.LocalDateTime.of(2027, 1, 2, 12, 0, 0, 123_455_000);
        java.time.LocalDateTime ts3 = java.time.LocalDateTime.of(2027, 1, 2, 11, 59, 0, 0);

        when(orderRepository.findHistoryCursorRows(
                        org.mockito.ArgumentMatchers.eq("PREPARING"),
                        org.mockito.ArgumentMatchers.isNull(),
                        org.mockito.ArgumentMatchers.isNull(),
                        org.mockito.ArgumentMatchers.eq("TAKEAWAY"),
                        org.mockito.ArgumentMatchers.any(),
                        org.mockito.ArgumentMatchers.isNull(),
                        org.mockito.ArgumentMatchers.eq(3)))
                .thenReturn(java.util.List.of(
                        new com.qros.modules.order.repository.OrderCursorRow(30L, ts1),
                        new com.qros.modules.order.repository.OrderCursorRow(20L, ts2),
                        new com.qros.modules.order.repository.OrderCursorRow(10L, ts3)));
        when(orderRepository.findDistinctByIdIn(java.util.List.of(30L, 20L)))
                .thenReturn(java.util.List.of(
                        Order.builder()
                                .id(20L)
                                .status(OrderStatus.SERVING)
                                .orderType(OrderType.TAKEAWAY)
                                .build(),
                        Order.builder()
                                .id(30L)
                                .status(OrderStatus.PENDING)
                                .orderType(OrderType.TAKEAWAY)
                                .build()));

        var page =
                orderQueryService.getOrderHistoryCursor("preparing", null, null, null, null, "takeaway", null, null, 2);

        assertThat(page.hasNext()).isTrue();
        assertThat(page.size()).isEqualTo(2);
        assertThat(page.content()).extracting(OrderResponse::id).containsExactly(30L, 20L);
        var decoded = com.qros.shared.pagination.TimestampIdCursor.decode(page.nextCursor());
        assertThat(decoded.timestamp()).isEqualTo(ts2);
        assertThat(decoded.id()).isEqualTo(20L);
    }

    @Test
    void getOrderHistoryCursorReturnsEmptyForOverflowHashOrderId() {
        var page = orderQueryService.getOrderHistoryCursor(
                null, null, null, null, null, null, "#99999999999999999999999999", null, 25);

        assertThat(page.content()).isEmpty();
        assertThat(page.hasNext()).isFalse();
        assertThat(page.nextCursor()).isNull();
    }
}
