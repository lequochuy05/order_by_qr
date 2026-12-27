package com.qros.modules.auth.controller;

import com.qros.modules.auth.dto.internal.LoginResult;
import com.qros.modules.auth.dto.internal.RefreshResult;
import com.qros.modules.auth.dto.request.EmailPasswordResetRequest;
import com.qros.modules.auth.dto.request.LoginRequest;
import com.qros.modules.auth.dto.request.Resend2faRequest;
import com.qros.modules.auth.dto.request.Verify2faRequest;
import com.qros.modules.auth.dto.response.LoginResponse;
import com.qros.modules.auth.dto.response.TokenResponse;
import com.qros.modules.auth.service.Admin2faService;
import com.qros.modules.auth.service.AuthRateLimitService;
import com.qros.modules.auth.service.AuthService;
import com.qros.modules.auth.service.PasswordResetService;
import com.qros.modules.auth.service.RefreshTokenService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.security.CookieRequestOriginValidator;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.TokenBlacklistService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Arrays;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiRoutes.AUTH)
public class AuthController {

    private final AuthService authService;
    private final AuthRateLimitService authRateLimitService;
    private final RefreshTokenService refreshTokenService;
    private final PasswordResetService passwordResetService;
    private final JwtProperties jwtProperties;
    private final ClientAddressResolver clientAddressResolver;
    private final CookieRequestOriginValidator cookieRequestOriginValidator;
    private final TokenBlacklistService tokenBlacklistService;
    private final Admin2faService admin2faService;
    private final ApplicationEventPublisher eventPublisher;

    public AuthController(
            AuthService authService,
            AuthRateLimitService authRateLimitService,
            RefreshTokenService refreshTokenService,
            PasswordResetService passwordResetService,
            JwtProperties jwtProperties,
            ClientAddressResolver clientAddressResolver,
            CookieRequestOriginValidator cookieRequestOriginValidator,
            TokenBlacklistService tokenBlacklistService) {
        this(
                authService,
                authRateLimitService,
                refreshTokenService,
                passwordResetService,
                jwtProperties,
                clientAddressResolver,
                cookieRequestOriginValidator,
                tokenBlacklistService,
                null,
                null);
    }

    public AuthController(
            AuthService authService,
            AuthRateLimitService authRateLimitService,
            RefreshTokenService refreshTokenService,
            PasswordResetService passwordResetService,
            JwtProperties jwtProperties,
            ClientAddressResolver clientAddressResolver,
            CookieRequestOriginValidator cookieRequestOriginValidator,
            TokenBlacklistService tokenBlacklistService,
            Admin2faService admin2faService) {
        this(
                authService,
                authRateLimitService,
                refreshTokenService,
                passwordResetService,
                jwtProperties,
                clientAddressResolver,
                cookieRequestOriginValidator,
                tokenBlacklistService,
                admin2faService,
                null);
    }

    @Autowired
    public AuthController(
            AuthService authService,
            AuthRateLimitService authRateLimitService,
            RefreshTokenService refreshTokenService,
            PasswordResetService passwordResetService,
            JwtProperties jwtProperties,
            ClientAddressResolver clientAddressResolver,
            CookieRequestOriginValidator cookieRequestOriginValidator,
            TokenBlacklistService tokenBlacklistService,
            Admin2faService admin2faService,
            ApplicationEventPublisher eventPublisher) {
        this.authService = authService;
        this.authRateLimitService = authRateLimitService;
        this.refreshTokenService = refreshTokenService;
        this.passwordResetService = passwordResetService;
        this.jwtProperties = jwtProperties;
        this.clientAddressResolver = clientAddressResolver;
        this.cookieRequestOriginValidator = cookieRequestOriginValidator;
        this.tokenBlacklistService = tokenBlacklistService;
        this.admin2faService = admin2faService;
        this.eventPublisher = eventPublisher;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(
            @Valid @RequestBody LoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        String clientAddress = clientAddressResolver.resolve(request);
        authRateLimitService.checkLogin(clientAddress, req.email());
        LoginResult result;
        try {
            result = authService.login(req, clientAddress);
        } catch (BusinessException ex) {
            publishAudit(
                    "LOGIN_FAILED",
                    ex.getErrorCode() == ErrorCode.ACCOUNT_LOCKED ? "CRITICAL" : "WARN",
                    null,
                    req.email(),
                    null,
                    clientAddress,
                    "AUTH",
                    null,
                    "Login failed: " + ex.getErrorCode().name());
            throw ex;
        }

        if (result.response().requires2fa()) {
            String message =
                    Admin2faService.METHOD_TOTP.equals(result.response().twoFactorMethod())
                            ? "Please enter the verification code from your authenticator app"
                            : "Please enter the 2FA OTP sent to your email";
            return ApiResponse.success(message, result.response());
        }

        String refreshToken = refreshTokenService.createRefreshToken(
                result.authUser(), clientAddress, request.getHeader("User-Agent"));

        setRefreshCookie(response, refreshToken, Duration.ofMillis(jwtProperties.getRefreshExpirationMs()));
        publishAudit(
                "LOGIN_SUCCESS",
                "INFO",
                result.authUser().userId(),
                result.authUser().email(),
                result.authUser().role().name(),
                clientAddress,
                "AUTH",
                String.valueOf(result.authUser().userId()),
                "User signed in");

        return ApiResponse.success("Login successful", result.response());
    }

    @PostMapping("/verify-2fa")
    public ApiResponse<LoginResponse> verify2fa(
            @Valid @RequestBody Verify2faRequest req, HttpServletRequest request, HttpServletResponse response) {
        if (admin2faService == null) {
            throw new BusinessException(ErrorCode.FEATURE_DISABLED);
        }
        String clientAddress = clientAddressResolver.resolve(request);
        String ticketEmail = admin2faService.getTicketEmail(req.preAuthToken());
        authRateLimitService.checkLogin(clientAddress, ticketEmail != null ? ticketEmail : req.preAuthToken());

        String email;
        try {
            email = admin2faService.verify2fa(req.preAuthToken(), req.otp());
        } catch (BusinessException ex) {
            publishAudit(
                    "LOGIN_2FA_FAILED",
                    ex.getErrorCode() == ErrorCode.TOO_MANY_2FA_ATTEMPTS ? "CRITICAL" : "WARN",
                    null,
                    ticketEmail,
                    "ADMIN",
                    clientAddress,
                    "AUTH",
                    null,
                    "2FA verification failed: " + ex.getErrorCode().name());
            throw ex;
        }
        LoginResult result = authService.complete2faLogin(email, clientAddress);

        String refreshToken = refreshTokenService.createRefreshToken(
                result.authUser(), clientAddress, request.getHeader("User-Agent"));
        setRefreshCookie(response, refreshToken, Duration.ofMillis(jwtProperties.getRefreshExpirationMs()));
        publishAudit(
                "LOGIN_SUCCESS",
                "INFO",
                result.authUser().userId(),
                result.authUser().email(),
                result.authUser().role().name(),
                clientAddress,
                "AUTH",
                String.valueOf(result.authUser().userId()),
                "Admin signed in with 2FA");

        return ApiResponse.success("2FA verification successful", result.response());
    }

    @PostMapping("/resend-2fa")
    public ApiResponse<Void> resend2fa(@Valid @RequestBody Resend2faRequest req, HttpServletRequest request) {
        if (admin2faService == null) {
            throw new BusinessException(ErrorCode.FEATURE_DISABLED);
        }
        String clientAddress = clientAddressResolver.resolve(request);
        String ticketEmail = admin2faService.getTicketEmail(req.preAuthToken());
        authRateLimitService.checkLogin(clientAddress, ticketEmail != null ? ticketEmail : req.preAuthToken());

        admin2faService.resend2fa(req.preAuthToken());
        return ApiResponse.success("New verification code has been sent to your email", null);
    }

    @PostMapping("/refresh")
    public ApiResponse<TokenResponse> refresh(HttpServletRequest request, HttpServletResponse response) {
        cookieRequestOriginValidator.requireAllowedOrigin(request);
        String clientAddress = clientAddressResolver.resolve(request);
        authRateLimitService.checkRefresh(clientAddress);
        String oldRefreshToken = extractRefreshToken(request);

        RefreshResult result =
                refreshTokenService.refreshAccessToken(oldRefreshToken, clientAddress, request.getHeader("User-Agent"));

        setRefreshCookie(response, result.refreshToken(), Duration.ofMillis(jwtProperties.getRefreshExpirationMs()));

        return ApiResponse.success("Token refreshed", result.response());
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        cookieRequestOriginValidator.requireAllowedOrigin(request);
        final String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            tokenBlacklistService.blacklistToken(token);
        }

        if (request.getCookies() != null) {
            Arrays.stream(request.getCookies())
                    .filter(cookie -> jwtProperties.getRefreshCookieName().equals(cookie.getName()))
                    .map(Cookie::getValue)
                    .findFirst()
                    .ifPresent(refreshTokenService::revokeRefreshToken);
        }

        clearRefreshCookie(response);

        return ApiResponse.success("Logout successful", null);
    }

    @PostMapping("/forgot-password-email")
    public ApiResponse<Void> forgotPassword(
            @RequestParam(required = false) String email,
            @RequestBody(required = false) java.util.Map<String, String> body,
            HttpServletRequest request) {
        String resolvedEmail = resolveContactField(email, body, "email");
        String clientAddress = clientAddressResolver.resolve(request);
        authRateLimitService.checkForgotPassword(clientAddress, resolvedEmail);
        try {
            passwordResetService.createPasswordResetToken(resolvedEmail);
        } catch (BusinessException e) {
            if (e.getErrorCode() != ErrorCode.EMAIL_NOT_FOUND) throw e;
        }
        return ApiResponse.success(
                "If your email exists in our system, you will receive password reset instructions.", null);
    }

    @PostMapping("/reset-password-email")
    public ApiResponse<Void> resetPassword(
            @Valid @RequestBody @NonNull EmailPasswordResetRequest req, HttpServletRequest request) {
        String clientAddress = clientAddressResolver.resolve(request);
        authRateLimitService.checkPasswordReset(clientAddress, req.token());
        passwordResetService.resetPassword(req.token(), req.newPassword());
        return ApiResponse.success("Password reset successfully.", null);
    }

    private String resolveContactField(String queryValue, java.util.Map<String, String> body, String fieldName) {
        String candidate = queryValue != null && !queryValue.isBlank()
                ? queryValue.trim()
                : (body != null && body.get(fieldName) != null
                        ? body.get(fieldName).trim()
                        : "");
        if (candidate.isBlank()) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, fieldName + " is required");
        }
        return candidate;
    }

    private String extractRefreshToken(HttpServletRequest request) {
        if (request.getCookies() == null) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN, "Refresh token missing");
        }

        return Arrays.stream(request.getCookies())
                .filter(cookie -> jwtProperties.getRefreshCookieName().equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN, "Refresh token missing"));
    }

    private void setRefreshCookie(HttpServletResponse response, String token, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(jwtProperties.getRefreshCookieName(), token)
                .httpOnly(true)
                .secure(jwtProperties.isRefreshCookieSecure())
                .sameSite(jwtProperties.getRefreshCookieSameSite())
                .path(ApiRoutes.PREFIX)
                .maxAge(maxAge)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        setRefreshCookie(response, "", Duration.ZERO);
    }

    private void publishAudit(
            String eventType,
            String severity,
            Long actorUserId,
            String actorEmail,
            String actorRole,
            String clientIp,
            String targetType,
            String targetId,
            String details) {
        if (eventPublisher != null) {
            eventPublisher.publishEvent(new SecurityAuditEvent(
                    eventType, severity, actorUserId, actorEmail, actorRole, clientIp, targetType, targetId, details));
        }
    }
}
