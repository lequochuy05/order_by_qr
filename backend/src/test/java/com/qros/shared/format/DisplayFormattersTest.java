package com.qros.shared.format;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class DisplayFormattersTest {

    @Test
    void formatDateFormatsLocalDateLocalDateTimeAndInstantInHoChiMinhTimezone() {
        assertThat(DisplayFormatters.formatDate(LocalDate.of(2026, 12, 1))).isEqualTo("01/12/2026");
        assertThat(DisplayFormatters.formatDate(LocalDateTime.of(2026, 5, 9, 10, 0)))
                .isEqualTo("09/05/2026");
        // 2026-11-30T18:30:00Z is 2026-12-01 01:30:00 in Asia/Ho_Chi_Minh (+07:00)
        assertThat(DisplayFormatters.formatDate(Instant.parse("2026-11-30T18:30:00Z")))
                .isEqualTo("01/12/2026");
        assertThat(DisplayFormatters.formatDate((LocalDate) null)).isEmpty();
        assertThat(DisplayFormatters.formatDate((Instant) null)).isEmpty();
    }

    @Test
    void formatTimeFormats24HourClockWithOptionalSeconds() {
        assertThat(DisplayFormatters.formatTime(LocalTime.of(8, 5, 9))).isEqualTo("08:05");
        assertThat(DisplayFormatters.formatTime(LocalTime.of(8, 5, 9), true)).isEqualTo("08:05:09");
        assertThat(DisplayFormatters.formatTime(LocalTime.of(0, 0, 5))).isEqualTo("00:00");
        assertThat(DisplayFormatters.formatTime(Instant.parse("2026-12-01T10:30:45Z")))
                .isEqualTo("17:30");
        assertThat(DisplayFormatters.formatTime(Instant.parse("2026-12-01T10:30:45Z"), true))
                .isEqualTo("17:30:45");
        assertThat(DisplayFormatters.formatTime((LocalTime) null)).isEmpty();
    }

    @Test
    void formatDateTimeFormatsHoChiMinhDateTime() {
        assertThat(DisplayFormatters.formatDateTime(LocalDateTime.of(2026, 12, 1, 17, 30, 9)))
                .isEqualTo("01/12/2026 17:30");
        assertThat(DisplayFormatters.formatDateTime(LocalDateTime.of(2026, 12, 1, 17, 30, 9), true))
                .isEqualTo("01/12/2026 17:30:09");
        assertThat(DisplayFormatters.formatDateTime(Instant.parse("2026-12-01T10:30:00Z")))
                .isEqualTo("01/12/2026 17:30");
        assertThat(DisplayFormatters.formatDateTime((LocalDateTime) null)).isEmpty();
    }

    @Test
    void formatCurrencyUsesViVnGroupingAndVndSuffixWithoutDongSymbol() {
        assertThat(DisplayFormatters.formatCurrency(new BigDecimal("150000"))).isEqualTo("150.000 VND");
        assertThat(DisplayFormatters.formatCurrency(new BigDecimal("1234567.60")))
                .isEqualTo("1.234.568 VND");
        assertThat(DisplayFormatters.formatCurrency(BigDecimal.ZERO)).isEqualTo("0 VND");
        assertThat(DisplayFormatters.formatCurrency(new BigDecimal("-0.20"))).isEqualTo("0 VND");
        assertThat(DisplayFormatters.formatCurrency(new BigDecimal("-20000"))).isEqualTo("-20.000 VND");
        assertThat(DisplayFormatters.formatCurrency((BigDecimal) null)).isEqualTo("0 VND");
        assertThat(DisplayFormatters.formatCurrency(55000L)).isEqualTo("55.000 VND");
    }

    @Test
    void formatNumberUsesViVnSeparatorsAndStripsTrailingZeros() {
        assertThat(DisplayFormatters.formatNumber(1250000L)).isEqualTo("1.250.000");
        assertThat(DisplayFormatters.formatNumber(new BigDecimal("1500.250"))).isEqualTo("1.500,25");
        assertThat(DisplayFormatters.formatNumber(new BigDecimal("0.500"))).isEqualTo("0,5");
        assertThat(DisplayFormatters.formatNumber(new BigDecimal("0.001"))).isEqualTo("0,001");
        assertThat(DisplayFormatters.formatNumber(new BigDecimal("10.000"))).isEqualTo("10");
        assertThat(DisplayFormatters.formatNumber(new BigDecimal("1.23456"))).isEqualTo("1,235");
        assertThat(DisplayFormatters.formatNumber(Double.valueOf(1.0), 1)).isEqualTo("1");
        assertThat(DisplayFormatters.formatNumber(Double.valueOf(1.5), 1)).isEqualTo("1,5");
        assertThat(DisplayFormatters.formatNumber((BigDecimal) null)).isEqualTo("0");
        assertThat(DisplayFormatters.formatNumber(Double.NaN)).isEqualTo("0");
    }

    @Test
    void formatPercentUsesViVnCommaAndMaxOneDecimalDigit() {
        assertThat(DisplayFormatters.formatPercent(12.5)).isEqualTo("12,5%");
        assertThat(DisplayFormatters.formatPercent(50.0)).isEqualTo("50%");
        assertThat(DisplayFormatters.formatPercent(12.56)).isEqualTo("12,6%");
        assertThat(DisplayFormatters.formatPercent(18.54, true)).isEqualTo("+18,5%");
        assertThat(DisplayFormatters.formatPercent(-12.3, true)).isEqualTo("-12,3%");
        assertThat(DisplayFormatters.formatPercent(0.0, true)).isEqualTo("0%");
        assertThat(DisplayFormatters.formatPercent(-0.01, true)).isEqualTo("0%");
        assertThat(DisplayFormatters.formatPercent((Double) null)).isEqualTo("0%");
        assertThat(DisplayFormatters.formatPercent(12)).isEqualTo("12%");
    }
}
