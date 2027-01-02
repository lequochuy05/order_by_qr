package com.qros.modules.inventory.controller;

import com.qros.modules.inventory.dto.response.StockMovementResponse;
import com.qros.modules.inventory.model.enums.StockMovementType;
import com.qros.modules.inventory.service.StockMovementService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.CursorPageResponse;
import com.qros.shared.response.PageResponse;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(ApiRoutes.INVENTORY_MOVEMENTS)
@RequiredArgsConstructor
public class StockMovementController {

    private final StockMovementService stockMovementService;

    @GetMapping
    @PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")
    public ApiResponse<PageResponse<StockMovementResponse>> list(
            @RequestParam(required = false) @Min(value = 1, message = "Inventory item id must be positive") Long inventoryItemId,
            @RequestParam(required = false) @Min(value = 1, message = "Order item id must be positive") Long orderItemId,
            @RequestParam(required = false) StockMovementType type,
            @PageableDefault(size = 20, sort = "createdAt", direction = Direction.DESC) Pageable pageable) {
        if (inventoryItemId != null) {
            return ApiResponse.success(
                    PageResponse.from(stockMovementService.findByInventoryItemId(inventoryItemId, pageable)));
        }

        if (orderItemId != null) {
            return ApiResponse.success(
                    PageResponse.from(stockMovementService.findByOrderItemId(orderItemId, pageable)));
        }

        if (type != null) {
            return ApiResponse.success(PageResponse.from(stockMovementService.findByType(type, pageable)));
        }

        return ApiResponse.success(PageResponse.from(stockMovementService.findAll(pageable)));
    }

    @GetMapping("/cursor")
    @PreAuthorize("hasAnyRole('MANAGER', 'CHEF')")
    public ApiResponse<CursorPageResponse<StockMovementResponse>> listCursor(
            @RequestParam(required = false) @Min(value = 1, message = "Inventory item id must be positive") Long inventoryItemId,
            @RequestParam(required = false) @Min(value = 1, message = "Order item id must be positive") Long orderItemId,
            @RequestParam(required = false) StockMovementType type,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(stockMovementService.findCursor(inventoryItemId, orderItemId, type, cursor, size));
    }
}
