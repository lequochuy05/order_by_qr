package com.qros.modules.promotion.controller;

import com.qros.modules.promotion.dto.request.VoucherRequest;
import com.qros.modules.promotion.dto.response.VoucherResponse;
import com.qros.modules.promotion.dto.response.VoucherValidateResponse;
import com.qros.modules.promotion.service.VoucherCheckoutService;
import com.qros.modules.promotion.service.VoucherService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(ApiRoutes.VOUCHERS)
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;
    private final VoucherCheckoutService voucherCheckoutService;

    @GetMapping
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<PageResponse<VoucherResponse>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 24, sort = "id", direction = Direction.DESC) Pageable pageable) {
        return ApiResponse.success(PageResponse.from(voucherService.searchForManagement(q, status, pageable)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<VoucherResponse> get(@PathVariable Long id) {
        return ApiResponse.success(voucherService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<VoucherResponse> create(@Valid @RequestBody VoucherRequest request) {
        return ApiResponse.success("Voucher created successfully", voucherService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<VoucherResponse> update(@PathVariable Long id, @Valid @RequestBody VoucherRequest request) {
        return ApiResponse.success("Voucher updated successfully", voucherService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        voucherService.delete(id);
        return ApiResponse.success("Voucher deleted successfully", null);
    }

    @GetMapping("/validate")
    public ApiResponse<VoucherValidateResponse> validate(
            @RequestParam @NotBlank(message = "Voucher code cannot be empty") String code,
            @RequestParam(defaultValue = "0") @DecimalMin(value = "0.00", message = "Subtotal cannot be negative") BigDecimal subtotal) {
        return ApiResponse.success(voucherCheckoutService.validateCode(code, subtotal));
    }
}
