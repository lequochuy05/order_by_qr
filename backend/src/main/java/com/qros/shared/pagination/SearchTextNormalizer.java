package com.qros.shared.pagination;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Search-text normalization and SQL LIKE escaping helpers (ASCII-only source literals).
 */
public final class SearchTextNormalizer {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    private SearchTextNormalizer() {}

    public static String escapeLike(String raw) {
        if (raw == null) {
            return "";
        }
        return raw.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    /**
     * Preserves diacritics while lowercasing and escaping SQL LIKE wildcards so accented
     * table names match accurately against LOWER(table_number).
     */
    public static String toRawLowerLikePattern(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        return "%" + escapeLike(raw.trim().toLowerCase(Locale.ROOT)) + "%";
    }

    /**
     * Produces a lowercase ASCII string with combining marks removed for keyword detection.
     */
    public static String toAsciiLower(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        String normalized = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD);
        String withoutMarks = COMBINING_MARKS.matcher(normalized).replaceAll("");
        String mapped = withoutMarks.replace('\u0111', 'd').replace('\u0110', 'D');
        return WHITESPACE
                .matcher(mapped.toLowerCase(Locale.ROOT))
                .replaceAll(" ")
                .trim();
    }
}
