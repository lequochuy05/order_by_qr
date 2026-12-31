package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.response.ActiveSessionResponse;
import com.qros.modules.auth.service.RefreshTokenService;
import com.qros.modules.user.model.User;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.security.JwtProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Self-service endpoints letting any authenticated user inspect and revoke their own active devices (SEC-10).
 */
@RestController
@RequestMapping(ApiRoutes.AUTH + "/sessions")
@RequiredArgsConstructor
public class ActiveSessionsController {

    private final RefreshTokenService refreshTokenService;
    private final UserLookupService userLookupService;
    private final JwtProperties jwtProperties;
    private final ClientAddressResolver clientAddressResolver;
    private final ApplicationEventPublisher eventPublisher;

    @GetMapping
    public ApiResponse<List<ActiveSessionResponse>> listMySessions(
            Authentication authentication, HttpServletRequest request) {
        User user = requireCurrentUser(authentication);
        String refreshCookie = extractRefreshCookie(request);
        return ApiResponse.success(
                "Active sessions retrieved", refreshTokenService.listActiveSessions(user.getId(), refreshCookie));
    }

    @DeleteMapping("/{familyId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> revokeMySession(
            @PathVariable String familyId, Authentication authentication, HttpServletRequest request) {
        User user = requireCurrentUser(authentication);
        refreshTokenService.revokeSessionByFamilyId(user.getId(), familyId);
        eventPublisher.publishEvent(new SecurityAuditEvent(
                "SESSION_REVOKED",
                "INFO",
                user.getId(),
                user.getEmail(),
                user.getRole().name(),
                clientAddressResolver.resolve(request),
                "SESSION",
                familyId,
                "User revoked an active device session"));
        return ApiResponse.success("Session revoked", null);
    }

    @PostMapping("/revoke-others")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Map<String, Integer>> revokeOtherSessions(
            Authentication authentication, HttpServletRequest request) {
        User user = requireCurrentUser(authentication);
        String refreshCookie = extractRefreshCookie(request);
        int revokedCount = refreshTokenService.revokeOtherSessions(user.getId(), refreshCookie);
        eventPublisher.publishEvent(new SecurityAuditEvent(
                "ALL_SESSIONS_REVOKED",
                "INFO",
                user.getId(),
                user.getEmail(),
                user.getRole().name(),
                clientAddressResolver.resolve(request),
                "USER",
                String.valueOf(user.getId()),
                "User revoked " + revokedCount + " other active session(s)"));
        return ApiResponse.success("Other sessions revoked", Map.of("revokedCount", revokedCount));
    }

    private User requireCurrentUser(Authentication authentication) {
        return userLookupService
                .findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    private String extractRefreshCookie(HttpServletRequest request) {
        if (request == null || request.getCookies() == null) {
            return null;
        }
        return Arrays.stream(request.getCookies())
                .filter(cookie -> jwtProperties.getRefreshCookieName().equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }
}
