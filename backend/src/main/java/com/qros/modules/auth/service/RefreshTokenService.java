package com.qros.modules.auth.service;

import com.qros.modules.auth.dto.internal.AuthenticatedUser;
import com.qros.modules.auth.dto.internal.RefreshResult;
import com.qros.modules.auth.dto.response.ActiveSessionResponse;
import com.qros.modules.auth.dto.response.TokenResponse;
import com.qros.modules.auth.store.RefreshTokenStore;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.UserAccountValidator;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.regex.Pattern;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
public class RefreshTokenService {

    private static final Pattern SAFE_FAMILY_ID_PATTERN = Pattern.compile("^[A-Za-z0-9-]{8,64}$");
    private static final int MAX_IP_LENGTH = 64;
    private static final int MAX_USER_AGENT_LENGTH = 160;

    private final RefreshTokenStore refreshTokenStore;
    private final JwtService jwtService;
    private final UserLookupService userRepository;
    private final JwtProperties jwtProperties;
    private final ObjectMapper objectMapper;

    public RefreshTokenService(
            RefreshTokenStore refreshTokenStore,
            JwtService jwtService,
            UserLookupService userRepository,
            JwtProperties jwtProperties) {
        this(
                refreshTokenStore,
                jwtService,
                userRepository,
                jwtProperties,
                JsonMapper.builder().build());
    }

    @Autowired
    public RefreshTokenService(
            RefreshTokenStore refreshTokenStore,
            JwtService jwtService,
            UserLookupService userRepository,
            JwtProperties jwtProperties,
            ObjectMapper objectMapper) {
        this.refreshTokenStore = refreshTokenStore;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.jwtProperties = jwtProperties;
        this.objectMapper =
                objectMapper != null ? objectMapper : JsonMapper.builder().build();
    }

    /**
     * Creates a new multi-device refresh token family for the authenticated user.
     * Each login gets its own family ID (fid) so multiple devices/KDS screens can
     * remain signed in concurrently while revoking all sessions on security events.
     */
    public String createRefreshToken(AuthenticatedUser authUser) {
        return createRefreshToken(authUser, null, null);
    }

    public String createRefreshToken(AuthenticatedUser authUser, String clientIp, String userAgent) {
        String nowIso = Instant.now().toString();
        return createRefreshTokenForFamily(authUser, UUID.randomUUID().toString(), clientIp, userAgent, nowIso, nowIso);
    }

    private String createRefreshTokenForFamily(
            AuthenticatedUser authUser,
            String familyId,
            String clientIp,
            String userAgent,
            String createdAtIso,
            String lastRefreshedAtIso) {
        String userIndexKey = userSessionsIndexKey(authUser.userId());
        String sessionKey = sessionKey(authUser.userId(), familyId);
        String jti = UUID.randomUUID().toString();

        String refreshToken = jwtService.generateRefreshToken(
                authUser.email(),
                Map.of(
                        "uid", authUser.userId(),
                        "role", authUser.role().name(),
                        "jti", jti,
                        "fid", familyId,
                        "tv", authUser.tokenVersion()));

        long ttlMs = jwtProperties.getRefreshExpirationMs();
        refreshTokenStore.createSession(userIndexKey, sessionKey, jti, ttlMs);
        saveMetadata(sessionKey, familyId, clientIp, userAgent, createdAtIso, lastRefreshedAtIso, ttlMs);

        return refreshToken;
    }

    /**
     * Refreshes the access token using a valid refresh token.
     *
     * @param refreshToken The refresh token
     * @return The result containing the new access token and refresh token
     */
    public RefreshResult refreshAccessToken(String refreshToken) {
        return refreshAccessToken(refreshToken, null, null);
    }

    public RefreshResult refreshAccessToken(String refreshToken, String clientIp, String userAgent) {
        if (!jwtService.isRefreshToken(refreshToken)) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
        }

        String email = jwtService.extractSubject(refreshToken);
        Object rawUid = jwtService.extractClaim(refreshToken, "uid");
        if (rawUid == null) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
        }
        final Long userId;
        try {
            userId = Long.valueOf(rawUid.toString().trim());
        } catch (NumberFormatException ex) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
        }
        String jti = Objects.toString(jwtService.extractJti(refreshToken), "");
        String familyId = extractFamilyId(refreshToken);

        RefreshTokenStore.ConsumeResult consumeResult;
        if (jti.isBlank()) {
            consumeResult = RefreshTokenStore.ConsumeResult.NOT_FOUND;
        } else if (familyId != null) {
            consumeResult = refreshTokenStore.consumeSessionOrRevokeOnReuse(
                    userSessionsIndexKey(userId), sessionKey(userId, familyId), jti);
        } else {
            // Backward compatibility for legacy single-slot tokens issued before multi-device support.
            consumeResult = refreshTokenStore.consumeOrRevokeOnReuse(legacyKey(userId), jti);
        }

        if (consumeResult == RefreshTokenStore.ConsumeResult.REUSED) {
            log.warn(
                    "Detected refresh token reuse for userId={} familyId={}; revoked session family",
                    userId,
                    familyId != null ? familyId : "legacy");
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN, "Refresh token has expired or was revoked");
        }
        if (consumeResult != RefreshTokenStore.ConsumeResult.CONSUMED) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN, "Refresh token has expired or was revoked");
        }

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN));

        if (user.getStatus() != UserStatus.ACTIVE || !user.isEnabled()) {
            throw new BusinessException(ErrorCode.ACCOUNT_INACTIVE);
        }
        long currentTokenVersion = userRepository
                .findTokenVersionById(user.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN));
        if (!UserAccountValidator.isFreshForPasswordVersion(refreshToken, user, jwtService, currentTokenVersion)) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN, "Refresh token has expired or was revoked");
        }

        String newAccessToken = jwtService.generateAccessToken(
                user.getEmail(),
                Map.of(
                        "uid", user.getId(),
                        "role", user.getRole().name(),
                        "jti", UUID.randomUUID().toString(),
                        "tv", currentTokenVersion));

        AuthenticatedUser authUser =
                new AuthenticatedUser(user.getId(), user.getEmail(), user.getRole(), currentTokenVersion);
        String nextFamilyId = familyId != null ? familyId : UUID.randomUUID().toString();
        String nowIso = Instant.now().toString();
        Map<String, String> previousMeta = readMetadataMap(sessionKey(userId, nextFamilyId));
        String createdAt = previousMeta.getOrDefault("createdAt", nowIso);
        String effectiveIp = clientIp != null && !clientIp.isBlank() ? clientIp : previousMeta.get("ip");
        String effectiveUa = userAgent != null && !userAgent.isBlank() ? userAgent : previousMeta.get("userAgent");
        String newRefreshToken =
                createRefreshTokenForFamily(authUser, nextFamilyId, effectiveIp, effectiveUa, createdAt, nowIso);

        return new RefreshResult(TokenResponse.of(user, newAccessToken), newRefreshToken);
    }

    public List<ActiveSessionResponse> listActiveSessions(Long userId, String currentRefreshToken) {
        if (userId == null) {
            return List.of();
        }
        String currentFamilyId = extractFamilyIdSafely(currentRefreshToken);
        String prefix = "auth:refresh:user:" + userId + ":session:";
        List<String> sessionKeys = refreshTokenStore.listUserSessionKeys(userSessionsIndexKey(userId));
        List<ActiveSessionResponse> sessions = new ArrayList<>(sessionKeys.size());
        for (String key : sessionKeys) {
            if (!key.startsWith(prefix)) {
                continue;
            }
            String fid = key.substring(prefix.length());
            Map<String, String> meta = readMetadataMap(key);
            sessions.add(new ActiveSessionResponse(
                    fid,
                    meta.get("ip"),
                    meta.get("userAgent"),
                    meta.get("createdAt"),
                    meta.get("lastRefreshedAt"),
                    currentFamilyId != null && currentFamilyId.equals(fid)));
        }
        sessions.sort(Comparator.comparing(ActiveSessionResponse::current)
                .reversed()
                .thenComparing(s -> s.lastRefreshedAt() != null ? s.lastRefreshedAt() : "", Comparator.reverseOrder()));
        return sessions;
    }

    public void revokeSessionByFamilyId(Long userId, String familyId) {
        if (userId == null
                || familyId == null
                || !SAFE_FAMILY_ID_PATTERN.matcher(familyId.trim()).matches()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid session identifier");
        }
        String cleanId = familyId.trim();
        refreshTokenStore.revokeSession(userSessionsIndexKey(userId), sessionKey(userId, cleanId));
    }

    public int revokeOtherSessions(Long userId, String currentRefreshToken) {
        if (userId == null) {
            return 0;
        }
        String currentFamilyId = extractFamilyIdSafely(currentRefreshToken);
        String prefix = "auth:refresh:user:" + userId + ":session:";
        List<String> sessionKeys = refreshTokenStore.listUserSessionKeys(userSessionsIndexKey(userId));
        int revoked = 0;
        for (String key : sessionKeys) {
            if (!key.startsWith(prefix)) {
                continue;
            }
            String fid = key.substring(prefix.length());
            if (currentFamilyId != null && currentFamilyId.equals(fid)) {
                continue;
            }
            refreshTokenStore.revokeSession(userSessionsIndexKey(userId), key);
            revoked++;
        }
        return revoked;
    }

    private String extractFamilyIdSafely(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank() || !jwtService.isRefreshToken(refreshToken)) {
            return null;
        }
        try {
            return extractFamilyId(refreshToken);
        } catch (RuntimeException ex) {
            return null;
        }
    }

    private void saveMetadata(
            String sessionKey,
            String familyId,
            String clientIp,
            String userAgent,
            String createdAtIso,
            String lastRefreshedAtIso,
            long ttlMs) {
        try {
            Map<String, String> meta = new LinkedHashMap<>();
            meta.put("familyId", familyId);
            if (clientIp != null && !clientIp.isBlank()) {
                meta.put("ip", truncate(clientIp.trim(), MAX_IP_LENGTH));
            }
            if (userAgent != null && !userAgent.isBlank()) {
                meta.put("userAgent", truncate(userAgent.trim(), MAX_USER_AGENT_LENGTH));
            }
            meta.put("createdAt", createdAtIso);
            meta.put("lastRefreshedAt", lastRefreshedAtIso);
            refreshTokenStore.saveSessionMetadata(sessionKey + ":meta", objectMapper.writeValueAsString(meta), ttlMs);
        } catch (RuntimeException ex) {
            log.debug("Failed to serialize session metadata for familyId={}: {}", familyId, ex.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, String> readMetadataMap(String sessionKey) {
        String raw = refreshTokenStore.getSessionMetadata(sessionKey + ":meta");
        if (raw == null || raw.isBlank()) {
            return Map.of();
        }
        try {
            Map<String, Object> parsed = objectMapper.readValue(raw, Map.class);
            Map<String, String> result = new LinkedHashMap<>();
            parsed.forEach((k, v) -> {
                if (k != null && v != null) {
                    result.put(k, v.toString());
                }
            });
            return result;
        } catch (RuntimeException ex) {
            return Map.of();
        }
    }

    private static String truncate(String value, int maxLen) {
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }

    /**
     * Revokes only the device session associated with this refresh token.
     */
    public void revokeRefreshToken(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank() || !jwtService.isRefreshToken(refreshToken)) {
            return;
        }

        Object uid = jwtService.extractClaim(refreshToken, "uid");
        if (uid == null) {
            return;
        }
        Long userId = Long.valueOf(uid.toString());
        String familyId = extractFamilyId(refreshToken);
        if (familyId != null) {
            refreshTokenStore.revokeSession(userSessionsIndexKey(userId), sessionKey(userId, familyId));
        } else {
            refreshTokenStore.revoke(legacyKey(userId));
        }
    }

    /**
     * Revokes all active refresh tokens across every device for the specified user ID.
     * Used when an administrator deactivates, changes role, resets password, or deletes the user.
     */
    public void revokeUserTokens(Long userId) {
        if (userId != null) {
            refreshTokenStore.revokeAllUserSessions(userSessionsIndexKey(userId), legacyKey(userId));
        }
    }

    private String extractFamilyId(String refreshToken) {
        Object fid = jwtService.extractClaim(refreshToken, "fid");
        if (fid == null) {
            return null;
        }
        String value = fid.toString().trim();
        return value.isBlank() ? null : value;
    }

    private static String legacyKey(Long userId) {
        return "auth:refresh:user:" + userId;
    }

    private static String userSessionsIndexKey(Long userId) {
        return "auth:refresh:user:" + userId + ":sessions";
    }

    private static String sessionKey(Long userId, String familyId) {
        return "auth:refresh:user:" + userId + ":session:" + familyId;
    }
}
