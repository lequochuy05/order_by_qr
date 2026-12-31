package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.controller.SecurityAuditController;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.TokenBlacklistService;
import com.qros.shared.security.UserAccountValidator;
import com.qros.shared.time.AppTime;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

class AuthTokenRevocationRegressionTest {

    private static final String STRONG_SECRET = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    private static final Instant FIXED_INSTANT = Instant.now().truncatedTo(ChronoUnit.SECONDS);
    private static final Clock FIXED_CLOCK = Clock.fixed(FIXED_INSTANT, ZoneOffset.UTC);

    @Test
    void bug004_sameSecondMultiDeviceLoginIssuesDistinctAccessTokensWithJti() {
        JwtService jwtService = new JwtService(jwtProperties(), FIXED_CLOCK);
        AuthService authService = new AuthService(
                mock(UserLookupService.class),
                mock(PasswordEncoder.class),
                jwtService,
                mock(AccountLockoutService.class));
        TokenBlacklistService blacklistService = new TokenBlacklistService(mock(StringRedisTemplate.class), jwtService);

        User staff = User.builder()
                .id(12L)
                .email("staff@qros.vn")
                .role(UserRole.STAFF)
                .status(UserStatus.ACTIVE)
                .build();

        String device1Token = authService.createAccessToken(staff);
        String device2Token = authService.createAccessToken(staff);

        assertThat(jwtService.extractJti(device1Token)).isNotBlank();
        assertThat(jwtService.extractJti(device2Token)).isNotBlank();
        assertThat(jwtService.extractJti(device1Token)).isNotEqualTo(jwtService.extractJti(device2Token));
        assertThat(device1Token).isNotEqualTo(device2Token);

        blacklistService.blacklistToken(device1Token);
        assertThat(blacklistService.isBlacklisted(device1Token)).isTrue();
        assertThat(blacklistService.isBlacklisted(device2Token)).isFalse();
    }

    @Test
    void bug005_sameSecondPasswordChangeInvalidatesPreviousAccessToken() {
        JwtService jwtService = new JwtService(jwtProperties(), FIXED_CLOCK);
        AuthService authService = new AuthService(
                mock(UserLookupService.class),
                mock(PasswordEncoder.class),
                jwtService,
                mock(AccountLockoutService.class));

        User staff = User.builder()
                .id(15L)
                .email("cashier@qros.vn")
                .role(UserRole.CASHIER)
                .status(UserStatus.ACTIVE)
                .tokenVersion(0L)
                .build();

        String oldToken = authService.createAccessToken(staff);
        staff.setPasswordChangedAt(LocalDateTime.ofInstant(FIXED_INSTANT, AppTime.ZONE));
        long incrementedDbVersion = 1L;
        staff.setTokenVersion(incrementedDbVersion);
        String newToken = authService.createAccessToken(staff);

        assertThat(UserAccountValidator.isFreshForPasswordVersion(oldToken, staff, jwtService, incrementedDbVersion))
                .isFalse();
        assertThat(UserAccountValidator.isFreshForPasswordVersion(newToken, staff, jwtService, incrementedDbVersion))
                .isTrue();
    }

    @Test
    void adminRevokeAllSessionsPublishesAuthInvalidationEvent() {
        UserLookupService userLookupService = mock(UserLookupService.class);
        RefreshTokenService refreshTokenService = mock(RefreshTokenService.class);
        SecurityAuditLogService securityAuditLogService = mock(SecurityAuditLogService.class);
        ClientAddressResolver clientAddressResolver = mock(ClientAddressResolver.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);

        User target = User.builder()
                .id(20L)
                .email("staff@qros.vn")
                .role(UserRole.STAFF)
                .status(UserStatus.ACTIVE)
                .build();
        User admin = User.builder()
                .id(1L)
                .email("admin@qros.vn")
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .build();

        when(userLookupService.findById(20L)).thenReturn(Optional.of(target));
        when(userLookupService.findByEmailIgnoreCase("admin@qros.vn")).thenReturn(Optional.of(admin));
        when(userLookupService.incrementTokenVersionAndGet(20L)).thenReturn(1L);
        when(clientAddressResolver.resolve(any())).thenReturn("127.0.0.1");

        AdminSessionRevocationService revocationService =
                new AdminSessionRevocationService(userLookupService, refreshTokenService, eventPublisher);
        SecurityAuditController controller =
                new SecurityAuditController(securityAuditLogService, revocationService, clientAddressResolver);

        controller.revokeAllSessionsForUser(
                20L, new UsernamePasswordAuthenticationToken("admin@qros.vn", null), mock(HttpServletRequest.class));

        verify(userLookupService).incrementTokenVersionAndGet(20L);
        verify(refreshTokenService).revokeUserTokens(20L);
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent("staff@qros.vn", null, true));
    }

    private JwtProperties jwtProperties() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret(STRONG_SECRET);
        properties.setExpirationMs(900_000);
        properties.setRefreshExpirationMs(604_800_000);
        return properties;
    }
}
