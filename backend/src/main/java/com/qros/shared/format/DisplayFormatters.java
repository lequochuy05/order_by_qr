package com.qros.shared.format;

import com.qros.shared.constants.NumericDefaults;
import com.qros.shared.time.AppTime;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Canonical display formatters matching the Frontend @shared/lib standard:
 * - Date: dd/MM/yyyy (Asia/Ho_Chi_Minh)
 * - Time: HH:mm (24h; optional HH:mm:ss for real-time logs)
 * - DateTime: dd/MM/yyyy HH:mm (Asia/Ho_Chi_Minh)
 * - Currency: vi-VN dot thousands separator, 0 decimals, uniform "VND" suffix (e.g. "150.000 VND")
 * - Number / Quantity: vi-VN dot thousands, comma decimal, trailing zeros stripped (default max 3 decimals)
 * - Percent: vi-VN comma decimal, max 1 decimal digit, trailing ".0" stripped (e.g. "12,5%", "10%")
 */
public final class DisplayFormatters {

    public static final Locale VI_LOCALE = Locale.of("vi", "VN");
    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    public static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    public static final DateTimeFormatter TIME_WITH_SECONDS_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");
    public static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    public static final DateTimeFormatter DATE_TIME_WITH_SECONDS_FORMATTER =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    private static final int DEFAULT_NUMBER_MAX_FRACTION_DIGITS = 3;
    private static final int DEFAULT_PERCENT_MAX_FRACTION_DIGITS = 1;

    private DisplayFormatters() {}

    public static String formatDate(LocalDate value) {
        return value != null ? value.format(DATE_FORMATTER) : "";
    }

    public static String formatDate(LocalDateTime value) {
        return value != null ? value.format(DATE_FORMATTER) : "";
    }

    public static String formatDate(Instant value) {
        return value != null ? value.atZone(AppTime.ZONE).format(DATE_FORMATTER) : "";
    }

    public static String formatTime(LocalTime value) {
        return formatTime(value, false);
    }

    public static String formatTime(LocalTime value, boolean includeSeconds) {
        if (value == null) {
            return "";
        }
        return value.format(includeSeconds ? TIME_WITH_SECONDS_FORMATTER : TIME_FORMATTER);
    }

    public static String formatTime(LocalDateTime value) {
        return formatTime(value, false);
    }

    public static String formatTime(LocalDateTime value, boolean includeSeconds) {
        if (value == null) {
            return "";
        }
        return value.format(includeSeconds ? TIME_WITH_SECONDS_FORMATTER : TIME_FORMATTER);
    }

    public static String formatTime(Instant value) {
        return formatTime(value, false);
    }

    public static String formatTime(Instant value, boolean includeSeconds) {
        if (value == null) {
            return "";
        }
        return value.atZone(AppTime.ZONE).format(includeSeconds ? TIME_WITH_SECONDS_FORMATTER : TIME_FORMATTER);
    }

    public static String formatDateTime(LocalDateTime value) {
        return formatDateTime(value, false);
    }

    public static String formatDateTime(LocalDateTime value, boolean includeSeconds) {
        if (value == null) {
            return "";
        }
        return value.format(includeSeconds ? DATE_TIME_WITH_SECONDS_FORMATTER : DATE_TIME_FORMATTER);
    }

    public static String formatDateTime(Instant value) {
        return formatDateTime(value, false);
    }

    public static String formatDateTime(Instant value, boolean includeSeconds) {
        if (value == null) {
            return "";
        }
        return value.atZone(AppTime.ZONE)
                .format(includeSeconds ? DATE_TIME_WITH_SECONDS_FORMATTER : DATE_TIME_FORMATTER);
    }

    public static String formatCurrency(BigDecimal amount) {
        BigDecimal rounded = normalizeZero(NumericDefaults.safeMoney(amount).setScale(0, RoundingMode.HALF_UP));
        return createDecimalFormat(0).format(rounded) + " VND";
    }

    public static String formatCurrency(long amount) {
        return formatCurrency(BigDecimal.valueOf(amount));
    }

    public static String formatNumber(BigDecimal value) {
        return formatNumber(value, DEFAULT_NUMBER_MAX_FRACTION_DIGITS);
    }

    public static String formatNumber(BigDecimal value, int maxFractionDigits) {
        if (value == null) {
            return "0";
        }
        int safeMaxDigits = Math.max(0, maxFractionDigits);
        BigDecimal rounded = normalizeZero(value.setScale(safeMaxDigits, RoundingMode.HALF_UP));
        return createDecimalFormat(safeMaxDigits).format(rounded);
    }

    public static String formatNumber(Double value) {
        return formatNumber(value, DEFAULT_NUMBER_MAX_FRACTION_DIGITS);
    }

    public static String formatNumber(Double value, int maxFractionDigits) {
        if (value == null || !Double.isFinite(value)) {
            return "0";
        }
        return formatNumber(BigDecimal.valueOf(value), maxFractionDigits);
    }

    public static String formatNumber(long value) {
        return createDecimalFormat(0).format(value);
    }

    public static String formatPercent(Double value) {
        return formatPercent(value, false);
    }

    public static String formatPercent(Double value, boolean showSign) {
        if (value == null || !Double.isFinite(value)) {
            return "0%";
        }
        return formatPercent(BigDecimal.valueOf(value), showSign);
    }

    public static String formatPercent(BigDecimal value) {
        return formatPercent(value, false);
    }

    public static String formatPercent(BigDecimal value, boolean showSign) {
        if (value == null) {
            return "0%";
        }
        BigDecimal rounded = normalizeZero(value.setScale(DEFAULT_PERCENT_MAX_FRACTION_DIGITS, RoundingMode.HALF_UP));
        String prefix = showSign && rounded.compareTo(BigDecimal.ZERO) > 0 ? "+" : "";
        return prefix + createDecimalFormat(DEFAULT_PERCENT_MAX_FRACTION_DIGITS).format(rounded) + "%";
    }

    public static String formatPercent(int value) {
        return formatPercent(BigDecimal.valueOf(value), false);
    }

    private static BigDecimal normalizeZero(BigDecimal value) {
        return value.compareTo(BigDecimal.ZERO) == 0 ? BigDecimal.ZERO : value;
    }

    private static DecimalFormat createDecimalFormat(int maxFractionDigits) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(VI_LOCALE);
        symbols.setGroupingSeparator('.');
        symbols.setDecimalSeparator(',');
        DecimalFormat format = new DecimalFormat("#,##0", symbols);
        format.setGroupingUsed(true);
        format.setMinimumFractionDigits(0);
        format.setMaximumFractionDigits(maxFractionDigits);
        format.setRoundingMode(RoundingMode.HALF_UP);
        return format;
    }
}
