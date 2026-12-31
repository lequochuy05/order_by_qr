package com.qros.shared.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.qros.shared.time.AppTime;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import org.junit.jupiter.api.Test;

class UserAccountValidatorTest {

    private static final String STRONG_SECRET = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    private static final Instant FIXED_INSTANT = Instant.parse("2026-12-30T10:00:00Z");
    private static final Clock FIXED_CLOCK = Clock.fixed(FIXED_INSTANT, ZoneOffset.UTC);

    private final JwtService jwtService = new JwtService(properties(), FIXED_CLOCK);

    @Test
    void acceptsSameSecondTokenWhenTokenVersionMatchesCurrentDbVersion() {
        CachedUserPrincipal principal = new CachedUserPrincipal(
                7L, "staff@qros.vn", "STAFF", true, true, LocalDateTime.ofInstant(FIXED_INSTANT, AppTime.ZONE), false);
        String token = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 7L, "role", "STAFF", "tv", 2L));

        assertThat(UserAccountValidator.isFreshForPasswordVersion(token, principal, jwtService, 2L))
                .isTrue();
    }

    @Test
    void rejectsSameSecondTokenWhenTokenVersionDiffersFromCurrentDbVersion() {
        CachedUserPrincipal principal = new CachedUserPrincipal(
                7L, "staff@qros.vn", "STAFF", true, true, LocalDateTime.ofInstant(FIXED_INSTANT, AppTime.ZONE), false);
        String oldToken = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 7L, "role", "STAFF", "tv", 2L));

        assertThat(UserAccountValidator.isFreshForPasswordVersion(oldToken, principal, jwtService, 3L))
                .isFalse();
    }

    @Test
    void legacyTokenWithoutTvIsAllowedOnlyWhenCurrentVersionIsZeroAndPasswordChangedAtPasses() {
        LocalDateTime sameSecond = LocalDateTime.ofInstant(FIXED_INSTANT, AppTime.ZONE);
        CachedUserPrincipal principalAtSameSecond =
                new CachedUserPrincipal(7L, "staff@qros.vn", "STAFF", true, true, sameSecond, false);
        CachedUserPrincipal principalAfterToken =
                new CachedUserPrincipal(7L, "staff@qros.vn", "STAFF", true, true, sameSecond.plusSeconds(1), false);
        String legacyToken = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 7L, "role", "STAFF"));

        assertThat(UserAccountValidator.isFreshForPasswordVersion(legacyToken, principalAtSameSecond, jwtService, 0L))
                .isTrue();
        assertThat(UserAccountValidator.isFreshForPasswordVersion(legacyToken, principalAfterToken, jwtService, 0L))
                .isFalse();
        assertThat(UserAccountValidator.isFreshForPasswordVersion(legacyToken, principalAtSameSecond, jwtService, 1L))
                .isFalse();
    }

    @Test
    void rejectsTokenIssuedBeforePasswordChangedAtEvenWhenVersionMatchesAsDefenseInDepth() {
        LocalDateTime afterToken =
                LocalDateTime.ofInstant(FIXED_INSTANT, AppTime.ZONE).plusSeconds(5);
        CachedUserPrincipal principal =
                new CachedUserPrincipal(7L, "staff@qros.vn", "STAFF", true, true, afterToken, false);
        String token = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 7L, "role", "STAFF", "tv", 1L));

        assertThat(UserAccountValidator.isFreshForPasswordVersion(token, principal, jwtService, 1L))
                .isFalse();
    }

    private JwtProperties properties() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret(STRONG_SECRET);
        properties.setExpirationMs(900_000);
        properties.setRefreshExpirationMs(604_800_000);
        return properties;
    }
}
