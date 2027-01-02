package com.qros.modules.menu.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public record MenuItemRequest(
        @NotBlank(message = "Item name cannot be empty") @Size(max = 50, message = "Item name cannot exceed 50 characters") String name,

        @Size(max = 500, message = "Description cannot exceed 500 characters") String description,

        @Size(max = 500, message = "Image URL cannot exceed 500 characters") String img,

        @NotNull(message = "Price cannot be empty") @DecimalMin(value = "1000.0", message = "Price must be at least 1,000 VND") BigDecimal price,

        @NotNull(message = "Category ID cannot be empty") Long categoryId,
        Boolean active,
        Boolean available,

        @Min(value = 0, message = "Display order cannot be negative") Integer displayOrder,

        @Size(max = 30, message = "Maximum 30 option groups per menu item") List<@NotNull @Valid ItemOptionRequest> itemOptions,

        Long version) {}
