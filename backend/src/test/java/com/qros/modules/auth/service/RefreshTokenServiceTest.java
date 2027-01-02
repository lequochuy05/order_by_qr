package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.dto.internal.AuthenticatedUser;
import com.qros.modules.auth.dto.internal.RefreshResult;
import com.qros.modules.auth.store.RefreshTokenStore;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.time.AppTime;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class RefreshTokenServiceTest {

    private final ExecutorService executor = Executors.newFixedThreadPool(2);

    private InMemoryRefreshTokenStore tokenStore;
    private JwtProperties jwtProperties;
    private JwtService jwtService;
    private UserLookupService userRepository;
    private RefreshTokenService refreshTokenService;
    private User user;

    @BeforeEach
    void setUp() {
        jwtProperties = jwtProperties();
        jwtService = new JwtService(jwtProperties);
        userRepository = mock(UserLookupService.class);

        user = User.builder()
                .id(7L)
                .email("manager@example.com")
                .fullName("Manager")
                .password("encoded")
                .role(UserRole.MANAGER)
                .status(UserStatus.ACTIVE)
                .tokenVersion(0L)
                .build();

        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(userRepository.findTokenVersionById(user.getId())).thenAnswer(inv -> Optional.of(user.getTokenVersion()));

        tokenStore = new InMemoryRefreshTokenStore();
        refreshTokenService = new RefreshTokenService(tokenStore, jwtService, userRepository, jwtProperties);
    }

    @AfterEach
    void tearDown() {
        executor.shutdownNow();
    }

    @Test
    void concurrentRefreshAllowsExactlyOneRequestToRotateToken() throws Exception {
        String refreshToken = refreshTokenService.createRefreshToken(AuthenticatedUser.from(user));
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);

        Future<Boolean> first = executor.submit(() -> attemptRefresh(refreshToken, ready, start));
        Future<Boolean> second = executor.submit(() -> attemptRefresh(refreshToken, ready, start));

        ready.await();
        start.countDown();

        assertThat(List.of(first.get(), second.get())).containsExactlyInAnyOrder(true, false);
    }

    @Test
    void rotatedTokenCannotBeReusedAndRevokesActiveSessionFamily() {
        String tokenA = refreshTokenService.createRefreshToken(AuthenticatedUser.from(user));

        RefreshResult firstRotation = refreshTokenService.refreshAccessToken(tokenA);
        String tokenB = firstRotation.refreshToken();

        assertThat(tokenB).isNotBlank().isNotEqualTo(tokenA);
        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(tokenA))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));

        // Reuse of old tokenA must have immediately revoked tokenB in the same family
        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(tokenB))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
    }

    @Test
    void revokedTokenCannotBeRefreshed() {
        String refreshToken = refreshTokenService.createRefreshToken(AuthenticatedUser.from(user));

        refreshTokenService.revokeRefreshToken(refreshToken);

        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(refreshToken))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
    }

    @Test
    void refreshTokenIssuedBeforePasswordChangeCannotBeRefreshed() {
        String refreshToken = refreshTokenService.createRefreshToken(AuthenticatedUser.from(user));
        user.setPasswordChangedAt(AppTime.now().plusSeconds(1));

        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(refreshToken))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
    }

    @Test
    void refreshWithPositiveTokenVersionPropagatesVersionAndIssuesDistinctSameSecondAccessTokens() {
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-30T10:00:00Z"), ZoneOffset.UTC);
        JwtService fixedJwtService = new JwtService(jwtProperties, fixedClock);
        RefreshTokenService fixedService =
                new RefreshTokenService(tokenStore, fixedJwtService, userRepository, jwtProperties);

        user.setTokenVersion(3L);
        String refresh1 = fixedService.createRefreshToken(AuthenticatedUser.from(user));
        assertThat(fixedJwtService.extractTokenVersion(refresh1)).isEqualTo(3L);

        RefreshResult rotated1 = fixedService.refreshAccessToken(refresh1);
        RefreshResult rotated2 = fixedService.refreshAccessToken(rotated1.refreshToken());

        assertThat(fixedJwtService.extractTokenVersion(rotated1.response().accessToken()))
                .isEqualTo(3L);
        assertThat(fixedJwtService.extractTokenVersion(rotated1.refreshToken())).isEqualTo(3L);
        assertThat(fixedJwtService.extractJti(rotated1.response().accessToken()))
                .isNotBlank()
                .isNotEqualTo(fixedJwtService.extractJti(rotated2.response().accessToken()));
        assertThat(rotated1.response().accessToken())
                .isNotEqualTo(rotated2.response().accessToken());

        // Same-second version bump immediately rejects the active refresh token via direct DB lookup.
        user.setTokenVersion(4L);
        assertThatThrownBy(() -> fixedService.refreshAccessToken(rotated2.refreshToken()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
    }

    @Test
    void refreshTokenWithMissingOrInvalidUidClaimThrowsInvalidRefreshToken() {
        String missingUidToken = jwtService.generateRefreshToken(user.getEmail(), Map.of("role", "MANAGER"));
        String badUidToken = jwtService.generateRefreshToken(user.getEmail(), Map.of("uid", "not-a-number"));

        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(missingUidToken))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
        assertThatThrownBy(() -> refreshTokenService.refreshAccessToken(badUidToken))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN));
    }

    private boolean attemptRefresh(String refreshToken, CountDownLatch ready, CountDownLatch start) throws Exception {
        ready.countDown();
        start.await();

        try {
            refreshTokenService.refreshAccessToken(refreshToken);
            return true;
        } catch (BusinessException exception) {
            assertThat(exception.getErrorCode()).isEqualTo(ErrorCode.INVALID_REFRESH_TOKEN);
            return false;
        }
    }

    private JwtProperties jwtProperties() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("01234567890123456789012345678901");
        properties.setExpirationMs(60_000);
        properties.setRefreshExpirationMs(3_600_000);
        properties.setRefreshCookieName("refresh_token");
        return properties;
    }

    private static class InMemoryRefreshTokenStore implements RefreshTokenStore {

        private final Map<String, String> activeTokens = new ConcurrentHashMap<>();

        @Override
        public void create(String key, String value, long ttlMs) {
            activeTokens.put(key, value);
        }

        @Override
        public String get(String key) {
            return activeTokens.get(key);
        }

        @Override
        public boolean consumeAtomically(String key, String expectedValue) {
            return activeTokens.remove(key, expectedValue);
        }

        @Override
        public void revoke(String key) {
            activeTokens.remove(key);
        }
    }
}
