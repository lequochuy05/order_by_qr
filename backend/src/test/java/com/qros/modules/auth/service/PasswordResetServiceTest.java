package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.infrastructure.mail.EmailService;
import com.qros.modules.auth.model.PasswordResetToken;
import com.qros.modules.auth.repository.PasswordResetTokenRepository;
import com.qros.modules.user.model.User;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.time.AppTime;
import com.qros.shared.transaction.TransactionSideEffectService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;

class PasswordResetServiceTest {

    @Test
    void emailResetConsumesLockedTokenBeforeSavingPassword() {
        UserLookupService userRepository = mock(UserLookupService.class);
        PasswordResetTokenRepository tokenRepository = mock(PasswordResetTokenRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        RefreshTokenService refreshTokenService = mock(RefreshTokenService.class);
        AccountLockoutService accountLockoutService = mock(AccountLockoutService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);
        User user = User.builder()
                .id(7L)
                .email("manager@example.com")
                .password("old-password")
                .mustChangePassword(true)
                .build();
        PasswordResetToken token = PasswordResetToken.builder()
                .id(11L)
                .user(user)
                .token("hashed-token")
                .expiryDate(AppTime.now().plusMinutes(5))
                .used(false)
                .build();
        when(tokenRepository.findByTokenForUpdate(anyString())).thenReturn(Optional.of(token));
        when(passwordEncoder.encode("new-password")).thenReturn("encoded-password");

        PasswordResetService service = new PasswordResetService(
                userRepository,
                tokenRepository,
                mock(EmailService.class),
                passwordEncoder,
                mock(TransactionSideEffectService.class),
                refreshTokenService,
                accountLockoutService,
                eventPublisher);

        service.resetPassword("raw-token", "new-password");

        assertThat(token.isUsed()).isTrue();
        assertThat(user.getPassword()).isEqualTo("encoded-password");
        assertThat(user.getPasswordChangedAt()).isNotNull();
        assertThat(user.isMustChangePassword()).isFalse();
        verify(tokenRepository).findByTokenForUpdate(anyString());
        verify(tokenRepository).save(token);
        verify(userRepository).saveAndFlush(user);
        verify(userRepository).incrementTokenVersionAndGet(7L);
        verify(refreshTokenService).revokeUserTokens(7L);
        verify(accountLockoutService).unlock("manager@example.com");
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent("manager@example.com", null, true));
    }

    @Test
    void emailResetRegistersEmailAfterCommitAndInvalidatesPriorTokens() {
        UserLookupService userRepository = mock(UserLookupService.class);
        PasswordResetTokenRepository tokenRepository = mock(PasswordResetTokenRepository.class);
        EmailService emailService = mock(EmailService.class);
        TransactionSideEffectService sideEffects = mock(TransactionSideEffectService.class);
        User user = User.builder().id(7L).email("manager@example.com").build();

        when(userRepository.findByEmailIgnoreCase("manager@example.com")).thenReturn(Optional.of(user));

        PasswordResetService service = new PasswordResetService(
                userRepository,
                tokenRepository,
                emailService,
                mock(PasswordEncoder.class),
                sideEffects,
                mock(RefreshTokenService.class),
                mock(AccountLockoutService.class),
                mock(ApplicationEventPublisher.class));

        service.createPasswordResetToken("Manager@Example.com");

        verify(tokenRepository).markAllActiveTokensUsedByUserId(7L);
        ArgumentCaptor<PasswordResetToken> savedToken = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(tokenRepository).save(savedToken.capture());
        assertThat(savedToken.getValue().getVia()).isEqualTo(PasswordResetToken.Via.EMAIL);
        assertThat(savedToken.getValue().getToken()).hasSize(64);
        assertThat(savedToken.getValue().isUsed()).isFalse();

        ArgumentCaptor<Runnable> sendEmail = ArgumentCaptor.forClass(Runnable.class);
        verify(sideEffects).afterCommit(sendEmail.capture(), eq("send reset password email"));

        sendEmail.getValue().run();
        verify(emailService).sendResetPasswordEmail(eq("manager@example.com"), anyString());
    }
}
