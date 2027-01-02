package com.qros.shared.pagination;

import java.util.regex.Pattern;

/**
 * Unified order search parser shared by operational order history and reporting fact summary.
 * Keeps raw lowercase LIKE matching (preserving diacritics for table names) separate from
 * ASCII keyword detection for takeaway orders.
 */
public record OrderSearchCriteria(
        boolean impossibleMatch,
        Long exactOrderId,
        Long numericOrderId,
        String rawLowerLikePattern,
        boolean matchesTakeaway) {

    private static final Pattern ASCII_DIGITS = Pattern.compile("^[0-9]+$");

    public static OrderSearchCriteria empty() {
        return new OrderSearchCriteria(false, null, null, null, false);
    }

    public boolean isEmpty() {
        return !impossibleMatch
                && exactOrderId == null
                && numericOrderId == null
                && rawLowerLikePattern == null
                && !matchesTakeaway;
    }

    public static OrderSearchCriteria from(String search, String legacyOrderId, String legacyTableNumber) {
        if (search != null && !search.isBlank()) {
            return parseUnifiedSearch(search.trim());
        }

        Long exactId = null;
        if (legacyOrderId != null && !legacyOrderId.isBlank()) {
            exactId = parseStrictOrderId(legacyOrderId.trim());
            if (exactId == null) {
                return new OrderSearchCriteria(true, null, null, null, false);
            }
        }

        String tablePattern = SearchTextNormalizer.toRawLowerLikePattern(legacyTableNumber);
        return new OrderSearchCriteria(false, exactId, null, tablePattern, false);
    }

    private static OrderSearchCriteria parseUnifiedSearch(String trimmed) {
        if (trimmed.startsWith("#")) {
            Long exactId = parseStrictOrderId(trimmed);
            if (exactId == null) {
                return new OrderSearchCriteria(true, null, null, null, false);
            }
            return new OrderSearchCriteria(false, exactId, null, null, false);
        }

        String rawPattern = SearchTextNormalizer.toRawLowerLikePattern(trimmed);
        if (ASCII_DIGITS.matcher(trimmed).matches()) {
            Long numericId = parsePositiveLongOrNull(trimmed);
            return new OrderSearchCriteria(false, null, numericId, rawPattern, false);
        }

        String ascii = SearchTextNormalizer.toAsciiLower(trimmed);
        boolean matchesTakeaway =
                ascii.contains("mang ve") || ascii.contains("takeaway") || ascii.contains("take away");
        return new OrderSearchCriteria(false, null, null, rawPattern, matchesTakeaway);
    }

    private static Long parseStrictOrderId(String raw) {
        String stripped = raw.replaceFirst("^#+", "").trim();
        if (stripped.isEmpty() || !ASCII_DIGITS.matcher(stripped).matches()) {
            return null;
        }
        return parsePositiveLongOrNull(stripped);
    }

    private static Long parsePositiveLongOrNull(String digits) {
        try {
            long parsed = Long.parseLong(digits);
            return parsed > 0 ? parsed : null;
        } catch (NumberFormatException ex) {
            return null;
        }
    }
}
