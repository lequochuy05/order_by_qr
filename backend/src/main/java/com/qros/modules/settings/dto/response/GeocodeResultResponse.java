package com.qros.modules.settings.dto.response;

import java.math.BigDecimal;

public record GeocodeResultResponse(
        String displayName, String locationName, BigDecimal latitude, BigDecimal longitude) {}
