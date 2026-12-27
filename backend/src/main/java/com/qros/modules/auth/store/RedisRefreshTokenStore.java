package com.qros.modules.auth.store;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;

@Component
public class RedisRefreshTokenStore implements RefreshTokenStore {

    private static final Logger log = LoggerFactory.getLogger(RedisRefreshTokenStore.class);
    private static final int MAX_SESSIONS_PER_USER = 10;

    private static final DefaultRedisScript<Long> CONSUME_SCRIPT = new DefaultRedisScript<>(
            "local value = redis.call('GET', KEYS[1]); "
                    + "if value == ARGV[1] then redis.call('DEL', KEYS[1]); return 1 else return 0 end",
            Long.class);

    private static final DefaultRedisScript<Long> CONSUME_OR_REVOKE_SCRIPT = new DefaultRedisScript<>(
            "local value = redis.call('GET', KEYS[1]); "
                    + "if not value then return 0 end; "
                    + "if value == ARGV[1] then redis.call('DEL', KEYS[1]); return 1 end; "
                    + "redis.call('DEL', KEYS[1]); return -1",
            Long.class);

    private static final DefaultRedisScript<Long> CONSUME_SESSION_SCRIPT = new DefaultRedisScript<>(
            "local value = redis.call('GET', KEYS[1]); "
                    + "if value == ARGV[1] then redis.call('DEL', KEYS[1]); redis.call('SREM', KEYS[2], KEYS[1]); return 1 else return 0 end",
            Long.class);

    private static final DefaultRedisScript<Long> CONSUME_SESSION_OR_REVOKE_SCRIPT = new DefaultRedisScript<>(
            "local value = redis.call('GET', KEYS[1]); "
                    + "if not value then return 0 end; "
                    + "if value == ARGV[1] then redis.call('DEL', KEYS[1]); redis.call('SREM', KEYS[2], KEYS[1]); return 1 end; "
                    + "redis.call('DEL', KEYS[1]); redis.call('DEL', KEYS[1] .. ':meta'); redis.call('SREM', KEYS[2], KEYS[1]); return -1",
            Long.class);

    private final StringRedisTemplate redisTemplate;

    public RedisRefreshTokenStore(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public void create(@NonNull String key, @NonNull String value, long ttlMs) {
        if (ttlMs <= 0) {
            throw new IllegalArgumentException("Refresh token TTL must be positive");
        }

        try {
            redisTemplate.opsForValue().set(key, value, Duration.ofMillis(ttlMs));
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public String get(@NonNull String key) {
        try {
            return redisTemplate.opsForValue().get(key);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public boolean consumeAtomically(@NonNull String key, @NonNull String expectedValue) {
        try {
            Long consumed = redisTemplate.execute(CONSUME_SCRIPT, List.of(key), expectedValue);
            return Long.valueOf(1L).equals(consumed);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public ConsumeResult consumeOrRevokeOnReuse(@NonNull String key, @NonNull String expectedValue) {
        try {
            Long code = redisTemplate.execute(CONSUME_OR_REVOKE_SCRIPT, List.of(key), expectedValue);
            return toConsumeResult(code);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public void revoke(@NonNull String key) {
        try {
            redisTemplate.delete(key);
        } catch (RuntimeException e) {
            log.warn("Unable to revoke refresh token because the token store is unavailable");
        }
    }

    @Override
    public void createSession(
            @NonNull String userIndexKey, @NonNull String sessionKey, @NonNull String value, long ttlMs) {
        if (ttlMs <= 0) {
            throw new IllegalArgumentException("Refresh token TTL must be positive");
        }

        try {
            Duration ttl = Duration.ofMillis(ttlMs);
            redisTemplate.opsForValue().set(sessionKey, value, ttl);
            redisTemplate.opsForSet().add(userIndexKey, sessionKey);
            redisTemplate.expire(userIndexKey, ttl);

            Long size = redisTemplate.opsForSet().size(userIndexKey);
            if (size != null && size > MAX_SESSIONS_PER_USER) {
                pruneExpiredOrExcessSessions(userIndexKey, sessionKey);
            }
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public boolean consumeSessionAtomically(
            @NonNull String userIndexKey, @NonNull String sessionKey, @NonNull String expectedValue) {
        try {
            Long consumed =
                    redisTemplate.execute(CONSUME_SESSION_SCRIPT, List.of(sessionKey, userIndexKey), expectedValue);
            return Long.valueOf(1L).equals(consumed);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    @Override
    public ConsumeResult consumeSessionOrRevokeOnReuse(
            @NonNull String userIndexKey, @NonNull String sessionKey, @NonNull String expectedValue) {
        try {
            Long code = redisTemplate.execute(
                    CONSUME_SESSION_OR_REVOKE_SCRIPT, List.of(sessionKey, userIndexKey), expectedValue);
            return toConsumeResult(code);
        } catch (RuntimeException e) {
            throw new IllegalStateException("Refresh token store is unavailable", e);
        }
    }

    private static ConsumeResult toConsumeResult(Long code) {
        if (Long.valueOf(1L).equals(code)) {
            return ConsumeResult.CONSUMED;
        }
        if (Long.valueOf(-1L).equals(code)) {
            return ConsumeResult.REUSED;
        }
        return ConsumeResult.NOT_FOUND;
    }

    @Override
    public void revokeSession(@NonNull String userIndexKey, @NonNull String sessionKey) {
        try {
            redisTemplate.delete(List.of(sessionKey, sessionKey + ":meta"));
            redisTemplate.opsForSet().remove(userIndexKey, sessionKey);
        } catch (RuntimeException e) {
            log.warn("Unable to revoke refresh session because the token store is unavailable");
        }
    }

    @Override
    public void revokeAllUserSessions(@NonNull String userIndexKey, @NonNull String legacyKey) {
        try {
            Set<String> members = redisTemplate.opsForSet().members(userIndexKey);
            List<String> keysToDelete = new ArrayList<>();
            if (members != null && !members.isEmpty()) {
                for (String member : members) {
                    keysToDelete.add(member);
                    keysToDelete.add(member + ":meta");
                }
            }
            keysToDelete.add(userIndexKey);
            keysToDelete.add(legacyKey);
            redisTemplate.delete(keysToDelete);
        } catch (RuntimeException e) {
            log.warn("Unable to revoke all user refresh sessions because the token store is unavailable");
        }
    }

    @Override
    public void saveSessionMetadata(@NonNull String metaKey, @NonNull String json, long ttlMs) {
        if (ttlMs <= 0) {
            return;
        }
        try {
            redisTemplate.opsForValue().set(metaKey, json, Duration.ofMillis(ttlMs));
        } catch (RuntimeException e) {
            log.warn("Unable to persist session metadata because the token store is unavailable");
        }
    }

    @Override
    public String getSessionMetadata(@NonNull String metaKey) {
        try {
            return redisTemplate.opsForValue().get(metaKey);
        } catch (RuntimeException e) {
            log.warn("Unable to read session metadata because the token store is unavailable");
            return null;
        }
    }

    @Override
    public List<String> listUserSessionKeys(@NonNull String userIndexKey) {
        try {
            Set<String> members = redisTemplate.opsForSet().members(userIndexKey);
            if (members == null || members.isEmpty()) {
                return List.of();
            }
            List<String> active = new ArrayList<>();
            for (String member : members) {
                if (Boolean.TRUE.equals(redisTemplate.hasKey(member))) {
                    active.add(member);
                } else {
                    redisTemplate.opsForSet().remove(userIndexKey, member);
                    redisTemplate.delete(member + ":meta");
                }
            }
            return active;
        } catch (RuntimeException e) {
            log.warn("Unable to list user refresh sessions because the token store is unavailable");
            return List.of();
        }
    }

    private void pruneExpiredOrExcessSessions(String userIndexKey, String keepKey) {
        Set<String> members = redisTemplate.opsForSet().members(userIndexKey);
        if (members == null || members.size() <= MAX_SESSIONS_PER_USER) {
            return;
        }
        List<String> activeOthers = new ArrayList<>();
        for (String member : members) {
            if (keepKey.equals(member)) {
                continue;
            }
            if (!Boolean.TRUE.equals(redisTemplate.hasKey(member))) {
                redisTemplate.opsForSet().remove(userIndexKey, member);
                redisTemplate.delete(member + ":meta");
            } else {
                activeOthers.add(member);
            }
        }
        int excess = activeOthers.size() + 1 - MAX_SESSIONS_PER_USER;
        for (int i = 0; i < excess && i < activeOthers.size(); i++) {
            String evicted = activeOthers.get(i);
            redisTemplate.delete(List.of(evicted, evicted + ":meta"));
            redisTemplate.opsForSet().remove(userIndexKey, evicted);
        }
    }
}
