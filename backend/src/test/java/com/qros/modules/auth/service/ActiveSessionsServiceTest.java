package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.qros.modules.auth.dto.internal.AuthenticatedUser;
import com.qros.modules.auth.dto.response.ActiveSessionResponse;
import com.qros.modules.auth.store.RefreshTokenStore;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ActiveSessionsServiceTest {

    private InMemorySessionStore store;
    private UserLookupService userLookupService;
    private RefreshTokenService service;

    @BeforeEach
    void setUp() {
        store = new InMemorySessionStore();
        userLookupService = mock(UserLookupService.class);
        JwtProperties jwtProps = new JwtProperties();
        jwtProps.setSecret("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef");
        jwtProps.setExpirationMs(900_000);
        jwtProps.setRefreshExpirationMs(604_800_000);
        jwtProps.setRefreshCookieName("refreshToken");
        service = new RefreshTokenService(store, new JwtService(jwtProps), userLookupService, jwtProps);
    }

    @Test
    void listsActiveSessionsMarksCurrentAndRevokesOthersSafely() {
        AuthenticatedUser admin = new AuthenticatedUser(1L, "admin@qros.vn", UserRole.ADMIN, 0L);
        String tokenPhone = service.createRefreshToken(admin, "198.51.100.1", "Android QROS");
        String tokenLaptop = service.createRefreshToken(admin, "203.0.113.5", "Chrome macOS");

        List<ActiveSessionResponse> sessions = service.listActiveSessions(1L, tokenLaptop);
        assertThat(sessions).hasSize(2);
        assertThat(sessions.getFirst().current()).isTrue();
        assertThat(sessions.getFirst().ip()).isEqualTo("203.0.113.5");
        assertThat(sessions.get(1).current()).isFalse();
        assertThat(sessions.get(1).ip()).isEqualTo("198.51.100.1");

        int revoked = service.revokeOtherSessions(1L, tokenLaptop);
        assertThat(revoked).isEqualTo(1);
        assertThat(service.listActiveSessions(1L, tokenLaptop)).hasSize(1);
        assertThat(service.listActiveSessions(1L, tokenLaptop).getFirst().current())
                .isTrue();

        String currentFid =
                service.listActiveSessions(1L, tokenLaptop).getFirst().familyId();
        service.revokeSessionByFamilyId(1L, currentFid);
        assertThat(service.listActiveSessions(1L, tokenPhone)).isEmpty();
        // Self-service single/other revocation MUST NOT bump token_version.
        verify(userLookupService, never()).incrementTokenVersionAndGet(anyLong());
    }

    @Test
    void revokeSessionRejectsMalformedFamilyId() {
        assertThatThrownBy(() -> service.revokeSessionByFamilyId(1L, "../evil"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REQUEST));
    }

    private static class InMemorySessionStore implements RefreshTokenStore {
        private final Map<String, String> values = new HashMap<>();
        private final Map<String, Set<String>> sets = new HashMap<>();
        private final Map<String, String> meta = new HashMap<>();

        @Override
        public void create(String key, String value, long ttlMs) {
            values.put(key, value);
        }

        @Override
        public String get(String key) {
            return values.get(key);
        }

        @Override
        public boolean consumeAtomically(String key, String expectedValue) {
            if (expectedValue.equals(values.get(key))) {
                values.remove(key);
                return true;
            }
            return false;
        }

        @Override
        public void revoke(String key) {
            values.remove(key);
        }

        @Override
        public void createSession(String userIndexKey, String sessionKey, String value, long ttlMs) {
            values.put(sessionKey, value);
            sets.computeIfAbsent(userIndexKey, k -> new HashSet<>()).add(sessionKey);
        }

        @Override
        public void revokeSession(String userIndexKey, String sessionKey) {
            values.remove(sessionKey);
            meta.remove(sessionKey + ":meta");
            Set<String> set = sets.get(userIndexKey);
            if (set != null) {
                set.remove(sessionKey);
            }
        }

        @Override
        public void saveSessionMetadata(String metaKey, String json, long ttlMs) {
            meta.put(metaKey, json);
        }

        @Override
        public String getSessionMetadata(String metaKey) {
            return meta.get(metaKey);
        }

        @Override
        public List<String> listUserSessionKeys(String userIndexKey) {
            Set<String> set = sets.get(userIndexKey);
            return set == null ? List.of() : new ArrayList<>(set);
        }
    }
}
