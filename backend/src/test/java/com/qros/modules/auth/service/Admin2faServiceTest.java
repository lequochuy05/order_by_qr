package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.infrastructure.mail.EmailService;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.redis.core.HashOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.data.redis.core.script.RedisScript;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

class Admin2faServiceTest {

    private StringRedisTemplate redisTemplate;
    private ValueOperations<String, String> valueOperations;
    private HashOperations<String, Object, Object> hashOperations;
    private EmailService emailService;
    private ObjectMapper objectMapper;
    private Admin2faService admin2faService;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        redisTemplate = mock(StringRedisTemplate.class);
        valueOperations = mock(ValueOperations.class);
        hashOperations = mock(HashOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
        when(redisTemplate.opsForHash()).thenReturn(hashOperations);
        emailService = mock(EmailService.class);
        objectMapper = new JsonMapper();

        admin2faService = new Admin2faService(redisTemplate, emailService, objectMapper);
    }

    @Test
    @SuppressWarnings("unchecked")
    void initiate2faStoresHashedOtpInHashAndSetsEmailCooldown() {
        User admin = new User();
        admin.setId(1L);
        admin.setEmail("admin@qros.vn");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);

        String expectedCooldownKey = Admin2faService.cooldownKeyForEmail("admin@qros.vn");
        String expectedActiveKey = Admin2faService.activeTicketKeyForEmail("admin@qros.vn");
        when(valueOperations.setIfAbsent(expectedCooldownKey, "1", Duration.ofSeconds(60)))
                .thenReturn(true);

        String token = admin2faService.initiate2fa(admin);

        assertThat(token).isNotBlank();
        ArgumentCaptor<Map<Object, Object>> hashCaptor = ArgumentCaptor.forClass(Map.class);
        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        verify(hashOperations).putAll(eq("qros:2fa:ticket:" + token), hashCaptor.capture());
        verify(redisTemplate).expire(eq("qros:2fa:ticket:" + token), eq(Duration.ofMinutes(5)));
        verify(valueOperations).setIfAbsent(eq(expectedCooldownKey), eq("1"), eq(Duration.ofSeconds(60)));
        verify(valueOperations).set(eq(expectedActiveKey), eq(token), eq(Duration.ofMinutes(5)));
        verify(emailService).sendAdmin2faOtpEmail(eq("admin@qros.vn"), otpCaptor.capture());

        String sentOtp = otpCaptor.getValue();
        assertThat(sentOtp).matches("\\d{6}");
        Map<Object, Object> stored = hashCaptor.getValue();
        assertThat(stored.get("email")).isEqualTo("admin@qros.vn");
        assertThat(stored.get("otpHash")).isEqualTo(Admin2faService.hashOtp(sentOtp));
        assertThat(stored.get("otpHash")).isNotEqualTo(sentOtp);
        assertThat(stored.get("attempts")).isEqualTo("0");
        assertThat(stored.get("resends")).isEqualTo("0");
    }

    @Test
    void initiate2faRejectsRapidLoginSpamWithinEmailCooldownAndRevokesPreviousTicketAfterCooldown() {
        User admin = new User();
        admin.setId(1L);
        admin.setEmail("Admin@Qros.VN");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);

        String cooldownKey = Admin2faService.cooldownKeyForEmail("admin@qros.vn");
        String activeKey = Admin2faService.activeTicketKeyForEmail("admin@qros.vn");
        when(valueOperations.setIfAbsent(cooldownKey, "1", Duration.ofSeconds(60)))
                .thenReturn(false);

        assertThatThrownBy(() -> admin2faService.initiate2fa(admin))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.COOLDOWN_2FA));

        when(valueOperations.setIfAbsent(cooldownKey, "1", Duration.ofSeconds(60)))
                .thenReturn(true);
        when(valueOperations.get(activeKey)).thenReturn("old-ticket-id");

        String nextToken = admin2faService.initiate2fa(admin);
        assertThat(nextToken).isNotBlank();
        verify(redisTemplate).delete("qros:2fa:ticket:old-ticket-id");
    }

    @Test
    void initiate2faCleansUpTicketAndThrowsDependencyUnavailableWhenMailFails() {
        User admin = new User();
        admin.setId(1L);
        admin.setEmail("admin@qros.vn");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);

        String cooldownKey = Admin2faService.cooldownKeyForEmail("admin@qros.vn");
        when(valueOperations.setIfAbsent(cooldownKey, "1", Duration.ofSeconds(60)))
                .thenReturn(true);
        doThrow(new RuntimeException("SMTP down")).when(emailService).sendAdmin2faOtpEmail(anyString(), anyString());

        assertThatThrownBy(() -> admin2faService.initiate2fa(admin))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE));

        verify(redisTemplate).delete(org.mockito.ArgumentMatchers.startsWith("qros:2fa:ticket:"));
        verify(redisTemplate).delete(cooldownKey);
        verify(redisTemplate).delete(Admin2faService.activeTicketKeyForEmail("admin@qros.vn"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWhenTicketExpiredThrowsExpiredTicket() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), any(), any()))
                .thenReturn("EXPIRED");

        assertThatThrownBy(() -> admin2faService.verify2fa("expired-token", "123456"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.EXPIRED_2FA_TICKET));
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWithValidOtpExecutesAtomicLuaScriptWithSha256Hash() {
        String token = "valid-ticket-123";
        when(redisTemplate.execute(
                        any(RedisScript.class),
                        eq(List.of("qros:2fa:ticket:" + token)),
                        eq(Admin2faService.hashOtp("654321")),
                        eq(String.valueOf(Admin2faService.MAX_ATTEMPTS))))
                .thenReturn("OK:admin@qros.vn");
        when(valueOperations.get(Admin2faService.activeTicketKeyForEmail("admin@qros.vn")))
                .thenReturn(token);

        String email = admin2faService.verify2fa(token, "654321");

        assertThat(email).isEqualTo("admin@qros.vn");
        verify(redisTemplate).delete(Admin2faService.cooldownKeyForEmail("admin@qros.vn"));
        verify(redisTemplate).delete(Admin2faService.activeTicketKeyForEmail("admin@qros.vn"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWithWrongOtpThrowsInvalidCode() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), any(), any()))
                .thenReturn("INVALID");

        assertThatThrownBy(() -> admin2faService.verify2fa("wrong-otp-token", "000000"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_2FA_CODE));
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWhenMaxAttemptsReachedThrowsTooManyAttempts() {
        when(redisTemplate.execute(any(RedisScript.class), anyList(), any(), any()))
                .thenReturn("TOO_MANY");

        assertThatThrownBy(() -> admin2faService.verify2fa("max-attempts-token", "000000"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TOO_MANY_2FA_ATTEMPTS));
    }

    @Test
    void resend2faDuringCooldownThrowsCooldownError() {
        String token = "cooldown-active-token";
        long expiresAt = Instant.now().plusSeconds(180).getEpochSecond();
        when(hashOperations.entries("qros:2fa:ticket:" + token))
                .thenReturn(Map.of(
                        "email", "admin@qros.vn",
                        "otpHash", Admin2faService.hashOtp("111111"),
                        "attempts", "0",
                        "resends", "0",
                        "expiresAt", Long.toString(expiresAt)));
        when(valueOperations.setIfAbsent(
                        Admin2faService.cooldownKeyForEmail("admin@qros.vn"), "1", Duration.ofSeconds(60)))
                .thenReturn(false);

        assertThatThrownBy(() -> admin2faService.resend2fa(token))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.COOLDOWN_2FA));
    }

    @Test
    @SuppressWarnings("unchecked")
    void resend2faSuccessUsesAtomicLuaScriptAndPreservesFixedExpiry() {
        String token = "resend-valid-token";
        long expiresAt = Instant.now().plusSeconds(180).getEpochSecond();
        when(valueOperations.setIfAbsent(
                        Admin2faService.cooldownKeyForEmail("admin@qros.vn"), "1", Duration.ofSeconds(60)))
                .thenReturn(true);
        when(hashOperations.entries("qros:2fa:ticket:" + token))
                .thenReturn(Map.of(
                        "email", "admin@qros.vn",
                        "otpHash", Admin2faService.hashOtp("111111"),
                        "attempts", "2",
                        "resends", "1",
                        "expiresAt", Long.toString(expiresAt)));
        when(redisTemplate.execute(
                        any(RedisScript.class), eq(List.of("qros:2fa:ticket:" + token)), any(), any(), any()))
                .thenReturn(1L);

        admin2faService.resend2fa(token);

        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> ttlCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendAdmin2faOtpEmail(eq("admin@qros.vn"), otpCaptor.capture());
        verify(redisTemplate)
                .execute(
                        any(RedisScript.class),
                        eq(List.of("qros:2fa:ticket:" + token)),
                        eq(Admin2faService.hashOtp(otpCaptor.getValue())),
                        ttlCaptor.capture(),
                        eq(String.valueOf(Admin2faService.MAX_RESENDS)));
        assertThat(Long.parseLong(ttlCaptor.getValue())).isBetween(1L, 180L);
    }

    @Test
    @SuppressWarnings("unchecked")
    void resend2faThrowsExpiredAndClearsCooldownWhenTicketDisappearsConcurrently() {
        String token = "race-expired-token";
        long expiresAt = Instant.now().plusSeconds(180).getEpochSecond();
        String cooldownKey = Admin2faService.cooldownKeyForEmail("admin@qros.vn");
        when(valueOperations.setIfAbsent(cooldownKey, "1", Duration.ofSeconds(60)))
                .thenReturn(true);
        when(hashOperations.entries("qros:2fa:ticket:" + token))
                .thenReturn(Map.of(
                        "email", "admin@qros.vn",
                        "otpHash", Admin2faService.hashOtp("111111"),
                        "attempts", "0",
                        "resends", "0",
                        "expiresAt", Long.toString(expiresAt)));
        when(redisTemplate.execute(
                        any(RedisScript.class), eq(List.of("qros:2fa:ticket:" + token)), any(), any(), any()))
                .thenReturn(0L);

        assertThatThrownBy(() -> admin2faService.resend2fa(token))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.EXPIRED_2FA_TICKET));
        verify(redisTemplate).delete(cooldownKey);
    }

    @Test
    void resend2faRejectsWhenResendLimitReached() {
        String token = "max-resend-token";
        long expiresAt = Instant.now().plusSeconds(180).getEpochSecond();
        when(hashOperations.entries("qros:2fa:ticket:" + token))
                .thenReturn(Map.of(
                        "email", "admin@qros.vn",
                        "otpHash", Admin2faService.hashOtp("111111"),
                        "attempts", "0",
                        "resends", String.valueOf(Admin2faService.MAX_RESENDS),
                        "expiresAt", Long.toString(expiresAt)));

        assertThatThrownBy(() -> admin2faService.resend2fa(token))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TOO_MANY_2FA_ATTEMPTS));
    }

    @Test
    void getTicketEmailReturnsEmailWhenTicketExists() {
        String token = "existing-ticket";
        when(hashOperations.get("qros:2fa:ticket:" + token, "email")).thenReturn("admin@qros.vn");

        String email = admin2faService.getTicketEmail(token);

        assertThat(email).isEqualTo("admin@qros.vn");
    }

    @Test
    void getTicketEmailReturnsNullWhenTicketMissing() {
        when(hashOperations.get("qros:2fa:ticket:missing-token", "email")).thenReturn(null);

        String email = admin2faService.getTicketEmail("missing-token");

        assertThat(email).isNull();
    }

    @Test
    @SuppressWarnings("unchecked")
    void initiate2faWithTotpEnrolledSkipsEmailAndCooldown() {
        AdminTotpService totpService = mock(AdminTotpService.class);
        Admin2faService service = new Admin2faService(redisTemplate, emailService, totpService);

        User admin = new User();
        admin.setId(42L);
        admin.setEmail("admin@qros.vn");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);
        admin.setTotpEnabled(true);
        admin.setTotpSecretEncrypted("encrypted-secret");

        String token = service.initiate2fa(admin);

        assertThat(token).isNotBlank();
        ArgumentCaptor<Map<Object, Object>> hashCaptor = ArgumentCaptor.forClass(Map.class);
        verify(hashOperations).putAll(eq("qros:2fa:ticket:" + token), hashCaptor.capture());
        assertThat(hashCaptor.getValue().get("method")).isEqualTo(Admin2faService.METHOD_TOTP);
        assertThat(hashCaptor.getValue().get("userId")).isEqualTo("42");
        verify(emailService, org.mockito.Mockito.never()).sendAdmin2faOtpEmail(anyString(), anyString());
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWithTotpTicketDelegatesToAdminTotpServiceAndCleansUp() {
        AdminTotpService totpService = mock(AdminTotpService.class);
        Admin2faService service = new Admin2faService(redisTemplate, emailService, totpService);
        String token = "totp-ticket-1";
        when(hashOperations.get("qros:2fa:ticket:" + token, "method")).thenReturn(Admin2faService.METHOD_TOTP);
        when(redisTemplate.execute(
                        any(RedisScript.class),
                        eq(List.of("qros:2fa:ticket:" + token)),
                        eq(String.valueOf(Admin2faService.MAX_ATTEMPTS))))
                .thenReturn("OK:1:42:admin@qros.vn");
        when(totpService.verifyTotpOrRecoveryCode(42L, "123456")).thenReturn(true);
        when(valueOperations.get(Admin2faService.activeTicketKeyForEmail("admin@qros.vn")))
                .thenReturn(token);

        String email = service.verify2fa(token, "123456");

        assertThat(email).isEqualTo("admin@qros.vn");
        verify(redisTemplate).delete("qros:2fa:ticket:" + token);
        verify(redisTemplate).delete(Admin2faService.activeTicketKeyForEmail("admin@qros.vn"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void verify2faWithTotpTicketDeletesTicketWhenFifthAttemptFails() {
        AdminTotpService totpService = mock(AdminTotpService.class);
        Admin2faService service = new Admin2faService(redisTemplate, emailService, totpService);
        String token = "totp-ticket-max";
        when(hashOperations.get("qros:2fa:ticket:" + token, "method")).thenReturn(Admin2faService.METHOD_TOTP);
        when(redisTemplate.execute(any(RedisScript.class), anyList(), anyString()))
                .thenReturn("OK:5:42:admin@qros.vn");
        when(totpService.verifyTotpOrRecoveryCode(42L, "000000")).thenReturn(false);

        assertThatThrownBy(() -> service.verify2fa(token, "000000"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TOO_MANY_2FA_ATTEMPTS));
        verify(redisTemplate).delete("qros:2fa:ticket:" + token);
    }

    @Test
    void resend2faRejectsTotpTickets() {
        String token = "totp-no-resend";
        when(hashOperations.entries("qros:2fa:ticket:" + token))
                .thenReturn(Map.of("method", Admin2faService.METHOD_TOTP, "email", "admin@qros.vn"));

        assertThatThrownBy(() -> admin2faService.resend2fa(token))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REQUEST));
    }
}
