package com.qros.modules.settings.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.qros.modules.settings.dto.request.SystemSettingsUpdateRequest;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class SystemSettingsUpdateRequestTest {

    private final Validator validator =
            Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void acceptsOvernightHoursAndIsoCurrency() {
        SystemSettingsUpdateRequest request =
                request("VND", "https://example.com/logo.png", "0901 234 567", LocalTime.of(18, 0), LocalTime.of(2, 0));

        assertThat(validator.validate(request)).isEmpty();
    }

    @Test
    void rejectsUnsafeLogoUrlAndInvalidCurrency() {
        SystemSettingsUpdateRequest request =
                request("VNĐ!", "javascript:alert(1)", "0901234567", LocalTime.of(8, 0), LocalTime.of(22, 0));

        assertThat(validator.validate(request))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("currency", "logoUrl");
    }

    @Test
    void rejectsEqualOpeningAndClosingTimes() {
        SystemSettingsUpdateRequest request = request("USD", null, null, LocalTime.of(8, 0), LocalTime.of(8, 0));

        assertThat(validator.validate(request))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("validTimeRange");
    }

    @Test
    void acceptsValidWeatherCoordinatesAndDisabledNullCoordinates() {
        SystemSettingsUpdateRequest disabledNull =
                request("VND", null, null, LocalTime.of(8, 0), LocalTime.of(22, 0), false, null, null, null);
        assertThat(validator.validate(disabledNull)).isEmpty();

        SystemSettingsUpdateRequest enabledValid = request(
                "VND",
                null,
                null,
                LocalTime.of(8, 0),
                LocalTime.of(22, 0),
                true,
                "Đà Nẵng",
                new BigDecimal("16.054400"),
                new BigDecimal("108.202200"));
        assertThat(validator.validate(enabledValid)).isEmpty();
    }

    @Test
    void rejectsIncompleteOrOutOfRangeWeatherSettings() {
        SystemSettingsUpdateRequest missingWhenEnabled =
                request("VND", null, null, LocalTime.of(8, 0), LocalTime.of(22, 0), true, null, null, null);
        assertThat(validator.validate(missingWhenEnabled))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("weatherCoordinatesRequiredWhenEnabled");

        SystemSettingsUpdateRequest halfSet = request(
                "VND",
                null,
                null,
                LocalTime.of(8, 0),
                LocalTime.of(22, 0),
                false,
                null,
                new BigDecimal("16.054400"),
                null);
        assertThat(validator.validate(halfSet))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("validWeatherCoordinates");

        SystemSettingsUpdateRequest outOfRange = request(
                "VND",
                null,
                null,
                LocalTime.of(8, 0),
                LocalTime.of(22, 0),
                true,
                "Bad",
                new BigDecimal("95.000000"),
                new BigDecimal("-181.000000"));
        assertThat(validator.validate(outOfRange))
                .extracting(violation -> violation.getPropertyPath().toString())
                .contains("weatherLatitude", "weatherLongitude");
    }

    private SystemSettingsUpdateRequest request(
            String currency, String logoUrl, String phone, LocalTime openingTime, LocalTime closingTime) {
        return request(currency, logoUrl, phone, openingTime, closingTime, false, null, null, null);
    }

    private SystemSettingsUpdateRequest request(
            String currency,
            String logoUrl,
            String phone,
            LocalTime openingTime,
            LocalTime closingTime,
            boolean showWeatherWidget,
            String weatherLocationName,
            BigDecimal weatherLatitude,
            BigDecimal weatherLongitude) {
        return new SystemSettingsUpdateRequest(
                "QROS Restaurant",
                phone,
                "contact@example.com",
                "123 Main Street",
                logoUrl,
                null,
                null,
                openingTime,
                closingTime,
                currency,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                true,
                false,
                true,
                true,
                20,
                false,
                20,
                false,
                true,
                true,
                showWeatherWidget,
                weatherLocationName,
                weatherLatitude,
                weatherLongitude,
                "HÓA ĐƠN THANH TOÁN",
                "CẢM ƠN QUÝ KHÁCH",
                "80",
                true,
                true,
                true,
                true,
                true,
                true,
                false,
                0L);
    }
}
