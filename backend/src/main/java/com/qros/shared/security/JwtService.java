package com.qros.shared.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

/**
 * JwtService - Handles HS256 JSON Web Tokens using Spring Security's Nimbus JOSE implementation.
 * Preserves the legacy claim layout (typ, sub, iat, exp, jti, uid, role).
 */
@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;
    private final long expirationMs;
    private final long refreshExpirationMs;

    public JwtService(JwtProperties properties) {
        String secret = SecretValidator.requireStrongHmacSecret("security.jwt.secret", properties.getSecret());
        SecretKey secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        this.jwtEncoder = new NimbusJwtEncoder(new ImmutableSecret<>(secretKey));
        this.jwtDecoder = NimbusJwtDecoder.withSecretKey(secretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        this.expirationMs = properties.getExpirationMs();
        this.refreshExpirationMs = properties.getRefreshExpirationMs();
    }

    public String generateAccessToken(String subject, Map<String, Object> claims) {
        return generateToken(subject, claims, expirationMs, "access");
    }

    public String generateRefreshToken(String subject, Map<String, Object> claims) {
        return generateToken(subject, claims, refreshExpirationMs, "refresh");
    }

    private String generateToken(String subject, Map<String, Object> claims, long ttlMs, String tokenType) {
        Instant now = Instant.now();
        Instant exp = now.plusMillis(ttlMs);

        JwtClaimsSet.Builder builder = JwtClaimsSet.builder()
                .subject(subject)
                .issuedAt(now)
                .expiresAt(exp)
                .claim("typ", tokenType);

        if (claims != null) {
            claims.forEach((key, value) -> {
                if (value == null) {
                    return;
                }
                if ("jti".equals(key)) {
                    builder.id(value.toString());
                } else {
                    builder.claim(key, value);
                }
            });
        }

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder
                .encode(JwtEncoderParameters.from(header, builder.build()))
                .getTokenValue();
    }

    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public boolean isRefreshToken(String token) {
        return hasTokenType(token, "refresh");
    }

    private boolean hasTokenType(String token, String expectedType) {
        try {
            return expectedType.equals(parse(token).getClaimAsString("typ"));
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public String extractSubject(String token) {
        return parse(token).getSubject();
    }

    public String extractTokenType(String token) {
        return parse(token).getClaimAsString("typ");
    }

    public Date extractIssuedAt(String token) {
        try {
            Instant issuedAt = parse(token).getIssuedAt();
            return issuedAt != null ? Date.from(issuedAt) : null;
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public Date extractExpiration(String token) {
        try {
            Instant expiresAt = parse(token).getExpiresAt();
            return expiresAt != null ? Date.from(expiresAt) : null;
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public String extractJti(String token) {
        return parse(token).getId();
    }

    public Object extractClaim(String token, String claimName) {
        return parse(token).getClaim(claimName);
    }

    private Jwt parse(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("JWT token must not be blank");
        }
        return jwtDecoder.decode(token);
    }
}
