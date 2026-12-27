package com.qros.modules.auth.service;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.JwtProperties;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

/**
 * Encrypts and decrypts Admin TOTP secrets at rest using AES-256-GCM.
 * Derives a 256-bit key from {@code app.security.totp-encryption-key} when set,
 * falling back to {@code security.jwt.secret} with domain separation.
 */
@Service
public class TotpCryptoService {

    private static final Logger log = LoggerFactory.getLogger(TotpCryptoService.class);
    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final String KEY_DERIVATION_PREFIX = "qros-totp-aes256:";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH_BITS = 128;

    private final SecretKey secretKey;
    private final SecureRandom secureRandom = new SecureRandom();

    public TotpCryptoService(AppProperties appProperties, JwtProperties jwtProperties) {
        String dedicatedKey = appProperties != null && appProperties.getSecurity() != null
                ? appProperties.getSecurity().getTotpEncryptionKey()
                : null;
        String keyMaterial;
        if (StringUtils.hasText(dedicatedKey)) {
            keyMaterial = dedicatedKey.trim();
        } else {
            keyMaterial = jwtProperties != null ? jwtProperties.getSecret() : null;
            if (StringUtils.hasText(keyMaterial)) {
                log.info("APP_TOTP_ENCRYPTION_KEY is not configured; deriving TOTP encryption key from JWT secret");
            }
        }
        if (!StringUtils.hasText(keyMaterial)) {
            throw new IllegalStateException("TOTP encryption key material is not configured");
        }
        this.secretKey = deriveKey(keyMaterial);
    }

    public String encrypt(String plaintext) {
        if (!StringUtils.hasText(plaintext)) {
            throw new IllegalArgumentException("Plaintext TOTP secret must not be blank");
        }
        byte[] iv = new byte[GCM_IV_LENGTH];
        secureRandom.nextBytes(iv);
        try {
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] cipherText = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            byte[] payload = new byte[iv.length + cipherText.length];
            System.arraycopy(iv, 0, payload, 0, iv.length);
            System.arraycopy(cipherText, 0, payload, iv.length, cipherText.length);
            return Base64.getEncoder().encodeToString(payload);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Failed to encrypt TOTP secret", e);
        }
    }

    public String decrypt(String encodedPayload) {
        if (!StringUtils.hasText(encodedPayload)) {
            throw new IllegalArgumentException("Encrypted TOTP secret must not be blank");
        }
        try {
            byte[] payload = Base64.getDecoder().decode(encodedPayload.trim());
            if (payload.length <= GCM_IV_LENGTH) {
                throw new IllegalArgumentException("Encrypted TOTP secret payload is truncated");
            }
            byte[] iv = Arrays.copyOfRange(payload, 0, GCM_IV_LENGTH);
            byte[] cipherText = Arrays.copyOfRange(payload, GCM_IV_LENGTH, payload.length);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, secretKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] plainBytes = cipher.doFinal(cipherText);
            return new String(plainBytes, StandardCharsets.UTF_8);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Failed to decrypt TOTP secret", e);
        }
    }

    private SecretKey deriveKey(String material) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] keyBytes = digest.digest((KEY_DERIVATION_PREFIX + material).getBytes(StandardCharsets.UTF_8));
            return new SecretKeySpec(keyBytes, "AES");
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("SHA-256 algorithm is unavailable", e);
        }
    }
}
