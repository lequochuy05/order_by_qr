package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.request.TotpConfirmRequest;
import com.qros.modules.auth.dto.request.TotpDisableRequest;
import com.qros.modules.auth.dto.request.TotpSetupRequest;
import com.qros.modules.auth.dto.response.TotpConfirmResponse;
import com.qros.modules.auth.dto.response.TotpSetupResponse;
import com.qros.modules.auth.dto.response.TotpStatusResponse;
import com.qros.modules.auth.service.AdminTotpService;
import com.qros.modules.auth.service.AuthRateLimitService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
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
    private final AuthRateLimitService authRateLimitService;
    private final ClientAddressResolver clientAddressResolver;
    private final ApplicationEventPublisher eventPublisher;

    @GetMapping("/status")
    public ApiResponse<TotpStatusResponse> getStatus(Authentication authentication) {
        return ApiResponse.success("2FA status retrieved", adminTotpService.getStatus(authentication.getName()));
    }

    @PostMapping("/totp/setup")
    public ApiResponse<TotpSetupResponse> setupTotp(
            @Valid @RequestBody TotpSetupRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {
        String email = authentication.getName();
        String clientIp = clientAddressResolver.resolve(httpRequest);
        authRateLimitService.checkTwoFactorManagement(clientIp, email);
        try {
            return ApiResponse.success(
                    "TOTP setup initialized", adminTotpService.setup(email, request.currentPassword()));
        } catch (BusinessException ex) {
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    "TOTP_SETUP_FAILED",
                    "WARN",
                    null,
                    email,
                    "ADMIN",
                    clientIp,
                    "AUTH_2FA",
                    email,
                    "Admin TOTP setup failed: " + ex.getErrorCode().name()));
            throw ex;
        }
    }

    @PostMapping("/totp/confirm")
    public ApiResponse<TotpConfirmResponse> confirmTotp(
            @Valid @RequestBody TotpConfirmRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {
        String email = authentication.getName();
        String clientIp = clientAddressResolver.resolve(httpRequest);
        authRateLimitService.checkTwoFactorManagement(clientIp, email);
        try {
            TotpConfirmResponse response = adminTotpService.confirm(email, request.code());
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    "TOTP_ENABLED",
                    "WARN",
                    null,
                    email,
                    "ADMIN",
                    clientIp,
                    "AUTH_2FA",
                    email,
                    "Admin enabled TOTP 2FA and generated recovery codes"));
            return ApiResponse.success("TOTP 2FA enabled successfully", response);
        } catch (BusinessException ex) {
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    "TOTP_CONFIRM_FAILED",
                    "WARN",
                    null,
                    email,
                    "ADMIN",
                    clientIp,
                    "AUTH_2FA",
                    email,
                    "Admin TOTP confirmation failed: " + ex.getErrorCode().name()));
            throw ex;
        }
    }

    @PostMapping("/totp/disable")
    public ApiResponse<Void> disableTotp(
            @Valid @RequestBody TotpDisableRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {
        String email = authentication.getName();
        String clientIp = clientAddressResolver.resolve(httpRequest);
        authRateLimitService.checkTwoFactorManagement(clientIp, email);
        try {
            adminTotpService.disable(email, request.currentPassword(), request.code());
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    "TOTP_DISABLED",
                    "CRITICAL",
                    null,
                    email,
                    "ADMIN",
                    clientIp,
                    "AUTH_2FA",
                    email,
                    "Admin disabled TOTP 2FA (reverted to Email OTP)"));
            return ApiResponse.success("TOTP 2FA disabled successfully", null);
        } catch (BusinessException ex) {
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    "TOTP_DISABLE_FAILED",
                    "WARN",
                    null,
                    email,
                    "ADMIN",
                    clientIp,
                    "AUTH_2FA",
                    email,
                    "Admin TOTP disable failed: " + ex.getErrorCode().name()));
            throw ex;
        }
    }
}
