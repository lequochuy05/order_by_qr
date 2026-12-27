package com.qros.modules.auth.service;

import com.qros.modules.auth.dto.response.TotpConfirmResponse;
import com.qros.modules.auth.dto.response.TotpSetupResponse;
import com.qros.modules.auth.dto.response.TotpStatusResponse;
import com.qros.modules.auth.model.UserRecoveryCode;
import com.qros.modules.auth.repository.UserRecoveryCodeRepository;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.config.AppProperties;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.time.AppTime;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.OptionalLong;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Manages Admin TOTP 2FA enrollment, confirmation, disabling, and verification
 * (including single-use recovery codes and Redis replay prevention).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminTotpService {

    static final String SETUP_KEY_PREFIX = "qros:2fa:totp:setup:";
    static final String REPLAY_KEY_PREFIX = "qros:2fa:totp:used:";
    static final Duration SETUP_TTL = Duration.ofMinutes(10);
    static final Duration REPLAY_TTL = Duration.ofSeconds(90);
    private static final Pattern SIX_DIGIT_PATTERN = Pattern.compile("^[0-9]{6}$");

    private final UserLookupService userLookupService;
    private final UserRecoveryCodeRepository recoveryCodeRepository;
    private final PasswordEncoder passwordEncoder;
    private final TotpService totpService;
    private final TotpCryptoService totpCryptoService;
    private final StringRedisTemplate redisTemplate;
    private final AppProperties appProperties;

    @Transactional(readOnly = true)
    public TotpStatusResponse getStatus(@NonNull String email) {
        User admin = requireAdmin(email);
        long remainingCodes =
                admin.isTotpEnabled() ? recoveryCodeRepository.countByUserIdAndUsedFalse(admin.getId()) : 0L;
        return new TotpStatusResponse(admin.isTotpEnabled(), admin.getTotpEnrolledAt(), remainingCodes);
    }

    public TotpSetupResponse setup(@NonNull String email, @NonNull String currentPassword) {
        User admin = requireAdmin(email);
        if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
            throw new BusinessException(ErrorCode.PASSWORD_INVALID);
        }

        String secretBase32 = totpService.generateSecret();
        String encryptedPendingSecret = totpCryptoService.encrypt(secretBase32);
        redisTemplate.opsForValue().set(setupKey(admin.getId()), encryptedPendingSecret, SETUP_TTL);

        String issuer = resolveIssuer();
        String otpauthUri = totpService.buildOtpauthUri(issuer, admin.getEmail(), secretBase32);
        log.info("Admin TOTP setup initiated userId={}", admin.getId());
        return new TotpSetupResponse(secretBase32, otpauthUri);
    }

    @Transactional
    public TotpConfirmResponse confirm(@NonNull String email, @NonNull String code) {
        User admin = requireAdmin(email);
        String key = setupKey(admin.getId());
        String encryptedPendingSecret = redisTemplate.opsForValue().get(key);
        if (!StringUtils.hasText(encryptedPendingSecret)) {
            throw new BusinessException(
                    ErrorCode.EXPIRED_2FA_TICKET, "TOTP setup session expired. Please start setup again");
        }

        String secretBase32 = totpCryptoService.decrypt(encryptedPendingSecret);
        OptionalLong matchedStep = totpService.verifyCode(secretBase32, code, Instant.now());
        if (matchedStep.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_2FA_CODE);
        }

        // Prevent immediate reuse of the confirmation code during the next login.
        markStepUsed(admin.getId(), matchedStep.getAsLong());

        admin.setTotpSecretEncrypted(encryptedPendingSecret);
        admin.setTotpEnabled(true);
        admin.setTotpEnrolledAt(AppTime.now());
        userLookupService.save(admin);

        recoveryCodeRepository.softDeleteAllByUserId(admin.getId());
        List<String> plaintextCodes = totpService.generateRecoveryCodes(TotpService.DEFAULT_RECOVERY_CODE_COUNT);
        List<UserRecoveryCode> entities = new ArrayList<>(plaintextCodes.size());
        for (String plainCode : plaintextCodes) {
            String normalized = totpService.normalizeRecoveryCode(plainCode);
            entities.add(UserRecoveryCode.builder()
                    .user(admin)
                    .codeHash(totpService.hashRecoveryCode(normalized))
                    .used(false)
                    .build());
        }
        recoveryCodeRepository.saveAll(entities);
        redisTemplate.delete(key);

        log.info("Admin TOTP 2FA enabled userId={} recoveryCodes={}", admin.getId(), plaintextCodes.size());
        return new TotpConfirmResponse(true, admin.getTotpEnrolledAt(), plaintextCodes);
    }

    @Transactional
    public void disable(@NonNull String email, @NonNull String currentPassword, @NonNull String code) {
        User admin = requireAdmin(email);
        if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
            throw new BusinessException(ErrorCode.PASSWORD_INVALID);
        }
        if (!admin.isTotpEnabled()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "TOTP 2FA is not currently enabled");
        }
        if (!verifyTotpOrRecoveryCode(admin.getId(), code)) {
            throw new BusinessException(ErrorCode.INVALID_2FA_CODE);
        }

        admin.setTotpSecretEncrypted(null);
        admin.setTotpEnabled(false);
        admin.setTotpEnrolledAt(null);
        userLookupService.save(admin);
        recoveryCodeRepository.softDeleteAllByUserId(admin.getId());
        redisTemplate.delete(setupKey(admin.getId()));
        log.info("Admin TOTP 2FA disabled userId={}", admin.getId());
    }

    /**
     * Verifies either a 6-digit TOTP code (with Redis replay protection) or a single-use recovery code.
     */
    @Transactional
    public boolean verifyTotpOrRecoveryCode(@NonNull Long userId, @NonNull String rawCode) {
        User user = userLookupService.findById(userId).orElse(null);
        if (user == null || !user.isTotpEnabled() || !StringUtils.hasText(user.getTotpSecretEncrypted())) {
            return false;
        }

        String trimmed = rawCode.trim();
        if (SIX_DIGIT_PATTERN.matcher(trimmed).matches()) {
            String secretBase32 = totpCryptoService.decrypt(user.getTotpSecretEncrypted());
            OptionalLong matchedStep = totpService.verifyCode(secretBase32, trimmed, Instant.now());
            if (matchedStep.isEmpty()) {
                return false;
            }
            return markStepUsed(userId, matchedStep.getAsLong());
        }

        String normalized = totpService.normalizeRecoveryCode(trimmed);
        if (normalized == null) {
            return false;
        }
        byte[] targetHash = totpService.hashRecoveryCode(normalized).getBytes(StandardCharsets.UTF_8);
        List<UserRecoveryCode> activeCodes = recoveryCodeRepository.findActiveByUserIdForUpdate(userId);
        UserRecoveryCode matchedEntity = null;
        for (UserRecoveryCode candidate : activeCodes) {
            byte[] candidateHash = candidate.getCodeHash().getBytes(StandardCharsets.UTF_8);
            if (MessageDigest.isEqual(candidateHash, targetHash) && matchedEntity == null) {
                matchedEntity = candidate;
            }
        }
        if (matchedEntity == null) {
            return false;
        }
        matchedEntity.setUsed(true);
        recoveryCodeRepository.save(matchedEntity);
        log.info("Admin consumed single-use 2FA recovery code userId={}", userId);
        return true;
    }

    private boolean markStepUsed(Long userId, long step) {
        Boolean acquired = redisTemplate.opsForValue().setIfAbsent(replayKey(userId, step), "1", REPLAY_TTL);
        return Boolean.TRUE.equals(acquired);
    }

    private User requireAdmin(String email) {
        User user = userLookupService
                .findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (user.getRole() != UserRole.ADMIN) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "TOTP 2FA management is restricted to administrators");
        }
        return user;
    }

    private String resolveIssuer() {
        if (appProperties != null
                && appProperties.getEmail() != null
                && StringUtils.hasText(appProperties.getEmail().getBrandName())) {
            return appProperties.getEmail().getBrandName().trim();
        }
        return "QROS";
    }

    static String setupKey(Long userId) {
        return SETUP_KEY_PREFIX + userId;
    }

    static String replayKey(Long userId, long step) {
        return REPLAY_KEY_PREFIX + userId + ":" + step;
    }
}
