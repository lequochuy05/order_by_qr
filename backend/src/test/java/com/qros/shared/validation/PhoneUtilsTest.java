package com.qros.shared.validation;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class PhoneUtilsTest {

    @Test
    void acceptsAndCanonicalizesAllVietnamesePhoneFormats() {
        assertThat(PhoneUtils.isValidVnPhone("0901234567")).isTrue();
        assertThat(PhoneUtils.isValidVnPhone("84901234567")).isTrue();
        assertThat(PhoneUtils.isValidVnPhone("+84901234567")).isTrue();
        assertThat(PhoneUtils.isValidVnPhone(" 0901 234 567 ")).isTrue();
        assertThat(PhoneUtils.isValidVnPhone("12345")).isFalse();
        assertThat(PhoneUtils.isValidVnPhone("0901234567 abc")).isFalse();

        assertThat(PhoneUtils.normalizeVnPhone("0901234567")).isEqualTo("0901234567");
        assertThat(PhoneUtils.normalizeVnPhone("84901234567")).isEqualTo("0901234567");
        assertThat(PhoneUtils.normalizeVnPhone("+84901234567")).isEqualTo("0901234567");
        assertThat(PhoneUtils.normalizeVnPhone(" +84 901.234.567 ")).isEqualTo("0901234567");
        assertThat(PhoneUtils.normalizeVnPhone(null)).isNull();
        assertThat(PhoneUtils.normalizeVnPhone("   ")).isEmpty();
    }

    @Test
    void convertsToE164AndHumanReadableDisplayFormat() {
        assertThat(PhoneUtils.toE164("0901234567")).isEqualTo("+84901234567");
        assertThat(PhoneUtils.toE164("84901234567")).isEqualTo("+84901234567");
        assertThat(PhoneUtils.toE164("+84901234567")).isEqualTo("+84901234567");

        assertThat(PhoneUtils.formatDisplay("0901234567")).isEqualTo("0901 234 567");
        assertThat(PhoneUtils.formatDisplay("+84901234567")).isEqualTo("0901 234 567");
        assertThat(PhoneUtils.formatDisplay(null)).isEmpty();
    }
}
