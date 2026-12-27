package com.qros.modules.settings.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Customer-facing subset of restaurant settings exposed publicly (SEC-13).
 * Internal operational flags remain exclusive to authenticated {@code GET /api/v1/settings}.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record PublicSettingsResponse(
        String restaurantName,
        String restaurantPhone,
        String restaurantAddress,
        String logoUrl,
        String wifiName,
        LocalTime openingTime,
        LocalTime closingTime,
        Boolean orderingEnabled,
        Boolean maintenanceMode,
        Boolean cashPaymentEnabled,
        Boolean onlinePaymentEnabled,
        Integer paymentQrExpiresInMinutes,
        Boolean showUnavailableItems,
        Boolean showRecommendations,
        Boolean showCombos,
        Boolean showWeatherWidget,
        String billTitle,
        String billFooterMessage,
        String billPaperSize,
        Boolean showWifiOnBill,
        Boolean customerSelfCheckoutEnabled,
        String currency,
        BigDecimal taxPercent,
        BigDecimal serviceChargePercent,
        Boolean aiCustomerAssistantEnabled) {

    public PublicSettingsResponse(
            String restaurantName,
            String restaurantPhone,
            String restaurantAddress,
            String logoUrl,
            String wifiName,
            LocalTime openingTime,
            LocalTime closingTime,
            Boolean orderingEnabled,
            Boolean maintenanceMode,
            Boolean cashPaymentEnabled,
            Boolean onlinePaymentEnabled,
            Integer paymentQrExpiresInMinutes,
            Boolean showUnavailableItems,
            Boolean showRecommendations,
            Boolean showCombos,
            Boolean showWeatherWidget,
            String billTitle,
            String billFooterMessage,
            String billPaperSize,
            Boolean showWifiOnBill,
            Boolean customerSelfCheckoutEnabled,
            String currency,
            BigDecimal taxPercent,
            BigDecimal serviceChargePercent) {
        this(
                restaurantName,
                restaurantPhone,
                restaurantAddress,
                logoUrl,
                wifiName,
                openingTime,
                closingTime,
                orderingEnabled,
                maintenanceMode,
                cashPaymentEnabled,
                onlinePaymentEnabled,
                paymentQrExpiresInMinutes,
                showUnavailableItems,
                showRecommendations,
                showCombos,
                showWeatherWidget,
                billTitle,
                billFooterMessage,
                billPaperSize,
                showWifiOnBill,
                customerSelfCheckoutEnabled,
                currency,
                taxPercent,
                serviceChargePercent,
                Boolean.TRUE);
    }

    public PublicSettingsResponse withAiCustomerAssistantEnabled(boolean enabled) {
        return new PublicSettingsResponse(
                restaurantName,
                restaurantPhone,
                restaurantAddress,
                logoUrl,
                wifiName,
                openingTime,
                closingTime,
                orderingEnabled,
                maintenanceMode,
                cashPaymentEnabled,
                onlinePaymentEnabled,
                paymentQrExpiresInMinutes,
                showUnavailableItems,
                showRecommendations,
                showCombos,
                showWeatherWidget,
                billTitle,
                billFooterMessage,
                billPaperSize,
                showWifiOnBill,
                customerSelfCheckoutEnabled,
                currency,
                taxPercent,
                serviceChargePercent,
                enabled);
    }
}
