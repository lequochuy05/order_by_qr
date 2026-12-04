package com.qros.modules.payment.dto.response;

import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderItemType;
import com.qros.modules.order.model.enums.OrderStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.order.model.enums.PaymentStatus;
import com.qros.shared.constants.NumericDefaults;
import com.qros.shared.enums.PaymentMethod;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PaymentOrderResponse(
        Long id,
        OrderStatus status,
        String voucherCode,
        BigDecimal subtotalAmount,
        BigDecimal discountAmount,
        BigDecimal serviceChargePercent,
        BigDecimal serviceChargeAmount,
        BigDecimal taxPercent,
        BigDecimal taxAmount,
        BigDecimal finalAmount,
        BigDecimal paidAmount,
        LocalDate businessDate,
        OrderType orderType,
        PaymentStatus paymentStatus,
        PaymentMethod paymentMethod,
        String paidByName,
        LocalDateTime paymentTime,
        TableSummary table,
        List<Item> orderItems,
        LocalDateTime createdAt) {

    public PaymentOrderResponse(
            Long id,
            OrderStatus status,
            String voucherCode,
            BigDecimal subtotalAmount,
            BigDecimal discountAmount,
            BigDecimal finalAmount,
            BigDecimal paidAmount,
            LocalDate businessDate,
            OrderType orderType,
            PaymentStatus paymentStatus,
            PaymentMethod paymentMethod,
            String paidByName,
            LocalDateTime paymentTime,
            TableSummary table,
            List<Item> orderItems,
            LocalDateTime createdAt) {
        this(
                id,
                status,
                voucherCode,
                subtotalAmount,
                discountAmount,
                NumericDefaults.ZERO_MONEY,
                NumericDefaults.ZERO_MONEY,
                NumericDefaults.ZERO_MONEY,
                NumericDefaults.ZERO_MONEY,
                finalAmount,
                paidAmount,
                businessDate,
                orderType,
                paymentStatus,
                paymentMethod,
                paidByName,
                paymentTime,
                table,
                orderItems,
                createdAt);
    }

    public record TableSummary(Long id, String tableNumber) {}

    public record Item(
            Long id,
            Long batchId,
            MenuItemSummary menuItem,
            ComboSummary combo,
            String itemNameSnapshot,
            OrderItemType itemType,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal,
            String notes,
            boolean prepared,
            OrderItemStatus status,
            List<ItemOption> options,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {}

    public record MenuItemSummary(Long id, String name, CategorySummary category) {}

    public record CategorySummary(String name) {}

    public record ComboSummary(Long id, String name, BigDecimal price) {}

    public record ItemOption(Long valueId, String optionName, String optionValueName, BigDecimal extraPrice) {}
}
