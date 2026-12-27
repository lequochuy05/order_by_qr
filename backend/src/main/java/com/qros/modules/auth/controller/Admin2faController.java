package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.request.TotpConfirmRequest;
import com.qros.modules.auth.dto.request.TotpDisableRequest;
import com.qros.modules.auth.dto.request.TotpSetupRequest;
import com.qros.modules.auth.dto.response.TotpConfirmResponse;
import com.qros.modules.auth.dto.response.TotpSetupResponse;
import com.qros.modules.auth.dto.response.TotpStatusResponse;
import com.qros.modules.auth.service.AdminTotpService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints for Admin TOTP 2FA enrollment, confirmation, status inspection, and disabling.
 */
@RestController
@RequestMapping(ApiRoutes.AUTH + "/2fa")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class Admin2faController {

    private final AdminTotpService adminTotpService;

    @GetMapping("/status")
    public ApiResponse<TotpStatusResponse> getStatus(Authentication authentication) {
        return ApiResponse.success("2FA status retrieved", adminTotpService.getStatus(authentication.getName()));
    }

    @PostMapping("/totp/setup")
    public ApiResponse<TotpSetupResponse> setupTotp(
            @Valid @RequestBody TotpSetupRequest request, Authentication authentication) {
        return ApiResponse.success(
                "TOTP setup initialized", adminTotpService.setup(authentication.getName(), request.currentPassword()));
    }

    @PostMapping("/totp/confirm")
    public ApiResponse<TotpConfirmResponse> confirmTotp(
            @Valid @RequestBody TotpConfirmRequest request, Authentication authentication) {
        return ApiResponse.success(
                "TOTP 2FA enabled successfully", adminTotpService.confirm(authentication.getName(), request.code()));
    }

    @PostMapping("/totp/disable")
    public ApiResponse<Void> disableTotp(
            @Valid @RequestBody TotpDisableRequest request, Authentication authentication) {
        adminTotpService.disable(authentication.getName(), request.currentPassword(), request.code());
        return ApiResponse.success("TOTP 2FA disabled successfully", null);
    }
}
