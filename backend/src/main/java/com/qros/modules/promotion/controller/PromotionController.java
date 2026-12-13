package com.qros.modules.promotion.controller;

import com.qros.modules.promotion.dto.request.PromotionRequest;
import com.qros.modules.promotion.dto.response.PromotionResponse;
import com.qros.modules.promotion.service.PromotionService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.PageResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiRoutes.PROMOTIONS)
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    @GetMapping
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<PageResponse<PromotionResponse>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 24, sort = "id", direction = Direction.DESC) Pageable pageable) {
        return ApiResponse.success(PageResponse.from(promotionService.searchForManagement(q, status, pageable)));
    }

    @GetMapping("/management-summary")
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<PageResponse<PromotionResponse>> managementSummary(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 24, sort = "id", direction = Direction.DESC) Pageable pageable) {
        return ApiResponse.success(PageResponse.from(promotionService.searchForManagement(q, status, pageable)));
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<List<PromotionResponse>> active() {
        return ApiResponse.success(promotionService.findActivePromotionResponses());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('MANAGER','STAFF','CHEF')")
    public ApiResponse<PromotionResponse> get(@PathVariable Long id) {
        return ApiResponse.success(promotionService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<PromotionResponse> create(@Valid @RequestBody PromotionRequest request) {
        return ApiResponse.success("Promotion created successfully", promotionService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<PromotionResponse> update(@PathVariable Long id, @Valid @RequestBody PromotionRequest request) {
        return ApiResponse.success("Promotion updated successfully", promotionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        promotionService.delete(id);
        return ApiResponse.success("Promotion deleted successfully", null);
    }
}
