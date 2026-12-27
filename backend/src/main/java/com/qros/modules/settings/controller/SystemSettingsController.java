package com.qros.modules.settings.controller;

import com.qros.modules.settings.dto.request.SystemSettingsUpdateRequest;
import com.qros.modules.settings.dto.response.GeocodeResultResponse;
import com.qros.modules.settings.dto.response.SystemSettingsResponse;
import com.qros.modules.settings.service.SettingsGeocodeService;
import com.qros.modules.settings.service.SystemSettingsService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.response.ApiResponse;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping(ApiRoutes.SETTINGS)
public class SystemSettingsController {

    private static final Set<String> WIFI_PASSWORD_ROLES =
            Set.of("ROLE_ADMIN", "ROLE_MANAGER", "ROLE_CASHIER", "ROLE_STAFF");

    private final SystemSettingsService settingsService;
    private final SettingsGeocodeService geocodeService;

    public SystemSettingsController(SystemSettingsService settingsService) {
        this(settingsService, null);
    }

    @Autowired
    public SystemSettingsController(SystemSettingsService settingsService, SettingsGeocodeService geocodeService) {
        this.settingsService = settingsService;
        this.geocodeService = geocodeService;
    }

    @GetMapping("/geocode")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<GeocodeResultResponse>> geocodeAddress(@RequestParam("q") String query) {
        String trimmed = query == null ? "" : query.trim();
        if (trimmed.length() < 2 || trimmed.length() > 200) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Search query must be between 2 and 200 characters");
        }
        if (geocodeService == null) {
            return ApiResponse.success(List.of());
        }
        return ApiResponse.success(geocodeService.search(trimmed));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CASHIER','STAFF','CHEF')")
    public ApiResponse<SystemSettingsResponse> getSettings(Authentication authentication) {
        SystemSettingsResponse response = settingsService.getSettings();
        boolean canViewWifiPassword = authentication != null
                && authentication.getAuthorities().stream()
                        .anyMatch(authority -> WIFI_PASSWORD_ROLES.contains(authority.getAuthority()));
        if (!canViewWifiPassword) {
            response = maskWifiPassword(response);
        }
        return ApiResponse.success(response);
    }

    private SystemSettingsResponse maskWifiPassword(SystemSettingsResponse r) {
        return new SystemSettingsResponse(
                r.id(),
                r.version(),
                r.restaurantName(),
                r.restaurantPhone(),
                r.restaurantEmail(),
                r.restaurantAddress(),
                r.logoUrl(),
                r.wifiName(),
                null,
                r.openingTime(),
                r.closingTime(),
                r.currency(),
                r.taxPercent(),
                r.serviceChargePercent(),
                r.orderingEnabled(),
                r.maintenanceMode(),
                r.cashPaymentEnabled(),
                r.onlinePaymentEnabled(),
                r.paymentQrExpiresInMinutes(),
                r.autoConfirmOrders(),
                r.kitchenOverdueThresholdMinutes(),
                r.showUnavailableItems(),
                r.showRecommendations(),
                r.showCombos(),
                r.showWeatherWidget(),
                r.weatherLocationName(),
                r.weatherLatitude(),
                r.weatherLongitude(),
                r.billTitle(),
                r.billFooterMessage(),
                r.billPaperSize(),
                r.showWifiOnBill(),
                r.autoPrintBill(),
                r.newOrderNotificationEnabled(),
                r.paymentNotificationEnabled(),
                r.kitchenOverdueNotificationEnabled(),
                r.allowSettlementWithUnfinishedItems(),
                r.customerSelfCheckoutEnabled());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SystemSettingsResponse> updateSettings(
            @Valid @RequestBody SystemSettingsUpdateRequest request, @NonNull Principal principal) {
        return ApiResponse.success(
                "System settings updated successfully", settingsService.updateSettings(request, principal.getName()));
    }

    @PostMapping("/logo")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SystemSettingsResponse> uploadLogo(
            @RequestParam("file") @NonNull MultipartFile file, @NonNull Principal principal) {
        return ApiResponse.success(
                "Restaurant logo uploaded successfully", settingsService.uploadLogo(file, principal.getName()));
    }
}
