package com.qros.modules.publicapi.controller;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.modules.publicapi.service.PublicWeatherService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiRoutes.PUBLIC)
@RequiredArgsConstructor
public class PublicWeatherController {

    private static final CacheControl WEATHER_CACHE_CONTROL =
            CacheControl.maxAge(Duration.ofMinutes(5)).cachePublic();

    private final PublicWeatherService publicWeatherService;

    @GetMapping("/weather")
    public ResponseEntity<ApiResponse<PublicWeatherResponse>> getCurrentWeather() {
        ApiResponse<PublicWeatherResponse> body = publicWeatherService
                .getCurrentWeather()
                .map(ApiResponse::success)
                .orElseGet(() -> ApiResponse.success(null));
        return ResponseEntity.ok().cacheControl(WEATHER_CACHE_CONTROL).body(body);
    }
}
