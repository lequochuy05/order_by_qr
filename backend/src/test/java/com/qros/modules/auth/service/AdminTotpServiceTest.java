package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.dto.response.TotpConfirmResponse;
import com.qros.modules.auth.dto.response.TotpSetupResponse;
import com.qros.modules.auth.model.UserRecoveryCode;
import com.qros.modules.auth.repository.UserRecoveryCodeRepository;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.config.AppProperties;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.JwtProperties;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.security.crypto.password.PasswordEncoder;

class AdminTotpServiceTest {

    private UserLookupService userLookupService;
    private UserRecoveryCodeRepository recoveryCodeRepository;
    private PasswordEncoder passwordEncoder;
    private TotpService totpService;
    private TotpCryptoService totpCryptoService;
    private StringRedisTemplate redisTemplate;
    private ValueOperations<String, String> valueOperations;
    private AdminTotpService adminTotpService;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        userLookupService = mock(UserLookupService.class);
        recoveryCodeRepository = mock(UserRecoveryCodeRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        totpService = new TotpService();
        AppProperties appProps = new AppProperties();
        appProps.getSecurity().setTotpEncryptionKey("unit-test-totp-key-material-0123456789");
        JwtProperties jwtProps = new JwtProperties();
        jwtProps.setSecret("unit-test-jwt-secret-material-0123456789");
        totpCryptoService = new TotpCryptoService(appProps, jwtProps);
        redisTemplate = mock(StringRedisTemplate.class);
        valueOperations = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);

        adminTotpService = new AdminTotpService(
                userLookupService,
                recoveryCodeRepository,
                passwordEncoder,
                totpService,
                totpCryptoService,
                redisTemplate,
                appProps);
    }

    @Test
    void setupStoresEncryptedPendingSecretAndConfirmEnablesTotpWithTenRecoveryCodes() {
        User admin = adminUser(1L, false, null);
        when(userLookupService.findByEmailIgnoreCase("admin@qros.vn")).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("CorrectPass!", admin.getPassword())).thenReturn(true);

        TotpSetupResponse setup = adminTotpService.setup("admin@qros.vn", "CorrectPass!");
        assertThat(setup.secretBase32()).isNotBlank();
        assertThat(setup.otpauthUri()).startsWith("otpauth://totp/");

        ArgumentCaptor<String> encryptedCaptor = ArgumentCaptor.forClass(String.class);
        verify(valueOperations)
                .set(eq(AdminTotpService.setupKey(1L)), encryptedCaptor.capture(), eq(Duration.ofMinutes(10)));
        String encryptedPending = encryptedCaptor.getValue();
        assertThat(encryptedPending).doesNotContain(setup.secretBase32());

        String validCode = totpService.generateCode(setup.secretBase32(), Instant.now());
        when(valueOperations.get(AdminTotpService.setupKey(1L))).thenReturn(encryptedPending);
        when(valueOperations.setIfAbsent(any(), eq("1"), eq(Duration.ofSeconds(90))))
                .thenReturn(true);

        TotpConfirmResponse confirm = adminTotpService.confirm("admin@qros.vn", validCode);
        assertThat(confirm.totpEnabled()).isTrue();
        assertThat(confirm.recoveryCodes()).hasSize(10);
        assertThat(admin.isTotpEnabled()).isTrue();
        assertThat(admin.getTotpSecretEncrypted()).isEqualTo(encryptedPending);
        verify(recoveryCodeRepository).saveAll(anyList());
        verify(redisTemplate).delete(AdminTotpService.setupKey(1L));
    }

    @Test
    void verifyTotpRejectsReplayAndConsumesSingleUseRecoveryCode() {
        String secret = totpService.generateSecret();
        User admin = adminUser(7L, true, totpCryptoService.encrypt(secret));
        String code = totpService.generateCode(secret, Instant.now());

        when(userLookupService.findById(7L)).thenReturn(Optional.of(admin));
        when(valueOperations.setIfAbsent(any(), eq("1"), eq(Duration.ofSeconds(90))))
                .thenReturn(true)
                .thenReturn(false);

        assertThat(adminTotpService.verifyTotpOrRecoveryCode(7L, code)).isTrue();
        assertThat(adminTotpService.verifyTotpOrRecoveryCode(7L, code)).isFalse();

        UserRecoveryCode stored = UserRecoveryCode.builder()
                .id(11L)
                .user(admin)
                .codeHash(totpService.hashRecoveryCode("ABCDEFGH"))
                .used(false)
                .build();
        when(recoveryCodeRepository.findActiveByUserIdForUpdate(7L)).thenReturn(List.of(stored));

        assertThat(adminTotpService.verifyTotpOrRecoveryCode(7L, "abcd efgh")).isTrue();
        assertThat(stored.isUsed()).isTrue();
        verify(recoveryCodeRepository).save(stored);
    }

    @Test
    void disableRequiresPasswordAndValidCodeAndRejectsNonAdmin() {
        User staff = adminUser(2L, false, null);
        staff.setRole(UserRole.STAFF);
        when(userLookupService.findByEmailIgnoreCase("staff@qros.vn")).thenReturn(Optional.of(staff));

        assertThatThrownBy(() -> adminTotpService.getStatus("staff@qros.vn"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));

        String secret = totpService.generateSecret();
        User admin = adminUser(9L, true, totpCryptoService.encrypt(secret));
        String validCode = totpService.generateCode(secret, Instant.now());
        when(userLookupService.findByEmailIgnoreCase("admin@qros.vn")).thenReturn(Optional.of(admin));
        when(userLookupService.findById(9L)).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("CorrectPass!", admin.getPassword())).thenReturn(true);
        when(valueOperations.setIfAbsent(any(), eq("1"), eq(Duration.ofSeconds(90))))
                .thenReturn(true);

        adminTotpService.disable("admin@qros.vn", "CorrectPass!", validCode);
        assertThat(admin.isTotpEnabled()).isFalse();
        assertThat(admin.getTotpSecretEncrypted()).isNull();
        assertThat(admin.getTotpEnrolledAt()).isNull();
        verify(recoveryCodeRepository).softDeleteAllByUserId(9L);
    }

    private User adminUser(Long id, boolean totpEnabled, String encryptedSecret) {
        User user = new User();
        user.setId(id);
        user.setEmail("admin@qros.vn");
        user.setPassword("$2a$10$hash");
        user.setRole(UserRole.ADMIN);
        user.setTotpEnabled(totpEnabled);
        user.setTotpSecretEncrypted(encryptedSecret);
        return user;
    }
}
