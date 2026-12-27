package com.qros.modules.kitchen.dto.request;

import com.qros.modules.order.model.enums.OrderItemStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record KitchenBatchStatusRequest(
        @NotEmpty(message = "Item IDs must not be empty") @Size(max = 100, message = "Cannot update more than 100 items at once") List<Long> itemIds,

        @NotNull(message = "Status is required") OrderItemStatus status) {}
