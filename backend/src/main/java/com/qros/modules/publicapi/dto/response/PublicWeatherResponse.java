package com.qros.modules.publicapi.dto.response;

public record PublicWeatherResponse(
        int temperature, int apparentTemperature, int weatherCode, int isDay, double precipitation, double windSpeed) {}
