package com.qros.modules.order.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.order.listener.OrderCacheInvalidationService;
import com.qros.modules.order.mapper.OrderMapper;
import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.OrderItem;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.repository.OrderItemRepository;
import com.qros.modules.order.repository.OrderRepository;
import com.qros.modules.order.repository.projection.OrderLockScopeProjection;
import com.qros.modules.table.service.TableSessionService;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.OrderChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class OrderItemWorkflowServiceTest {

    @Mock
    OrderItemRepository orderItemRepository;

    @Mock
    OrderRepository orderRepository;

    @Mock
    UserLookupService userRepository;

    @Mock
    OrderInventoryReservationPort inventoryReservationService;

    @Mock
    OrderPricingService orderPricingService;

    @Mock
    OrderAuditService orderAuditService;

    @Mock
    OrderStatusService orderStatusService;

    @Mock
    OrderTableSyncService orderTableSyncService;

    @Mock
    OrderCacheInvalidationService orderCacheInvalidationService;

    @Mock
    ApplicationEventPublisher eventPublisher;

    @Mock
    OrderMapper orderMapper;

    private OrderItemWorkflowService workflowService;

    @BeforeEach
    void setUp() {
        workflowService = new OrderItemWorkflowService(
                orderItemRepository,
                orderRepository,
                userRepository,
                inventoryReservationService,
                orderPricingService,
                orderAuditService,
                orderStatusService,
                orderTableSyncService,
                orderCacheInvalidationService,
                eventPublisher,
                orderMapper);
    }

    @Test
    void cancelOrderItemAllowsCookingItemAndRestoresInventory() {
        Order order = Order.builder()
                .id(1L)
                .status(OrderStatus.SERVING)
                .subtotalAmount(BigDecimal.valueOf(50000))
                .finalAmount(BigDecimal.valueOf(50000))
                .build();

        OrderItem cookingItem = OrderItem.builder()
                .id(10L)
                .order(order)
                .status(OrderItemStatus.COOKING)
                .quantity(1)
                .lineTotal(BigDecimal.valueOf(50000))
                .build();
        order.getOrderItems().add(cookingItem);

        when(orderItemRepository.findDetailByIdForUpdate(10L)).thenReturn(Optional.of(cookingItem));
        when(orderRepository.findWorkflowByIdForUpdate(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        workflowService.cancelOrderItem(10L, "chef@example.com", "Burnt dish in kitchen");

        assertThat(cookingItem.getStatus()).isEqualTo(OrderItemStatus.CANCELLED);
        verify(inventoryReservationService).restoreOrderItem(cookingItem);
        verify(orderPricingService).recalculateOrderTotals(order);
        verify(eventPublisher).publishEvent(any(OrderChangeEvent.class));
    }

    @Test
    void updateItemStatusAllowsTransitionFromCookingToCancelled() {
        Order order = Order.builder()
                .id(1L)
                .status(OrderStatus.SERVING)
                .subtotalAmount(BigDecimal.valueOf(50000))
                .finalAmount(BigDecimal.valueOf(50000))
                .build();

        OrderItem cookingItem = OrderItem.builder()
                .id(10L)
                .order(order)
                .status(OrderItemStatus.COOKING)
                .quantity(1)
                .lineTotal(BigDecimal.valueOf(50000))
                .build();
        order.getOrderItems().add(cookingItem);

        when(orderItemRepository.findDetailByIdForUpdate(10L)).thenReturn(Optional.of(cookingItem));
        when(orderRepository.findWorkflowByIdForUpdate(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        workflowService.updateItemStatus(10L, OrderItemStatus.CANCELLED, null);

        assertThat(cookingItem.getStatus()).isEqualTo(OrderItemStatus.CANCELLED);
        verify(inventoryReservationService).restoreOrderItem(cookingItem);
        verify(orderPricingService).recalculateOrderTotals(order);
        verify(eventPublisher).publishEvent(any(OrderChangeEvent.class));
    }

    @Test
    void updateItemStatusConsumesInventoryWhenTransitioningToFinished() {
        Order order = Order.builder()
                .id(1L)
                .status(OrderStatus.SERVING)
                .subtotalAmount(BigDecimal.valueOf(50000))
                .finalAmount(BigDecimal.valueOf(50000))
                .build();

        OrderItem cookingItem = OrderItem.builder()
                .id(10L)
                .order(order)
                .status(OrderItemStatus.COOKING)
                .quantity(1)
                .lineTotal(BigDecimal.valueOf(50000))
                .build();
        order.getOrderItems().add(cookingItem);

        when(orderItemRepository.findDetailByIdForUpdate(10L)).thenReturn(Optional.of(cookingItem));
        when(orderRepository.findWorkflowByIdForUpdate(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        workflowService.updateItemStatus(10L, OrderItemStatus.FINISHED, null);

        assertThat(cookingItem.getStatus()).isEqualTo(OrderItemStatus.FINISHED);
        verify(inventoryReservationService).consumeForOrderItem(cookingItem);
        verify(inventoryReservationService, never()).restoreOrderItem(any());
    }

    @Test
    void updateItemStatusRejectsTransitionFromFinished() {
        Order order = Order.builder().id(1L).status(OrderStatus.SERVING).build();

        OrderItem finishedItem = OrderItem.builder()
                .id(10L)
                .order(order)
                .status(OrderItemStatus.FINISHED)
                .build();
        order.getOrderItems().add(finishedItem);

        when(orderItemRepository.findDetailByIdForUpdate(10L)).thenReturn(Optional.of(finishedItem));

        assertThatThrownBy(() -> workflowService.updateItemStatus(10L, OrderItemStatus.CANCELLED, null))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_INVALID_ITEM_STATUS));

        verify(inventoryReservationService, never()).restoreOrderItem(any());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void updateItemStatusAndBatchPreLockTableSessionAndOrdersBeforeItems() {
        TableSessionService tableSessionService = Mockito.mock(TableSessionService.class);
        OrderItemWorkflowService serviceWithSession = new OrderItemWorkflowService(
                orderItemRepository,
                orderRepository,
                userRepository,
                inventoryReservationService,
                orderPricingService,
                orderAuditService,
                orderStatusService,
                orderTableSyncService,
                orderCacheInvalidationService,
                eventPublisher,
                orderMapper,
                null,
                tableSessionService);

        Order orderA = Order.builder().id(10L).status(OrderStatus.SERVING).build();
        Order orderB = Order.builder().id(20L).status(OrderStatus.SERVING).build();
        OrderItem itemA = OrderItem.builder()
                .id(101L)
                .order(orderA)
                .status(OrderItemStatus.PENDING)
                .quantity(1)
                .lineTotal(BigDecimal.valueOf(30000))
                .build();
        OrderItem itemB = OrderItem.builder()
                .id(102L)
                .order(orderB)
                .status(OrderItemStatus.PENDING)
                .quantity(1)
                .lineTotal(BigDecimal.valueOf(40000))
                .build();
        orderA.getOrderItems().add(itemA);
        orderB.getOrderItems().add(itemB);

        OrderLockScopeProjection scopeA = lockScope(10L, 2L, 3L);
        OrderLockScopeProjection scopeB = lockScope(20L, 1L, 1L);

        when(orderItemRepository.findOrderLockScopesByItemIds(List.of(101L, 102L)))
                .thenReturn(List.of(scopeB, scopeA));
        when(orderItemRepository.findDetailByIdForUpdate(101L)).thenReturn(Optional.of(itemA));
        when(orderItemRepository.findDetailByIdForUpdate(102L)).thenReturn(Optional.of(itemB));
        when(orderRepository.findWorkflowByIdForUpdate(10L)).thenReturn(Optional.of(orderA));
        when(orderRepository.findWorkflowByIdForUpdate(20L)).thenReturn(Optional.of(orderB));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        serviceWithSession.updateBatchItemStatus(List.of(102L, 101L), OrderItemStatus.COOKING, null);

        InOrder lockOrder = Mockito.inOrder(tableSessionService, orderRepository, orderItemRepository);
        lockOrder.verify(tableSessionService).lockTablesAndSessionsForOrders(List.of(1L, 2L), List.of(1L, 3L));
        lockOrder.verify(orderRepository).findAllByIdInForUpdate(List.of(10L, 20L));
        lockOrder.verify(orderItemRepository).findDetailByIdForUpdate(101L);
        lockOrder.verify(orderItemRepository).findDetailByIdForUpdate(102L);
    }

    private OrderLockScopeProjection lockScope(Long orderId, Long sessionId, Long tableId) {
        return new OrderLockScopeProjection() {
            @Override
            public Long getOrderId() {
                return orderId;
            }

            @Override
            public Long getTableSessionId() {
                return sessionId;
            }

            @Override
            public Long getTableId() {
                return tableId;
            }
        };
    }
}
