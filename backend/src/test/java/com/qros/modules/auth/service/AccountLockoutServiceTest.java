package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.config.AuthLockoutProperties;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;

class AccountLockoutServiceTest {

    private StringRedisTemplate redisTemplate;
    private AuthLockoutProperties properties;
    private AccountLockoutService lockoutService;

    @BeforeEach
    void setUp() {
        redisTemplate = mock(StringRedisTemplate.class);
        properties = new AuthLockoutProperties();
        properties.setMaxFailedAttempts(5);
        properties.setDuration(Duration.ofMinutes(15));
        lockoutService = new AccountLockoutService(redisTemplate, properties);
    }

    @Test
    void checkLockedThrowsAccountLockedWhenLockedKeyHasRemainingTtl() {
        when(redisTemplate.getExpire(anyString(), eq(TimeUnit.SECONDS))).thenReturn(600L);

        assertThatThrownBy(() -> lockoutService.checkLocked("user@example.com"))
                .isInstanceOfSatisfying(BusinessException.class, ex -> {
                    assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
                    assertThat(ex.getDetails()).containsEntry("retryAfterSeconds", 600L);
                });
    }

    @Test
    void checkLockedDoesNothingWhenNotLocked() {
        when(redisTemplate.getExpire(anyString(), eq(TimeUnit.SECONDS))).thenReturn(-2L);

        assertThatCode(() -> lockoutService.checkLocked("user@example.com")).doesNotThrowAnyException();
    }

    @Test
    void checkLockedFailsOpenWhenRedisThrowsException() {
        when(redisTemplate.getExpire(anyString(), eq(TimeUnit.SECONDS)))
                .thenThrow(new RuntimeException("Redis connection refused"));

        assertThatCode(() -> lockoutService.checkLocked("user@example.com")).doesNotThrowAnyException();
    }

    @Test
    void recordFailedAttemptPassesWhenAttemptsUnderThreshold() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), anyString(), anyString()))
                .thenReturn(3L);

        assertThatCode(() -> lockoutService.recordFailedAttempt("user@example.com"))
                .doesNotThrowAnyException();
    }

    @Test
    void recordFailedAttemptThrowsAccountLockedWhenThresholdReached() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), anyString(), anyString()))
                .thenReturn(5L);

        assertThatThrownBy(() -> lockoutService.recordFailedAttempt("user@example.com"))
                .isInstanceOfSatisfying(BusinessException.class, ex -> {
                    assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
                    assertThat(ex.getDetails()).containsEntry("retryAfterSeconds", 900L);
                });
    }

    @Test
    void recordFailedAttemptFallsBackToLocalLockoutWhenRedisThrowsException() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), anyString(), anyString()))
                .thenThrow(new RuntimeException("Redis connection timeout"));
        when(redisTemplate.getExpire(anyString(), eq(TimeUnit.SECONDS)))
                .thenThrow(new RuntimeException("Redis connection timeout"));

        for (int i = 0; i < 4; i++) {
            assertThatCode(() -> lockoutService.recordFailedAttempt("user@example.com"))
                    .doesNotThrowAnyException();
        }

        assertThatThrownBy(() -> lockoutService.recordFailedAttempt("user@example.com"))
                .isInstanceOfSatisfying(BusinessException.class, ex -> {
                    assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
                    assertThat(ex.getDetails()).containsEntry("retryAfterSeconds", 900L);
                });

        assertThatThrownBy(() -> lockoutService.checkLocked("user@example.com"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED));

        lockoutService.unlock("user@example.com");
        assertThatCode(() -> lockoutService.checkLocked("user@example.com")).doesNotThrowAnyException();
    }

    @Test
    void recordSuccessfulLoginDeletesAttemptsAndLockedKeys() {
        lockoutService.recordSuccessfulLogin("user@example.com");

        verify(redisTemplate).delete(anyList());
    }

    @Test
    void unlockDeletesAttemptsAndLockedKeys() {
        lockoutService.unlock("user@example.com");

        verify(redisTemplate).delete(anyList());
    }

    @Test
    @SuppressWarnings("unchecked")
    void attackerIpLockoutDoesNotBlockLegitimateAdminOnDifferentIp() {
        String email = "admin@qros.vn";
        String attackerPairKey = "auth:lockout:locked:" + lockoutService.pairHash(email, "203.0.113.10");
        String adminPairKey = "auth:lockout:locked:" + lockoutService.pairHash(email, "198.51.100.7");
        String globalKey = "auth:lockout:locked:" + lockoutService.globalEmailHash(email);

        when(redisTemplate.getExpire(attackerPairKey, TimeUnit.SECONDS)).thenReturn(600L);
        when(redisTemplate.getExpire(adminPairKey, TimeUnit.SECONDS)).thenReturn(-2L);
        when(redisTemplate.getExpire(globalKey, TimeUnit.SECONDS)).thenReturn(-2L);

        assertThatThrownBy(() -> lockoutService.checkLocked(email, "203.0.113.10"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED));

        assertThatCode(() -> lockoutService.checkLocked(email, "198.51.100.7")).doesNotThrowAnyException();
    }

    @Test
    @SuppressWarnings("unchecked")
    void distributedFailuresTriggerGlobalEmailCeiling() {
        String email = "admin@qros.vn";
        String pairAttemptsKey = "auth:lockout:failed:" + lockoutService.pairHash(email, "198.51.100.99");
        String pairLockedKey = "auth:lockout:locked:" + lockoutService.pairHash(email, "198.51.100.99");
        String globalAttemptsKey = "auth:lockout:failed:" + lockoutService.globalEmailHash(email);
        String globalLockedKey = "auth:lockout:locked:" + lockoutService.globalEmailHash(email);

        when(redisTemplate.execute(
                        any(RedisScript.class),
                        eq(java.util.List.of(pairAttemptsKey, pairLockedKey)),
                        eq("900"),
                        eq("5")))
                .thenReturn(1L);
        when(redisTemplate.execute(
                        any(RedisScript.class),
                        eq(java.util.List.of(globalAttemptsKey, globalLockedKey)),
                        eq("900"),
                        eq("25")))
                .thenReturn(25L);

        assertThatThrownBy(() -> lockoutService.recordFailedAttempt(email, "198.51.100.99"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED));
    }
}
