package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.JwtProperties;
import java.time.Instant;
import java.util.List;
import java.util.OptionalLong;
import org.junit.jupiter.api.Test;

class TotpServiceTest {

    // RFC 6238 SHA-1 test secret ("12345678901234567890" encoded in Base32)
    private static final String RFC_TEST_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

    private final TotpService totpService = new TotpService();

    @Test
    void matchesRfc6238Sha1VectorsTruncatedToSixDigits() {
        assertThat(totpService.generateCode(RFC_TEST_SECRET, Instant.ofEpochSecond(59L)))
                .isEqualTo("287082");
        assertThat(totpService.generateCode(RFC_TEST_SECRET, Instant.ofEpochSecond(1111111109L)))
                .isEqualTo("081804");
        assertThat(totpService.generateCode(RFC_TEST_SECRET, Instant.ofEpochSecond(1234567890L)))
                .isEqualTo("005924");
    }

    @Test
    void verifyCodeAllowsOneStepClockDriftAndRejectsLargerDrift() {
        String secret = totpService.generateSecret();
        Instant now = Instant.ofEpochSecond(1_700_000_010L);
        String prevCode = totpService.generateCode(secret, now.minusSeconds(30));
        String currentCode = totpService.generateCode(secret, now);
        String nextCode = totpService.generateCode(secret, now.plusSeconds(30));
        String tooOldCode = totpService.generateCode(secret, now.minusSeconds(60));

        OptionalLong prevStep = totpService.verifyCode(secret, prevCode, now);
        OptionalLong currentStep = totpService.verifyCode(secret, currentCode, now);
        OptionalLong nextStep = totpService.verifyCode(secret, nextCode, now);

        assertThat(prevStep).isPresent();
        assertThat(currentStep).isPresent();
        assertThat(nextStep).isPresent();
        assertThat(currentStep.getAsLong() - prevStep.getAsLong()).isEqualTo(1L);
        assertThat(nextStep.getAsLong() - currentStep.getAsLong()).isEqualTo(1L);
        assertThat(totpService.verifyCode(secret, tooOldCode, now)).isEmpty();
        assertThat(totpService.verifyCode(secret, "abcdef", now)).isEmpty();
    }

    @Test
    void otpauthUriAndRecoveryCodesAreWellFormed() {
        String secret = totpService.generateSecret();
        String uri = totpService.buildOtpauthUri("QROS App", "admin@qros.vn", secret);
        assertThat(uri)
                .startsWith("otpauth://totp/QROS%20App:admin%40qros.vn?")
                .contains("secret=" + secret)
                .contains("issuer=QROS%20App")
                .contains("algorithm=SHA1")
                .contains("digits=6")
                .contains("period=30");

        List<String> codes = totpService.generateRecoveryCodes(10);
        assertThat(codes).hasSize(10);
        assertThat(codes).allMatch(code -> code.matches("^[A-Z2-9]{4}-[A-Z2-9]{4}$"));
        String firstNormalized =
                totpService.normalizeRecoveryCode(" " + codes.getFirst().toLowerCase() + " ");
        assertThat(firstNormalized).matches("^[A-Z2-9]{8}$");
        assertThat(totpService.hashRecoveryCode(firstNormalized)).hasSize(64);
        assertThat(totpService.normalizeRecoveryCode("bad")).isNull();
    }

    @Test
    void totpCryptoServiceUsesAesGcmRandomIvAndRejectsTampering() {
        AppProperties appProps = new AppProperties();
        appProps.getSecurity().setTotpEncryptionKey("dedicated-totp-key-material-1234567890");
        JwtProperties jwtProps = new JwtProperties();
        jwtProps.setSecret("jwt-fallback-secret-material-1234567890");

        TotpCryptoService crypto = new TotpCryptoService(appProps, jwtProps);
        String c1 = crypto.encrypt(RFC_TEST_SECRET);
        String c2 = crypto.encrypt(RFC_TEST_SECRET);

        assertThat(c1).isNotEqualTo(c2);
        assertThat(crypto.decrypt(c1)).isEqualTo(RFC_TEST_SECRET);
        assertThat(crypto.decrypt(c2)).isEqualTo(RFC_TEST_SECRET);

        char flipped = c1.charAt(c1.length() - 2) == 'A' ? 'B' : 'A';
        String tampered = c1.substring(0, c1.length() - 2) + flipped + c1.charAt(c1.length() - 1);
        assertThatThrownBy(() -> crypto.decrypt(tampered)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void totpCryptoServiceFallsBackToJwtSecretWhenDedicatedKeyBlank() {
        AppProperties appProps = new AppProperties();
        JwtProperties jwtProps = new JwtProperties();
        jwtProps.setSecret("jwt-fallback-secret-material-9876543210");

        TotpCryptoService crypto = new TotpCryptoService(appProps, jwtProps);
        String encrypted = crypto.encrypt(RFC_TEST_SECRET);
        assertThat(crypto.decrypt(encrypted)).isEqualTo(RFC_TEST_SECRET);
    }
}
