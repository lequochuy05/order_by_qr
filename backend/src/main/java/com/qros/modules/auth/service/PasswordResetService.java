package com.qros.modules.auth.service;

import com.qros.infrastructure.mail.EmailService;
import com.qros.modules.auth.model.PasswordResetToken;
import com.qros.modules.auth.repository.PasswordResetTokenRepository;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.time.AppTime;
import com.qros.shared.transaction.TransactionSideEffectService;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PasswordResetService - Manages secure password recovery flows via Email
 * (token-based).
 */
@Slf4j
@Service
public class PasswordResetService {

    private final UserLookupService userRepo;
    private final PasswordResetTokenRepository tokenRepo;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final TransactionSideEffectService sideEffects;
    private final RefreshTokenService refreshTokenService;
    private final AccountLockoutService accountLockoutService;
    private final ApplicationEventPublisher eventPublisher;

    public PasswordResetService(
            UserLookupService userRepo,
            PasswordResetTokenRepository tokenRepo,
            EmailService emailService,
            PasswordEncoder passwordEncoder,
            TransactionSideEffectService sideEffects,
            RefreshTokenService refreshTokenService,
            AccountLockoutService accountLockoutService,
            ApplicationEventPublisher eventPublisher) {
        this.userRepo = userRepo;
        this.tokenRepo = tokenRepo;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.sideEffects = sideEffects;
        this.refreshTokenService = refreshTokenService;
        this.accountLockoutService = accountLockoutService;
        this.eventPublisher = eventPublisher;
    }

    /**
     * Initiates a password reset flow by generating a unique token and sending it
     * via email.
     *
     * @param email The registered email address
     */
    @Transactional
    public void createPasswordResetToken(String email) {
        String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);

        User user = userRepo.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BusinessException(ErrorCode.EMAIL_NOT_FOUND));
        if (!isAccountActive(user)) {
            throw new BusinessException(ErrorCode.EMAIL_NOT_FOUND);
        }

        String rawToken = UUID.randomUUID().toString();

        PasswordResetToken resetToken = new PasswordResetToken();
        tokenRepo.markAllActiveTokensUsedByUserId(user.getId());

        resetToken.setUser(user);
        resetToken.setToken(sha256(rawToken));
        resetToken.setExpiryDate(AppTime.now().plusMinutes(30));
        resetToken.setVia(PasswordResetToken.Via.EMAIL);
        resetToken.setUsed(false);

        tokenRepo.save(resetToken);

        sideEffects.afterCommit(
                () -> emailService.sendResetPasswordEmail(normalizedEmail, rawToken), "send reset password email");
    }

    /**
     * Completes the password reset process using a valid security token.
     *
     * @param token  The reset token from email
     * @param newPassword The new plain text password
     */
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepo
                .findByTokenForUpdate(sha256(token))
                .orElseThrow(() ->
                        new BusinessException(ErrorCode.PASSWORD_RESET_TOKEN_INVALID, "Token invalid or expired"));

        if (resetToken.isUsed() || resetToken.getExpiryDate().isBefore(AppTime.now())) {
            throw new BusinessException(ErrorCode.PASSWORD_RESET_TOKEN_INVALID, "Token expired or already used");
        }

        User user = resetToken.getUser();
        if (!isAccountActive(user)) {
            throw new BusinessException(
                    ErrorCode.ACCOUNT_INACTIVE, "Inactive or banned accounts cannot reset password");
        }
        resetToken.setUsed(true);
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordChangedAt(AppTime.now().truncatedTo(ChronoUnit.SECONDS));
        user.setMustChangePassword(false);
        userRepo.saveAndFlush(user);
        userRepo.incrementTokenVersionAndGet(user.getId());
        tokenRepo.save(resetToken);
        refreshTokenService.revokeUserTokens(user.getId());
        accountLockoutService.unlock(user.getEmail());
        eventPublisher.publishEvent(new UserAuthChangeEvent(user.getEmail(), null, true));
    }

    private String sha256(String raw) {
        return com.qros.shared.security.HashUtils.sha256Hex(raw);
    }

    private boolean isAccountActive(User user) {
        return user != null && !user.isDeleted() && user.getStatus() == UserStatus.ACTIVE;
    }
}
