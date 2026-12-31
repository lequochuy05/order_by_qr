package com.qros.shared.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.Map;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

class JwtServiceTest {

    private static final String STRONG_SECRET = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

    @Test
    void accessTokenUsesHs256AndPreservesExpectedClaims() {
        JwtService jwtService = new JwtService(properties(STRONG_SECRET, 60_000, 600_000));

        String token =
                jwtService.generateAccessToken("admin@qros.vn", Map.of("uid", 7L, "role", "ADMIN", "jti", "jwt-id-1"));

        String headerJson = new String(Base64.getUrlDecoder().decode(token.split("\\.")[0]), StandardCharsets.UTF_8);
        assertThat(headerJson).contains("\"alg\":\"HS256\"");
        assertThat(jwtService.isValid(token)).isTrue();
        assertThat(jwtService.isRefreshToken(token)).isFalse();
        assertThat(jwtService.extractSubject(token)).isEqualTo("admin@qros.vn");
        assertThat(jwtService.extractTokenType(token)).isEqualTo("access");
        assertThat(jwtService.extractJti(token)).isEqualTo("jwt-id-1");
        assertThat(((Number) jwtService.extractClaim(token, "uid")).longValue()).isEqualTo(7L);
        assertThat(jwtService.extractClaim(token, "role")).isEqualTo("ADMIN");
        assertThat(jwtService.extractIssuedAt(token)).isNotNull();
        assertThat(jwtService.extractExpiration(token)).isNotNull();
    }

    @Test
    void refreshTokenIsRecognizedAndRejectsWrongSecretOrTamperingOrExpiry() {
        JwtService primary = new JwtService(properties(STRONG_SECRET, 60_000, 600_000));
        JwtService otherKey = new JwtService(
                properties("fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210", 60_000, 600_000));

        String refresh = primary.generateRefreshToken("manager@qros.vn", Map.of("uid", 3L));
        String tampered = refresh.substring(0, refresh.length() - 2) + (refresh.endsWith("AA") ? "BB" : "AA");

        NimbusJwtEncoder rawEncoder = new NimbusJwtEncoder(
                new ImmutableSecret<>(new SecretKeySpec(STRONG_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256")));
        Instant past = Instant.now().minusSeconds(300);
        String expiredToken = rawEncoder
                .encode(JwtEncoderParameters.from(
                        JwsHeader.with(MacAlgorithm.HS256).build(),
                        JwtClaimsSet.builder()
                                .subject("manager@qros.vn")
                                .issuedAt(past)
                                .expiresAt(past.plusSeconds(60))
                                .claim("typ", "access")
                                .claim("uid", 3L)
                                .build()))
                .getTokenValue();

        assertThat(primary.isRefreshToken(refresh)).isTrue();
        assertThat(otherKey.isValid(refresh)).isFalse();
        assertThat(primary.isValid(tampered)).isFalse();
        assertThat(primary.isValid(expiredToken)).isFalse();
        assertThat(primary.isValid(" ")).isFalse();
        assertThat(primary.isValid(null)).isFalse();
        assertThat(primary.extractIssuedAt("invalid")).isNull();
        assertThat(primary.extractExpiration("invalid")).isNull();
        assertThatThrownBy(() -> primary.extractSubject(tampered)).isInstanceOf(JwtException.class);
    }

    @Test
    void generatesUniqueJtiAutomaticallyAtSameInstantAndExtractsTokenVersionAndUserId() {
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-30T10:00:00Z"), ZoneOffset.UTC);
        JwtService jwtService = new JwtService(properties(STRONG_SECRET, 60_000, 600_000), fixedClock);

        String tokenA = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 42L, "role", "STAFF", "tv", 3L));
        String tokenB = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 42L, "role", "STAFF", "tv", 3L));
        String legacyToken = jwtService.generateAccessToken("staff@qros.vn", Map.of("uid", 42L, "role", "STAFF"));

        assertThat(jwtService.extractJti(tokenA)).isNotBlank();
        assertThat(jwtService.extractJti(tokenB)).isNotBlank();
        assertThat(jwtService.extractJti(tokenA)).isNotEqualTo(jwtService.extractJti(tokenB));
        assertThat(tokenA).isNotEqualTo(tokenB);
        assertThat(jwtService.extractTokenVersion(tokenA)).isEqualTo(3L);
        assertThat(jwtService.extractUserId(tokenA)).isEqualTo(42L);
        assertThat(jwtService.extractTokenVersion(legacyToken)).isNull();
    }

    private JwtProperties properties(String secret, long accessMs, long refreshMs) {
        JwtProperties properties = new JwtProperties();
        properties.setSecret(secret);
        properties.setExpirationMs(accessMs);
        properties.setRefreshExpirationMs(refreshMs);
        return properties;
    }
}
