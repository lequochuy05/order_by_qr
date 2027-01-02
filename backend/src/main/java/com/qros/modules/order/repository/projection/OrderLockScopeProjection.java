package com.qros.modules.order.repository.projection;

public interface OrderLockScopeProjection {
    Long getOrderId();

    Long getTableSessionId();

    Long getTableId();
}
