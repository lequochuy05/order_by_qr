package com.qros.modules.table.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateDiningTableRequest(
        @NotBlank(message = "Table number cannot be empty") @Size(max = 10, message = "Table number must not exceed 10 characters") String tableNumber,

        @NotNull(message = "Capacity is required") @Min(value = 1, message = "Capacity must be at least 1 person") Integer capacity,

        @Size(max = 50, message = "Area must not exceed 50 characters") String area) {

    public UpdateDiningTableRequest(String tableNumber, Integer capacity) {
        this(tableNumber, capacity, null);
    }
}
