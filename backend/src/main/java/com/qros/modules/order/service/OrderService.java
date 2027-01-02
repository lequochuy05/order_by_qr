package com.qros.modules.order.service;

import com.qros.modules.order.dto.request.CustomerCreateOrderRequest;
import com.qros.modules.order.dto.request.OrderItemUpdateRequest;
import com.qros.modules.order.dto.request.OrderStatusUpdateRequest;
import com.qros.modules.order.dto.request.StaffCreateOrderRequest;
import com.qros.modules.order.dto.response.OrderPreviewResponse;
import com.qros.modules.order.dto.response.OrderResponse;
import com.qros.modules.order.dto.response.PublicOrderResponse;
import com.qros.modules.order.dto.response.TableBoardResponse;
import com.qros.modules.order.dto.response.TakeawayTodaySummaryResponse;
import com.qros.modules.order.mapper.OrderMapper;
import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.repository.OrderRepository;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.idempotency.IdempotencyService;
import com.qros.shared.response.CursorPageResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * OrderService - Facade service for the order module.
 * Controllers should call this class instead of accessing smaller order
 * services directly.
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderCreationService orderCreationService;
    private final OrderQueryService orderQueryService;
    private final OrderPricingService orderPricingService;
    private final OrderStatusService orderStatusService;
    private final OrderItemWorkflowService orderItemWorkflowService;
    private final OrderRepository orderRepository;
    private final OrderPaymentReconciliationPort orderPaymentReconciliationPort;
    private final OrderMapper orderMapper;
    private final IdempotencyService idempotencyService;

    @Transactional
    public OrderResponse createCustomerOrder(@NonNull CustomerCreateOrderRequest request) {
        String requestKey = request.tableCode() + ":" + request.sessionToken() + ":" + request.clientRequestId();
        return idempotencyService.execute(
                "public-order",
                requestKey,
                request,
                OrderResponse.class,
                () -> orderCreationService.createCustomerOrder(request));
    }

    @Transactional
    public OrderResponse createStaffOrder(@NonNull StaffCreateOrderRequest request) {
        if (request.clientRequestId() != null && !request.clientRequestId().isBlank()) {
            String requestKey = "staff:" + (request.tableId() != null ? request.tableId() : "takeaway") + ":"
                    + request.clientRequestId().trim();
            return idempotencyService.execute(
                    "staff-order",
                    requestKey,
                    request,
                    OrderResponse.class,
                    () -> orderCreationService.createStaffOrder(request));
        }
        return orderCreationService.createStaffOrder(request);
    }

    public OrderPreviewResponse previewStaffOrder(@NonNull StaffCreateOrderRequest request) {
        return orderPricingService.previewStaffOrder(request);
    }

    public Page<OrderResponse> getAllOrders(@NonNull Pageable pageable) {
        return orderQueryService.getAllOrders(pageable);
    }

    public Page<OrderResponse> getOrderHistory(
            String status,
            LocalDate from,
            LocalDate to,
            String orderId,
            String tableNumber,
            @NonNull Pageable pageable) {
        return orderQueryService.getOrderHistory(status, from, to, orderId, tableNumber, pageable);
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
        return orderQueryService.getOrderHistoryCursor(
                status, from, to, orderId, tableNumber, orderType, search, cursor, size);
    }

    public Map<String, Object> getOrderAnalytics(
            String status, LocalDate from, LocalDate to, String orderId, String tableNumber) {
        return orderQueryService.getOrderAnalytics(status, from, to, orderId, tableNumber);
    }

    public List<OrderResponse> getActiveTakeawayOrders() {
        return orderQueryService.getActiveTakeawayOrders();
    }

    public TakeawayTodaySummaryResponse getTakeawayTodaySummary() {
        return orderQueryService.getTakeawayTodaySummary();
    }

    public TableBoardResponse getTableBoard() {
        return orderQueryService.getTableBoard();
    }

    public OrderResponse getOrderById(@NonNull Long id) {
        return orderQueryService.getOrderById(id);
    }

    public OrderResponse getActiveTakeawayOrderById(@NonNull Long id) {
        return orderQueryService.getActiveTakeawayOrderById(id);
    }

    public Optional<OrderResponse> getCurrentOrderByTable(@NonNull Long tableId) {
        return orderQueryService.getCurrentOrderByTable(tableId);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderByTableCode(@NonNull String tableCode) {
        return orderQueryService.getPublicCurrentOrderByTableCode(tableCode);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderBySession(
            @NonNull String tableCode, @NonNull String sessionToken) {
        return orderQueryService.getPublicCurrentOrderBySession(tableCode, sessionToken);
    }

    public Optional<PublicOrderResponse> getPublicCurrentOrderByTable(@NonNull Long tableId) {
        return orderQueryService.getPublicCurrentOrderByTable(tableId);
    }

    @Transactional
    public OrderResponse reconcileOrder(@NonNull Long id) {
        Order order =
                orderRepository.findDetailById(id).orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND));

        if (order.getStatus() == OrderStatus.COMPLETED || order.getStatus() == OrderStatus.CANCELLED) {
            return orderMapper.toResponse(order);
        }

        if (orderPaymentReconciliationPort.syncLatestPendingPayosPayment(order.getId())) {
            order = orderRepository.findDetailById(id).orElse(order);
        }

        return orderMapper.toResponse(order);
    }

    public OrderResponse updateStatus(@NonNull Long id, @NonNull OrderStatusUpdateRequest request) {
        return orderStatusService.updateStatus(id, request.status());
    }

    public OrderResponse cancelOrder(@NonNull Long id) {
        return orderStatusService.cancelOrder(id);
    }

    public OrderResponse cancelOrder(@NonNull Long id, String actorEmail, String reason) {
        return orderStatusService.cancelOrder(id, actorEmail, reason);
    }

    public void deleteOrder(@NonNull Long id) {
        orderStatusService.deleteOrder(id);
    }

    public OrderResponse updateOrderItem(@NonNull Long itemId, @NonNull OrderItemUpdateRequest request) {
        return orderItemWorkflowService.updateOrderItem(itemId, request.quantity(), request.notes());
    }

    public void cancelOrderItem(@NonNull Long itemId) {
        orderItemWorkflowService.cancelOrderItem(itemId);
    }

    public void cancelOrderItem(@NonNull Long itemId, String actorEmail, String reason) {
        orderItemWorkflowService.cancelOrderItem(itemId, actorEmail, reason);
    }

    public void updateItemStatus(@NonNull Long itemId, @NonNull OrderItemStatus status, Long userId) {
        orderItemWorkflowService.updateItemStatus(itemId, status, userId);
    }

    public void updateBatchItemStatus(@NonNull List<Long> itemIds, @NonNull OrderItemStatus status, Long userId) {
        orderItemWorkflowService.updateBatchItemStatus(itemIds, status, userId);
    }

    @Deprecated(since = "1.4.1", forRemoval = true)
    public void markItemPrepared(@NonNull Long itemId, Long userId) {
        orderItemWorkflowService.markItemPrepared(itemId, userId);
    }
}
