package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.response.SecurityAuditLogResponse;
import com.qros.modules.auth.service.AdminSessionRevocationService;
import com.qros.modules.auth.service.SecurityAuditLogService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.CursorPageResponse;
import com.qros.shared.response.PageResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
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
    private final AdminSessionRevocationService adminSessionRevocationService;
    private final ClientAddressResolver clientAddressResolver;

    @GetMapping("/audit-logs")
    public ApiResponse<PageResponse<SecurityAuditLogResponse>> getAuditLogs(
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String actorEmail,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize);
        return ApiResponse.success(
                "Security audit logs retrieved",
                securityAuditLogService.search(eventType, severity, actorEmail, pageable));
    }

    @GetMapping("/audit-logs/cursor")
    public ApiResponse<CursorPageResponse<SecurityAuditLogResponse>> getAuditLogsCursor(
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String actorEmail,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "25") int size) {
        return ApiResponse.success(
                "Security audit logs retrieved",
                securityAuditLogService.searchCursor(eventType, severity, actorEmail, cursor, size));
    }

    @DeleteMapping("/users/{userId}/sessions")
    public ApiResponse<Void> revokeAllSessionsForUser(
            @PathVariable Long userId, Authentication authentication, HttpServletRequest request) {
        adminSessionRevocationService.revokeAllSessionsForUser(
                userId, authentication.getName(), clientAddressResolver.resolve(request));
        return ApiResponse.success("All active sessions revoked for user", null);
    }
}
