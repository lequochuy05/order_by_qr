package com.qros.modules.auth.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.qros.modules.auth.config.AuthLockoutProperties;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountLockoutService {

    private static final String LOCKOUT_ATTEMPTS_PREFIX = "auth:lockout:failed:";
    private static final String LOCKOUT_LOCKED_PREFIX = "auth:lockout:locked:";
    private static final long LOCAL_FALLBACK_MAX_ENTRIES = 50_000L;

    private static final DefaultRedisScript<Long> RECORD_FAILED_SCRIPT = new DefaultRedisScript<>("""
            local current = redis.call('INCR', KEYS[1])
            if current == 1 then
                redis.call('EXPIRE', KEYS[1], ARGV[1])
            end
            if current >= tonumber(ARGV[2]) then
                redis.call('SET', KEYS[2], 'locked', 'EX', ARGV[1])
                redis.call('DEL', KEYS[1])
            end
            return current
            """, Long.class);

    private final StringRedisTemplate redisTemplate;
    private final AuthLockoutProperties properties;
    private final Cache<String, LocalAttemptWindow> localFailedAttempts = Caffeine.newBuilder()
            .maximumSize(LOCAL_FALLBACK_MAX_ENTRIES)
            .expireAfterWrite(Duration.ofHours(2))
            .build();
    private final Cache<String, Long> localLockedUntil = Caffeine.newBuilder()
            .maximumSize(LOCAL_FALLBACK_MAX_ENTRIES)
            .expireAfterWrite(Duration.ofHours(2))
            .build();

    /**
     * Checks if the account associated with the given email is currently locked.
     * Throws BusinessException with ACCOUNT_LOCKED if locked.
     *
     * @param email The account email
     */
    public void checkLocked(@NonNull String email) {
        String hash = digest(normalize(email));
        checkLocalLock(hash);
        String lockedKey = LOCKOUT_LOCKED_PREFIX + hash;

        try {
            Long remainingSeconds = redisTemplate.getExpire(lockedKey, TimeUnit.SECONDS);
            if (remainingSeconds != null && remainingSeconds > 0) {
                throwLocked(remainingSeconds);
            }
        } catch (BusinessException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable during lockout check for email hash={}: {}", hash, ex.getMessage());
        }
    }

    /**
     * Records a failed password attempt for the account.
     * If failed attempts reach the threshold, locks the account and throws ACCOUNT_LOCKED.
     * Falls back to a bounded local Caffeine cache when Redis is unavailable.
     *
     * @param email The account email
     */
    public void recordFailedAttempt(@NonNull String email) {
        String hash = digest(normalize(email));
        String attemptsKey = LOCKOUT_ATTEMPTS_PREFIX + hash;
        String lockedKey = LOCKOUT_LOCKED_PREFIX + hash;

        long durationSeconds = properties.getDuration().toSeconds();
        int maxAttempts = properties.getMaxFailedAttempts();

        try {
            Long currentAttempts = redisTemplate.execute(
                    RECORD_FAILED_SCRIPT,
                    List.of(attemptsKey, lockedKey),
                    Long.toString(durationSeconds),
                    Integer.toString(maxAttempts));

            if (currentAttempts != null && currentAttempts >= maxAttempts) {
                throwThresholdLocked(maxAttempts, durationSeconds);
            }
        } catch (BusinessException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            log.warn(
                    "Redis unavailable during recording failed attempt for email hash={}; using local fallback: {}",
                    hash,
                    ex.getMessage());
            recordLocalFailedAttempt(hash, maxAttempts, durationSeconds);
        }
    }

    /**
     * Resets failed login attempts and removes any lockout upon a successful login.
     *
     * @param email The account email
     */
    public void recordSuccessfulLogin(@NonNull String email) {
        unlock(email);
    }

    /**
     * Unlocks the account and clears all failed attempt counters.
     *
     * @param email The account email
     */
    public void unlock(@NonNull String email) {
        String hash = digest(normalize(email));
        localFailedAttempts.invalidate(hash);
        localLockedUntil.invalidate(hash);
        String attemptsKey = LOCKOUT_ATTEMPTS_PREFIX + hash;
        String lockedKey = LOCKOUT_LOCKED_PREFIX + hash;

        try {
            redisTemplate.delete(List.of(attemptsKey, lockedKey));
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable during account unlock for email hash={}: {}", hash, ex.getMessage());
        }
    }

    private void checkLocalLock(String hash) {
        Long lockedUntilMs = localLockedUntil.getIfPresent(hash);
        if (lockedUntilMs == null) {
            return;
        }
        long remainingMs = lockedUntilMs - System.currentTimeMillis();
        if (remainingMs > 0) {
            long remainingSeconds = Math.max(1L, (remainingMs + 999L) / 1000L);
            throwLocked(remainingSeconds);
        }
        localLockedUntil.invalidate(hash);
    }

    private void recordLocalFailedAttempt(String hash, int maxAttempts, long durationSeconds) {
        long nowMs = System.currentTimeMillis();
        long durationMs = Math.max(1L, durationSeconds) * 1000L;
        LocalAttemptWindow window = localFailedAttempts.asMap().compute(hash, (key, existing) -> {
            if (existing == null || existing.expiresAtMs() <= nowMs) {
                return new LocalAttemptWindow(new AtomicInteger(1), nowMs + durationMs);
            }
            existing.attempts().incrementAndGet();
            return existing;
        });

        if (window != null && window.attempts().get() >= maxAttempts) {
            localLockedUntil.put(hash, nowMs + durationMs);
            localFailedAttempts.invalidate(hash);
            throwThresholdLocked(maxAttempts, durationSeconds);
        }
    }

    private void throwLocked(long remainingSeconds) {
        long remainingMinutes = Math.max(1, (remainingSeconds + 59) / 60);
        throw new BusinessException(
                ErrorCode.ACCOUNT_LOCKED,
                "Account is temporarily locked due to exceeding " + properties.getMaxFailedAttempts()
                        + " failed attempts. Please try again after " + remainingMinutes + " minute(s).",
                Map.of("retryAfterSeconds", remainingSeconds));
    }

    private void throwThresholdLocked(int maxAttempts, long durationSeconds) {
        long remainingMinutes = Math.max(1, (durationSeconds + 59) / 60);
        throw new BusinessException(
                ErrorCode.ACCOUNT_LOCKED,
                "Account has been temporarily locked for " + remainingMinutes + " minute(s) due to " + maxAttempts
                        + " consecutive failed attempts.",
                Map.of("retryAfterSeconds", durationSeconds));
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String digest(String value) {
        return com.qros.shared.security.HashUtils.sha256Hex(value);
    }

    private record LocalAttemptWindow(AtomicInteger attempts, long expiresAtMs) {}
}
