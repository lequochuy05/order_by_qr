package com.qros.modules.auth.store;

import java.util.List;

public interface RefreshTokenStore {

    enum ConsumeResult {
        CONSUMED,
        NOT_FOUND,
        REUSED
    }

    void create(String key, String value, long ttlMs);

    String get(String key);

    boolean consumeAtomically(String key, String expectedValue);

    void revoke(String key);

    default ConsumeResult consumeOrRevokeOnReuse(String key, String expectedValue) {
        if (consumeAtomically(key, expectedValue)) {
            return ConsumeResult.CONSUMED;
        }
        String current = get(key);
        if (current != null && !current.equals(expectedValue)) {
            revoke(key);
            return ConsumeResult.REUSED;
        }
        return ConsumeResult.NOT_FOUND;
    }

    default void createSession(String userIndexKey, String sessionKey, String value, long ttlMs) {
        create(sessionKey, value, ttlMs);
    }

    default boolean consumeSessionAtomically(String userIndexKey, String sessionKey, String expectedValue) {
        return consumeAtomically(sessionKey, expectedValue);
    }

    default ConsumeResult consumeSessionOrRevokeOnReuse(String userIndexKey, String sessionKey, String expectedValue) {
        if (consumeSessionAtomically(userIndexKey, sessionKey, expectedValue)) {
            return ConsumeResult.CONSUMED;
        }
        String current = get(sessionKey);
        if (current != null && !current.equals(expectedValue)) {
            revokeSession(userIndexKey, sessionKey);
            return ConsumeResult.REUSED;
        }
        return ConsumeResult.NOT_FOUND;
    }

    default void revokeSession(String userIndexKey, String sessionKey) {
        revoke(sessionKey);
    }

    default void revokeAllUserSessions(String userIndexKey, String legacyKey) {
        revoke(legacyKey);
    }

    default void saveSessionMetadata(String metaKey, String json, long ttlMs) {}

    default String getSessionMetadata(String metaKey) {
        return null;
    }

    default List<String> listUserSessionKeys(String userIndexKey) {
        return List.of();
    }
}
