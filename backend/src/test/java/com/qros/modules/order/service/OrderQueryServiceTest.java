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
import com.qros.modules.promotion.service.VoucherCheckoutService;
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

    @Mock
    OrderPricingService orderPricingService;

    @Mock
    VoucherCheckoutService voucherCheckoutService;

    private OrderQueryService orderQueryService;

    @BeforeEach
    void setUp() {
        orderQueryService = new OrderQueryService(
                orderRepository,
                new OrderMapper(),
                tableLookupService,
                tableSessionService,
                tableSessionResolver,
                orderPricingService,
                voucherCheckoutService);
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
}
