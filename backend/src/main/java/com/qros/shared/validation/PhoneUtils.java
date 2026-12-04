package com.qros.shared.validation;

import java.util.regex.Pattern;

/**
 * Canonical Vietnamese phone validation, normalization, SMS E.164 conversion,
 * and human-readable display formatting ("0901 234 567").
 */
public final class PhoneUtils {

    public static final String VN_PHONE_REGEX = "^(?:\\+84|84|0)[0-9]{9}$";
    private static final Pattern VN_PHONE_PATTERN = Pattern.compile(VN_PHONE_REGEX);
    private static final Pattern SEPARATOR_PATTERN = Pattern.compile("[\\s.\\-()]");

    private PhoneUtils() {}

    public static String stripSeparators(String raw) {
        if (raw == null) {
            return null;
        }
        String cleaned = SEPARATOR_PATTERN.matcher(raw.trim()).replaceAll("");
        return cleaned.isEmpty() ? "" : cleaned;
    }

    public static boolean isValidVnPhone(String raw) {
        String cleaned = stripSeparators(raw);
        return cleaned != null && VN_PHONE_PATTERN.matcher(cleaned).matches();
    }

    /**
     * Canonicalizes any accepted Vietnamese phone representation (+84xxxxxxxxx, 84xxxxxxxxx, 0xxxxxxxxx)
     * into the 10-digit domestic format "0xxxxxxxxx" for database persistence, uniqueness checks,
     * and rate-limit keys. Returns null/blank unchanged.
     */
    public static String normalizeVnPhone(String raw) {
        if (raw == null) {
            return null;
        }
        String cleaned = stripSeparators(raw);
        if (cleaned.isEmpty()) {
            return "";
        }
        if (cleaned.startsWith("+84") && cleaned.length() == 12) {
            return "0" + cleaned.substring(3);
        }
        if (cleaned.startsWith("84") && cleaned.length() == 11) {
            return "0" + cleaned.substring(2);
        }
        return cleaned;
    }

    /**
     * Converts a Vietnamese phone number to E.164 format ("+84xxxxxxxxx") for SMS providers.
     */
    public static String toE164(String raw) {
        String normalized = normalizeVnPhone(raw);
        if (normalized == null || normalized.isEmpty()) {
            return normalized;
        }
        if (normalized.startsWith("0") && normalized.length() == 10) {
            return "+84" + normalized.substring(1);
        }
        return normalized;
    }

    /**
     * Formats a normalized Vietnamese phone number into "0901 234 567" for display.
     */
    public static String formatDisplay(String raw) {
        String normalized = normalizeVnPhone(raw);
        if (normalized == null || normalized.isEmpty()) {
            return "";
        }
        if (normalized.length() == 10 && normalized.startsWith("0")) {
            return normalized.substring(0, 4) + " " + normalized.substring(4, 7) + " " + normalized.substring(7);
        }
        return normalized;
    }
}
