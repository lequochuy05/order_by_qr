package com.qros.shared.security;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import org.springframework.util.StringUtils;

public final class SecretValidator {

    public static final int MIN_HMAC_SECRET_BYTES = 32;

    private static final List<String> FORBIDDEN_PLACEHOLDER_PREFIXES =
            List.of("replace-with-", "your-", "changeme", "change-me", "placeholder");

    private SecretValidator() {}

    public static String requireStrongHmacSecret(String propertyName, String rawSecret) {
        if (!StringUtils.hasText(rawSecret)) {
            throw new IllegalStateException(propertyName + " must be configured");
        }
        String trimmed = rawSecret.trim();
        int byteLength = trimmed.getBytes(StandardCharsets.UTF_8).length;
        if (byteLength < MIN_HMAC_SECRET_BYTES) {
            throw new IllegalStateException(
                    propertyName + " must be at least " + MIN_HMAC_SECRET_BYTES + " bytes long, got " + byteLength);
        }
        String lowered = trimmed.toLowerCase(Locale.ROOT);
        for (String forbidden : FORBIDDEN_PLACEHOLDER_PREFIXES) {
            if (lowered.startsWith(forbidden) || lowered.contains("replace-with-")) {
                throw new IllegalStateException(propertyName + " must not use an example or placeholder secret value");
            }
        }
        return trimmed;
    }
}
