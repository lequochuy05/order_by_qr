package com.qros.modules.auth.service;

import com.qros.shared.security.HashUtils;
import java.net.URLEncoder;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.OptionalLong;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

/**
 * Pure Java RFC 6238 TOTP (HMAC-SHA1, 6 digits, 30-second window) and recovery code helper.
 */
@Service
public class TotpService {

    static final int SECRET_BYTES = 20;
    static final int TIME_STEP_SECONDS = 30;
    static final int CODE_DIGITS = 6;
    static final int ALLOWED_DRIFT_STEPS = 1;
    public static final int DEFAULT_RECOVERY_CODE_COUNT = 10;

    private static final String HMAC_ALGORITHM = "HmacSHA1";
    private static final String BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private static final String RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final String RECOVERY_HASH_PREFIX = "qros-recovery:";
    private static final Pattern SIX_DIGIT_PATTERN = Pattern.compile("^[0-9]{6}$");
    private static final Pattern NORMALIZED_RECOVERY_PATTERN = Pattern.compile("^[A-Z0-9]{8}$");

    private final SecureRandom secureRandom = new SecureRandom();

    public String generateSecret() {
        byte[] bytes = new byte[SECRET_BYTES];
        secureRandom.nextBytes(bytes);
        return encodeBase32(bytes);
    }

    public String buildOtpauthUri(String issuer, String accountEmail, String secretBase32) {
        String safeIssuer = issuer == null || issuer.isBlank() ? "QROS" : issuer.trim();
        String safeAccount = accountEmail == null ? "" : accountEmail.trim();
        String label = urlEncode(safeIssuer) + ":" + urlEncode(safeAccount);
        return "otpauth://totp/" + label
                + "?secret=" + urlEncode(secretBase32)
                + "&issuer=" + urlEncode(safeIssuer)
                + "&algorithm=SHA1"
                + "&digits=" + CODE_DIGITS
                + "&period=" + TIME_STEP_SECONDS;
    }

    public String generateCode(String secretBase32, Instant instant) {
        long timeStep = Math.floorDiv(instant.getEpochSecond(), TIME_STEP_SECONDS);
        return generateCodeAtStep(secretBase32, timeStep);
    }

    public String generateCodeAtStep(String secretBase32, long timeStep) {
        byte[] key = decodeBase32(secretBase32);
        byte[] counter = ByteBuffer.allocate(8).putLong(timeStep).array();
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(key, HMAC_ALGORITHM));
            byte[] hash = mac.doFinal(counter);
            int offset = hash[hash.length - 1] & 0x0F;
            int binary = ((hash[offset] & 0x7F) << 24)
                    | ((hash[offset + 1] & 0xFF) << 16)
                    | ((hash[offset + 2] & 0xFF) << 8)
                    | (hash[offset + 3] & 0xFF);
            int otp = binary % 1_000_000;
            return String.format(Locale.ROOT, "%06d", otp);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Unable to compute TOTP code", e);
        }
    }

    /**
     * Verifies a 6-digit TOTP code across [-1, 0, +1] time steps using constant-time comparison.
     *
     * @return the matched time-step if valid (used for Redis replay prevention), otherwise empty
     */
    public OptionalLong verifyCode(String secretBase32, String rawCode, Instant now) {
        if (secretBase32 == null || secretBase32.isBlank() || rawCode == null) {
            return OptionalLong.empty();
        }
        String code = rawCode.trim();
        if (!SIX_DIGIT_PATTERN.matcher(code).matches()) {
            return OptionalLong.empty();
        }

        long currentStep = Math.floorDiv(now.getEpochSecond(), TIME_STEP_SECONDS);
        byte[] providedBytes = code.getBytes(StandardCharsets.UTF_8);
        OptionalLong matchedStep = OptionalLong.empty();

        // Check all steps without early return to reduce timing side channels.
        for (int offset = -ALLOWED_DRIFT_STEPS; offset <= ALLOWED_DRIFT_STEPS; offset++) {
            long candidateStep = currentStep + offset;
            if (candidateStep < 0) {
                continue;
            }
            byte[] expectedBytes =
                    generateCodeAtStep(secretBase32, candidateStep).getBytes(StandardCharsets.UTF_8);
            if (MessageDigest.isEqual(expectedBytes, providedBytes) && matchedStep.isEmpty()) {
                matchedStep = OptionalLong.of(candidateStep);
            }
        }
        return matchedStep;
    }

    public List<String> generateRecoveryCodes(int count) {
        List<String> codes = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            StringBuilder sb = new StringBuilder(9);
            for (int j = 0; j < 8; j++) {
                if (j == 4) {
                    sb.append('-');
                }
                sb.append(RECOVERY_ALPHABET.charAt(secureRandom.nextInt(RECOVERY_ALPHABET.length())));
            }
            codes.add(sb.toString());
        }
        return codes;
    }

    public String normalizeRecoveryCode(String rawCode) {
        if (rawCode == null) {
            return null;
        }
        String normalized =
                rawCode.trim().toUpperCase(Locale.ROOT).replace("-", "").replace(" ", "");
        return NORMALIZED_RECOVERY_PATTERN.matcher(normalized).matches() ? normalized : null;
    }

    public String hashRecoveryCode(String normalizedCode) {
        return HashUtils.sha256Hex(RECOVERY_HASH_PREFIX + normalizedCode);
    }

    static String encodeBase32(byte[] data) {
        if (data == null || data.length == 0) {
            return "";
        }
        StringBuilder result = new StringBuilder((data.length * 8 + 4) / 5);
        int buffer = data[0] & 0xFF;
        int next = 1;
        int bitsLeft = 8;
        while (bitsLeft > 0 || next < data.length) {
            if (bitsLeft < 5) {
                if (next < data.length) {
                    buffer <<= 8;
                    buffer |= data[next++] & 0xFF;
                    bitsLeft += 8;
                } else {
                    int pad = 5 - bitsLeft;
                    buffer <<= pad;
                    bitsLeft += pad;
                }
            }
            int index = (buffer >> (bitsLeft - 5)) & 0x1F;
            bitsLeft -= 5;
            result.append(BASE32_ALPHABET.charAt(index));
        }
        return result.toString();
    }

    static byte[] decodeBase32(String encoded) {
        if (encoded == null) {
            throw new IllegalArgumentException("Base32 secret must not be null");
        }
        String cleaned = encoded.trim()
                .replace(" ", "")
                .replace("-", "")
                .replace("=", "")
                .toUpperCase(Locale.ROOT);
        if (cleaned.isEmpty()) {
            throw new IllegalArgumentException("Base32 secret must not be empty");
        }

        int outLength = (cleaned.length() * 5) / 8;
        byte[] result = new byte[outLength];
        int buffer = 0;
        int bitsLeft = 0;
        int index = 0;
        for (int i = 0; i < cleaned.length(); i++) {
            char ch = cleaned.charAt(i);
            int val = BASE32_ALPHABET.indexOf(ch);
            if (val < 0) {
                throw new IllegalArgumentException("Invalid Base32 character in TOTP secret");
            }
            buffer = (buffer << 5) | val;
            bitsLeft += 5;
            if (bitsLeft >= 8) {
                result[index++] = (byte) ((buffer >> (bitsLeft - 8)) & 0xFF);
                bitsLeft -= 8;
            }
        }
        return result;
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }
}
