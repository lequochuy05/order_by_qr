package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.response.SecurityAuditLogResponse;
import com.qros.modules.auth.service.RefreshTokenService;
import com.qros.modules.auth.service.SecurityAuditLogService;
import com.qros.modules.user.model.User;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.PageResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin-only endpoints for inspecting security audit logs and force-revoking user sessions (SEC-10).
 */
@RestController
@RequestMapping(ApiRoutes.SECURITY)
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class SecurityAuditController {

    private static final int MAX_PAGE_SIZE = 100;

    private final SecurityAuditLogService securityAuditLogService;
    private final RefreshTokenService refreshTokenService;
    private final UserLookupService userLookupService;
    private final ClientAddressResolver clientAddressResolver;
    private final ApplicationEventPublisher eventPublisher;

    @GetMapping("/audit-logs")
    public ApiResponse<PageResponse<SecurityAuditLogResponse>> getAuditLogs(
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String actorEmail,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize);
        return ApiResponse.success(
                "Security audit logs retrieved",
                securityAuditLogService.search(eventType, severity, actorEmail, pageable));
    }

    @DeleteMapping("/users/{userId}/sessions")
    public ApiResponse<Void> revokeAllSessionsForUser(
            @PathVariable Long userId, Authentication authentication, HttpServletRequest request) {
        User target =
                userLookupService.findById(userId).orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        refreshTokenService.revokeUserTokens(target.getId());

        User actor = userLookupService
                .findByEmailIgnoreCase(authentication.getName())
                .orElse(null);
        eventPublisher.publishEvent(new SecurityAuditEvent(
                "ALL_SESSIONS_REVOKED",
                "WARN",
                actor != null ? actor.getId() : null,
                authentication.getName(),
                actor != null ? actor.getRole().name() : "ADMIN",
                clientAddressResolver.resolve(request),
                "USER",
                String.valueOf(target.getId()),
                "Admin revoked all active sessions for user " + target.getEmail()));
        return ApiResponse.success("All active sessions revoked for user", null);
    }
}
