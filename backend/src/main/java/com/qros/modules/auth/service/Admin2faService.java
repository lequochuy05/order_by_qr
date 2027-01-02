package com.qros.modules.auth.service;

import com.qros.infrastructure.mail.EmailService;
import com.qros.modules.user.model.User;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.HashUtils;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import tools.jackson.databind.ObjectMapper;

@Service
public class Admin2faService {

    private static final Logger log = LoggerFactory.getLogger(Admin2faService.class);

    private static final String TICKET_KEY_PREFIX = "qros:2fa:ticket:";
    private static final String ACTIVE_TICKET_KEY_PREFIX = "qros:2fa:active:";
    private static final String COOLDOWN_KEY_PREFIX = "qros:2fa:cooldown:";
    private static final Duration TICKET_TTL = Duration.ofMinutes(5);
    private static final Duration COOLDOWN_TTL = Duration.ofSeconds(60);
    static final int MAX_ATTEMPTS = 5;
    static final int MAX_RESENDS = 3;

    public static final String METHOD_EMAIL_OTP = "EMAIL_OTP";
    public static final String METHOD_TOTP = "TOTP";

    private static final String FIELD_METHOD = "method";
    private static final String FIELD_USER_ID = "userId";
    private static final String FIELD_EMAIL = "email";
    private static final String FIELD_OTP_HASH = "otpHash";
    private static final String FIELD_ATTEMPTS = "attempts";
    private static final String FIELD_RESENDS = "resends";
    private static final String FIELD_EXPIRES_AT = "expiresAt";

    private static final DefaultRedisScript<String> RESERVE_TOTP_ATTEMPT_SCRIPT =
            new DefaultRedisScript<>("""
            if redis.call('EXISTS', KEYS[1]) == 0 then
                return 'EXPIRED'
            end
            local method = redis.call('HGET', KEYS[1], 'method') or 'EMAIL_OTP'
            if method ~= 'TOTP' then
                return 'NOT_TOTP'
            end
            local attempts = tonumber(redis.call('HGET', KEYS[1], 'attempts') or '0')
            local maxAttempts = tonumber(ARGV[1])
            if attempts >= maxAttempts then
                redis.call('DEL', KEYS[1])
                return 'TOO_MANY'
            end
            local nextAttempts = redis.call('HINCRBY', KEYS[1], 'attempts', 1)
            local userId = redis.call('HGET', KEYS[1], 'userId') or ''
            local email = redis.call('HGET', KEYS[1], 'email') or ''
            return 'OK:' .. nextAttempts .. ':' .. userId .. ':' .. email
            """, String.class);

    private static final DefaultRedisScript<String> VERIFY_OTP_SCRIPT = new DefaultRedisScript<>("""
            if redis.call('EXISTS', KEYS[1]) == 0 then
                return 'EXPIRED'
            end
            local attempts = tonumber(redis.call('HGET', KEYS[1], 'attempts') or '0')
            local maxAttempts = tonumber(ARGV[2])
            if attempts >= maxAttempts then
                redis.call('DEL', KEYS[1])
                return 'TOO_MANY'
            end
            local storedHash = redis.call('HGET', KEYS[1], 'otpHash')
            if storedHash ~= ARGV[1] then
                local nextAttempts = redis.call('HINCRBY', KEYS[1], 'attempts', 1)
                if nextAttempts >= maxAttempts then
                    redis.call('DEL', KEYS[1])
                    return 'TOO_MANY'
                end
                return 'INVALID'
            end
            local email = redis.call('HGET', KEYS[1], 'email') or ''
            redis.call('DEL', KEYS[1])
            return 'OK:' .. email
            """, String.class);

    private static final DefaultRedisScript<Long> RESEND_OTP_SCRIPT = new DefaultRedisScript<>("""
            if redis.call('EXISTS', KEYS[1]) == 0 then
                return 0
            end
            local method = redis.call('HGET', KEYS[1], 'method') or 'EMAIL_OTP'
            if method == 'TOTP' then
                return -1
            end
            local resends = tonumber(redis.call('HGET', KEYS[1], 'resends') or '0')
            local maxResends = tonumber(ARGV[3])
            if resends >= maxResends then
                return -2
            end
            redis.call('HSET', KEYS[1], 'otpHash', ARGV[1])
            redis.call('HINCRBY', KEYS[1], 'resends', 1)
            redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
            return 1
            """, Long.class);

    private final StringRedisTemplate redisTemplate;
    private final EmailService emailService;
    private final AdminTotpService adminTotpService;
    private final SecureRandom secureRandom = new SecureRandom();

    public Admin2faService(StringRedisTemplate redisTemplate, EmailService emailService, ObjectMapper objectMapper) {
        this(redisTemplate, emailService, (AdminTotpService) null);
    }

    @Autowired
    public Admin2faService(
            StringRedisTemplate redisTemplate, EmailService emailService, AdminTotpService adminTotpService) {
        this.redisTemplate = redisTemplate;
        this.emailService = emailService;
        this.adminTotpService = adminTotpService;
    }

    public String initiate2fa(@NonNull User user) {
        if (shouldUseTotp(user)) {
            return initiateTotpTicket(user);
        }
        String email = user.getEmail();
        String cooldown = cooldownKeyForEmail(email);
        Boolean acquiredCooldown = redisTemplate.opsForValue().setIfAbsent(cooldown, "1", COOLDOWN_TTL);
        if (!Boolean.TRUE.equals(acquiredCooldown)) {
            throw new BusinessException(ErrorCode.COOLDOWN_2FA);
        }

        String preAuthToken = UUID.randomUUID().toString();
        String otp = generateOtp();
        long expiresAtEpochSec = Instant.now().plus(TICKET_TTL).getEpochSecond();
        String activeTicketKey = activeTicketKeyForEmail(email);

        String previousToken = redisTemplate.opsForValue().get(activeTicketKey);
        if (previousToken != null && !previousToken.isBlank()) {
            redisTemplate.delete(ticketKey(previousToken));
        }

        saveTicketHash(
                preAuthToken, METHOD_EMAIL_OTP, user.getId(), email, hashOtp(otp), 0, 0, expiresAtEpochSec, TICKET_TTL);
        redisTemplate.opsForValue().set(activeTicketKey, preAuthToken, TICKET_TTL);

        try {
            emailService.sendAdmin2faOtpEmail(email, otp);
            log.info("2FA code sent to admin account");
        } catch (Exception e) {
            redisTemplate.delete(ticketKey(preAuthToken));
            redisTemplate.delete(cooldown);
            redisTemplate.delete(activeTicketKey);
            log.error("Failed to dispatch 2FA email: {}", e.getMessage(), e);
            throw new BusinessException(
                    ErrorCode.DEPENDENCY_UNAVAILABLE,
                    "Unable to send 2FA verification email. Please try again later.",
                    e);
        }

        return preAuthToken;
    }

    private String initiateTotpTicket(User user) {
        String email = user.getEmail();
        String preAuthToken = UUID.randomUUID().toString();
        long expiresAtEpochSec = Instant.now().plus(TICKET_TTL).getEpochSecond();
        String activeTicketKey = activeTicketKeyForEmail(email);

        String previousToken = redisTemplate.opsForValue().get(activeTicketKey);
        if (previousToken != null && !previousToken.isBlank()) {
            redisTemplate.delete(ticketKey(previousToken));
        }

        saveTicketHash(preAuthToken, METHOD_TOTP, user.getId(), email, "", 0, 0, expiresAtEpochSec, TICKET_TTL);
        redisTemplate.opsForValue().set(activeTicketKey, preAuthToken, TICKET_TTL);
        log.info("Admin login requires TOTP 2FA verification userId={}", user.getId());
        return preAuthToken;
    }

    public String verify2fa(@NonNull String preAuthToken, @NonNull String inputOtp) {
        String method = getTicketMethod(preAuthToken);
        if (METHOD_TOTP.equals(method)) {
            return verifyTotpTicket(preAuthToken, inputOtp);
        }
        String ticketKey = ticketKey(preAuthToken);
        String inputHash = hashOtp(inputOtp.trim());

        String result =
                redisTemplate.execute(VERIFY_OTP_SCRIPT, List.of(ticketKey), inputHash, String.valueOf(MAX_ATTEMPTS));

        if (result == null || "EXPIRED".equals(result)) {
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }
        if ("TOO_MANY".equals(result)) {
            throw new BusinessException(ErrorCode.TOO_MANY_2FA_ATTEMPTS);
        }
        if ("INVALID".equals(result)) {
            throw new BusinessException(ErrorCode.INVALID_2FA_CODE);
        }
        if (result.startsWith("OK:")) {
            String email = result.substring(3);
            if (!email.isBlank()) {
                redisTemplate.delete(cooldownKeyForEmail(email));
                cleanupActiveTicket(email, preAuthToken);
            }
            return email;
        }

        throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
    }

    private String verifyTotpTicket(String preAuthToken, String inputCode) {
        if (adminTotpService == null) {
            throw new BusinessException(ErrorCode.FEATURE_DISABLED);
        }
        String ticketKey = ticketKey(preAuthToken);
        String reserved =
                redisTemplate.execute(RESERVE_TOTP_ATTEMPT_SCRIPT, List.of(ticketKey), String.valueOf(MAX_ATTEMPTS));
        if (reserved == null || "EXPIRED".equals(reserved) || "NOT_TOTP".equals(reserved)) {
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }
        if ("TOO_MANY".equals(reserved)) {
            throw new BusinessException(ErrorCode.TOO_MANY_2FA_ATTEMPTS);
        }
        if (!reserved.startsWith("OK:")) {
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }

        String[] parts = reserved.split(":", 4);
        if (parts.length < 4) {
            redisTemplate.delete(ticketKey);
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }
        int attempt = parseInt(parts[1]);
        long userId = parseLong(parts[2]);
        String email = parts[3];

        boolean valid = userId > 0 && adminTotpService.verifyTotpOrRecoveryCode(userId, inputCode);
        if (!valid) {
            if (attempt >= MAX_ATTEMPTS) {
                redisTemplate.delete(ticketKey);
                cleanupActiveTicket(email, preAuthToken);
                throw new BusinessException(ErrorCode.TOO_MANY_2FA_ATTEMPTS);
            }
            throw new BusinessException(ErrorCode.INVALID_2FA_CODE);
        }

        redisTemplate.delete(ticketKey);
        if (!email.isBlank()) {
            cleanupActiveTicket(email, preAuthToken);
        }
        return email;
    }

    public void resend2fa(@NonNull String preAuthToken) {
        String ticketKey = ticketKey(preAuthToken);
        Map<Object, Object> entries = redisTemplate.opsForHash().entries(ticketKey);
        if (entries == null || entries.isEmpty()) {
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }

        if (METHOD_TOTP.equals(stringField(entries, FIELD_METHOD))) {
            throw new BusinessException(
                    ErrorCode.INVALID_REQUEST, "Resend is only available for email OTP verification");
        }

        String email = stringField(entries, FIELD_EMAIL);
        int currentResends = intField(entries, FIELD_RESENDS);
        long expiresAtEpochSec = longField(entries, FIELD_EXPIRES_AT);

        if (email == null || email.isBlank()) {
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }
        if (currentResends >= MAX_RESENDS) {
            throw new BusinessException(
                    ErrorCode.TOO_MANY_2FA_ATTEMPTS, "Maximum 2FA code resend limit reached. Please log in again");
        }

        long remainingSeconds = expiresAtEpochSec - Instant.now().getEpochSecond();
        if (remainingSeconds <= 0) {
            redisTemplate.delete(ticketKey);
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }

        String cooldown = cooldownKeyForEmail(email);
        Boolean acquiredCooldown = redisTemplate.opsForValue().setIfAbsent(cooldown, "1", COOLDOWN_TTL);
        if (!Boolean.TRUE.equals(acquiredCooldown)) {
            throw new BusinessException(ErrorCode.COOLDOWN_2FA);
        }

        String newOtp = generateOtp();
        try {
            emailService.sendAdmin2faOtpEmail(email, newOtp);
            log.info("2FA code re-sent to admin account");
        } catch (Exception e) {
            redisTemplate.delete(cooldown);
            log.error("Failed to re-dispatch 2FA email: {}", e.getMessage(), e);
            throw new BusinessException(
                    ErrorCode.DEPENDENCY_UNAVAILABLE,
                    "Unable to send 2FA verification email. Please try again later.",
                    e);
        }

        // Atomically update otpHash, increment resends, and preserve remaining TTL only if the ticket still exists.
        Long updated = redisTemplate.execute(
                RESEND_OTP_SCRIPT,
                List.of(ticketKey),
                hashOtp(newOtp),
                Long.toString(Math.max(1L, remainingSeconds)),
                Integer.toString(MAX_RESENDS));
        if (Long.valueOf(0L).equals(updated) || updated == null) {
            redisTemplate.delete(cooldown);
            throw new BusinessException(ErrorCode.EXPIRED_2FA_TICKET);
        }
        if (Long.valueOf(-1L).equals(updated)) {
            redisTemplate.delete(cooldown);
            throw new BusinessException(
                    ErrorCode.INVALID_REQUEST, "Resend is only available for email OTP verification");
        }
        if (Long.valueOf(-2L).equals(updated)) {
            redisTemplate.delete(cooldown);
            throw new BusinessException(
                    ErrorCode.TOO_MANY_2FA_ATTEMPTS, "Maximum 2FA code resend limit reached. Please log in again");
        }
    }

    public String getTicketEmail(@NonNull String preAuthToken) {
        Object email = redisTemplate.opsForHash().get(ticketKey(preAuthToken), FIELD_EMAIL);
        return email != null ? email.toString() : null;
    }

    public String getTicketMethod(@NonNull String preAuthToken) {
        Object method = redisTemplate.opsForHash().get(ticketKey(preAuthToken), FIELD_METHOD);
        return METHOD_TOTP.equals(method != null ? method.toString() : null) ? METHOD_TOTP : METHOD_EMAIL_OTP;
    }

    public String resolvePreferredMethod(@NonNull User user) {
        return shouldUseTotp(user) ? METHOD_TOTP : METHOD_EMAIL_OTP;
    }

    private boolean shouldUseTotp(User user) {
        return adminTotpService != null && user.isTotpEnabled() && StringUtils.hasText(user.getTotpSecretEncrypted());
    }

    private void cleanupActiveTicket(String email, String preAuthToken) {
        if (email == null || email.isBlank()) {
            return;
        }
        String activeKey = activeTicketKeyForEmail(email);
        if (preAuthToken.equals(redisTemplate.opsForValue().get(activeKey))) {
            redisTemplate.delete(activeKey);
        }
    }

    private void saveTicketHash(
            String token,
            String method,
            Long userId,
            String email,
            String otpHash,
            int attempts,
            int resends,
            long expiresAtEpochSec,
            Duration ttl) {
        String key = ticketKey(token);
        redisTemplate
                .opsForHash()
                .putAll(
                        key,
                        Map.of(
                                FIELD_METHOD,
                                method,
                                FIELD_USER_ID,
                                userId != null ? Long.toString(userId) : "",
                                FIELD_EMAIL,
                                email,
                                FIELD_OTP_HASH,
                                otpHash,
                                FIELD_ATTEMPTS,
                                Integer.toString(attempts),
                                FIELD_RESENDS,
                                Integer.toString(resends),
                                FIELD_EXPIRES_AT,
                                Long.toString(expiresAtEpochSec)));
        redisTemplate.expire(key, ttl);
    }

    private String generateOtp() {
        int code = secureRandom.nextInt(1_000_000);
        return String.format("%06d", code);
    }

    static String hashOtp(String otp) {
        return HashUtils.sha256Hex(otp);
    }

    static String hashEmail(String email) {
        return HashUtils.sha256Hex(email.trim().toLowerCase(Locale.ROOT));
    }

    public static String cooldownKeyForEmail(String email) {
        return COOLDOWN_KEY_PREFIX + hashEmail(email);
    }

    static String activeTicketKeyForEmail(String email) {
        return ACTIVE_TICKET_KEY_PREFIX + hashEmail(email);
    }

    private String ticketKey(String token) {
        return TICKET_KEY_PREFIX + token;
    }

    private String stringField(Map<Object, Object> entries, String key) {
        Object value = entries.get(key);
        return value != null ? value.toString() : null;
    }

    private int intField(Map<Object, Object> entries, String key) {
        return parseInt(stringField(entries, key));
    }

    private long longField(Map<Object, Object> entries, String key) {
        return parseLong(stringField(entries, key));
    }

    private int parseInt(String raw) {
        if (raw == null || raw.isBlank()) {
            return 0;
        }
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException ex) {
            return 0;
        }
    }

    private long parseLong(String raw) {
        if (raw == null || raw.isBlank()) {
            return 0L;
        }
        try {
            return Long.parseLong(raw);
        } catch (NumberFormatException ex) {
            return 0L;
        }
    }
}
