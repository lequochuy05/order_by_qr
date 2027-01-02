package com.qros.modules.order.repository;

import com.qros.modules.order.model.Order;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.order.model.enums.PaymentStatus;
import com.qros.modules.order.repository.projection.ActiveOrderLockProjection;
import com.qros.modules.order.repository.projection.ActiveOrderSummary;
import com.qros.modules.order.repository.projection.OrderLockScopeProjection;
import com.qros.modules.table.model.TableSession;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface OrderRepository
        extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order>, OrderRepositoryCustom {
    /**
     * Lock active orders of a table when creating/adding order items.
     * Service must reject duplicates before appending to an active order.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(
            attributePaths = {
                "table",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.combo",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    @Query("""
                        SELECT o FROM Order o
                        WHERE o.tableSession.id = :sessionId
                          AND o.status IN :statuses
                        ORDER BY o.id ASC
                        """)
    List<Order> findActiveByTableSessionIdForUpdate(
            @Param("sessionId") Long sessionId, @Param("statuses") List<OrderStatus> statuses);

    @Query(value = """
                        SELECT o.id AS id,
                               o.table_session_id AS "tableSessionId"
                        FROM orders o
                        WHERE o.table_id = :tableId
                          AND o.status IN (:statuses)
                          AND o.is_deleted = false
                        ORDER BY o.id ASC
                        FOR UPDATE
                        """, nativeQuery = true)
    List<ActiveOrderLockProjection> findActiveOrderLocksByTableIdForUpdate(
            @Param("tableId") Long tableId, @Param("statuses") Collection<String> statuses);

    @Query(value = """
                        SELECT o.id AS id,
                               o.table_session_id AS "tableSessionId"
                        FROM orders o
                        WHERE o.table_session_id = :sessionId
                          AND o.status IN (:statuses)
                          AND o.is_deleted = false
                        ORDER BY o.id ASC
                        FOR UPDATE
                        """, nativeQuery = true)
    List<ActiveOrderLockProjection> findActiveOrderLocksByTableSessionIdForUpdate(
            @Param("sessionId") Long sessionId, @Param("statuses") Collection<String> statuses);

    @Modifying
    @Query("""
            UPDATE Order o
            SET o.tableSession = :session
            WHERE o.id = :orderId
              AND o.tableSession IS NULL
            """)
    int attachTableSessionIfMissing(@Param("orderId") Long orderId, @Param("session") TableSession session);

    boolean existsByTableIdAndStatusIn(Long tableId, Collection<OrderStatus> statuses);

    @Query("""
            SELECT COUNT(item) > 0
            FROM Order o
            JOIN o.orderItems item
            WHERE o.table.id = :tableId
              AND o.status IN :statuses
              AND item.status <> com.qros.modules.order.model.enums.OrderItemStatus.CANCELLED
              AND item.status <> com.qros.modules.order.model.enums.OrderItemStatus.FINISHED
            """)
    boolean existsUnfinishedBillableItemByTableId(
            @Param("tableId") Long tableId, @Param("statuses") Collection<OrderStatus> statuses);

    boolean existsByTableSessionIdAndStatusIn(Long tableSessionId, Collection<OrderStatus> statuses);

    boolean existsByVoucherCodeIgnoreCaseAndStatusIn(String voucherCode, Collection<OrderStatus> statuses);

    @Query("""
            SELECT COUNT(o)
            FROM Order o
            WHERE o.table.id IN :tableIds
              AND o.status IN :statuses
            """)
    long countActiveByTableIds(
            @Param("tableIds") Collection<Long> tableIds, @Param("statuses") Collection<OrderStatus> statuses);

    @Query("""
            SELECT DISTINCT o.table.id
            FROM Order o
            WHERE o.table.id IN :tableIds
              AND o.status IN :statuses
            """)
    List<Long> findDistinctActiveTableIdsIn(
            @Param("tableIds") Collection<Long> tableIds, @Param("statuses") Collection<OrderStatus> statuses);

    @Query("""
            SELECT COUNT(o)
            FROM Order o
            JOIN o.orderItems item
            WHERE o.tableSession.id = :sessionId
              AND o.status IN :statuses
              AND item.status <> com.qros.modules.order.model.enums.OrderItemStatus.CANCELLED
            """)
    long countBillableItemsByTableSessionId(
            @Param("sessionId") Long sessionId, @Param("statuses") Collection<OrderStatus> statuses);

    @Query(value = """
                        SELECT o.id AS id,
                               o.table_session_id AS "tableSessionId"
                        FROM orders o
                        WHERE o.table_id IN (:tableIds)
                          AND o.status IN (:statuses)
                          AND o.is_deleted = false
                        ORDER BY o.id ASC
                        FOR UPDATE
                        """, nativeQuery = true)
    List<ActiveOrderLockProjection> findActiveOrderLocksByTableIdsForUpdate(
            @Param("tableIds") Collection<Long> tableIds, @Param("statuses") Collection<String> statuses);

    @Modifying
    @Query("""
            UPDATE Order o
            SET o.status = com.qros.modules.order.model.enums.OrderStatus.CANCELLED,
                o.paymentStatus = com.qros.modules.order.model.enums.PaymentStatus.CANCELLED
            WHERE o.tableSession.id = :sessionId
              AND o.status IN :statuses
              AND NOT EXISTS (
                    SELECT item.id
                    FROM OrderItem item
                    WHERE item.order = o
                      AND item.status <> com.qros.modules.order.model.enums.OrderItemStatus.CANCELLED
              )
            """)
    int cancelEmptyActiveOrdersByTableSessionId(
            @Param("sessionId") Long sessionId, @Param("statuses") Collection<OrderStatus> statuses);

    @Query("""
            SELECT o.id AS orderId,
                   ts.id AS tableSessionId,
                   t.id AS tableId
            FROM Order o
            LEFT JOIN o.tableSession ts
            LEFT JOIN o.table t
            WHERE o.id = :id
            """)
    Optional<OrderLockScopeProjection> findLockScopeById(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id IN :ids ORDER BY o.id ASC")
    List<Order> findAllByIdInForUpdate(@Param("ids") Collection<Long> ids);

    /**
     * Lock one order for payment/cancel/update flow.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(
            attributePaths = {
                "table",
                "paidBy",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.menuItem.category",
                "orderItems.combo",
                "orderItems.combo.items",
                "orderItems.combo.items.menuItem",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(attributePaths = {"table", "tableSession", "paidBy", "orderItems"})
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findPaymentByIdForUpdate(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(attributePaths = {"table", "tableSession", "orderItems"})
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findWorkflowByIdForUpdate(@Param("id") Long id);

    /**
     * Find latest active/current order of a table by table code.
     */
    @EntityGraph(
            attributePaths = {
                "table",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.menuItem.category",
                "orderItems.combo",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    Optional<Order> findFirstByTable_TableCodeAndStatusInOrderByCreatedAtDesc(
            String tableCode, Collection<OrderStatus> statuses);

    /**
     * Find latest active/current order of a table.
     */
    @EntityGraph(
            attributePaths = {
                "table",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.combo",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    Optional<Order> findFirstByTableIdAndStatusInOrderByCreatedAtDesc(Long tableId, List<OrderStatus> statuses);

    @EntityGraph(
            attributePaths = {
                "table",
                "tableSession",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.combo",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    Optional<Order> findFirstByTableSessionIdAndStatusInOrderByCreatedAtDesc(
            Long tableSessionId, List<OrderStatus> statuses);

    /**
     * Find orders by multiple statuses.
     */
    @EntityGraph(
            attributePaths = {
                "table",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.combo",
                "orderItems.orderItemOptions"
            })
    List<Order> findByStatusIn(List<OrderStatus> statuses);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.paidBy
            LEFT JOIN FETCH o.orderItems oi
            LEFT JOIN FETCH oi.menuItem
            LEFT JOIN FETCH oi.combo
            WHERE o.orderType = :orderType
              AND o.status IN :statuses
            ORDER BY o.createdAt DESC
            """)
    List<Order> findActiveOrdersByType(
            @Param("orderType") OrderType orderType, @Param("statuses") List<OrderStatus> statuses);

    /**
     * Fetch full detail for order detail screen.
     */
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    @EntityGraph(
            attributePaths = {
                "table",
                "paidBy",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.menuItem.category",
                "orderItems.combo",
                "orderItems.combo.items",
                "orderItems.combo.items.menuItem",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    Optional<Order> findDetailById(@Param("id") Long id);

    /**
     * Fetch detail list by ids. Useful after paging/specification query.
     */
    @EntityGraph(
            attributePaths = {
                "table",
                "paidBy",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.menuItem.category",
                "orderItems.combo",
                "orderItems.combo.items",
                "orderItems.combo.items.menuItem",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    List<Order> findDistinctByIdIn(Collection<Long> ids);

    /**
     * Lightweight active order summaries for table board.
     */
    @Query(value = """
                        SELECT o.id AS id,
                               o.status AS status,
                               o.payment_status AS paymentStatus,
                               o.final_amount AS finalAmount,
                               o.table_id AS tableId,
                               t.table_number AS tableNumber,
                               o.table_session_id AS sessionId,
                               o.created_at AS createdAt
                        FROM orders o
                        JOIN tables t ON t.id = o.table_id AND t.is_deleted = false
                        WHERE o.is_deleted = false
                          AND o.status IN ('PENDING', 'SERVING', 'AWAITING_PAYMENT')
                        ORDER BY o.created_at DESC
                        """, nativeQuery = true)
    List<ActiveOrderSummary> findActiveOrderSummariesForTableBoard();

    /**
     * Orders visible on kitchen board.
     */
    @Query("""
                        SELECT DISTINCT o FROM Order o
                        JOIN o.orderItems oi
                        WHERE o.status IN :statuses
                          AND (
                                oi.status IN :activeItemStatuses
                                OR (oi.status = :finishedStatus AND oi.updatedAt >= :recentlyFinishedCutoff)
                              )
                        ORDER BY o.createdAt ASC
                        """)
    @EntityGraph(
            attributePaths = {
                "table",
                "paidBy",
                "orderItems",
                "orderItems.batch",
                "orderItems.menuItem",
                "orderItems.menuItem.category",
                "orderItems.combo",
                "orderItems.orderItemOptions",
                "orderItems.orderItemOptions.itemOptionValue"
            })
    List<Order> findKitchenOrders(
            @Param("statuses") List<OrderStatus> statuses,
            @Param("activeItemStatuses") List<OrderItemStatus> activeItemStatuses,
            @Param("finishedStatus") OrderItemStatus finishedStatus,
            @Param("recentlyFinishedCutoff") LocalDateTime recentlyFinishedCutoff);

    @Query("""
            SELECT COUNT(o),
                   COALESCE(SUM(o.finalAmount), 0),
                   COALESCE(SUM(CASE WHEN o.paymentStatus = :paidStatus OR o.status = :completedStatus THEN o.finalAmount ELSE 0 END), 0)
            FROM Order o
            WHERE o.orderType = :orderType
              AND o.status <> :cancelledStatus
              AND o.createdAt >= :startOfDay
              AND o.createdAt < :endOfDay
            """)
    List<Object[]> summarizeOrdersByTypeBetween(
            @Param("orderType") OrderType orderType,
            @Param("cancelledStatus") OrderStatus cancelledStatus,
            @Param("paidStatus") PaymentStatus paidStatus,
            @Param("completedStatus") OrderStatus completedStatus,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay);
}
