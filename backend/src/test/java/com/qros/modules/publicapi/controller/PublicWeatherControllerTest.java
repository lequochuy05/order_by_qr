package com.qros.modules.publicapi.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.modules.publicapi.service.PublicWeatherService;
import com.qros.shared.response.ApiResponse;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

class PublicWeatherControllerTest {

    @Test
    void setsPublicCacheControlWhenWeatherIsAvailable() {
        PublicWeatherService service = mock(PublicWeatherService.class);
        PublicWeatherResponse payload = new PublicWeatherResponse(26, 28, 2, 1, 0.0, 12.5);
        when(service.getCurrentWeather()).thenReturn(Optional.of(payload));

        PublicWeatherController controller = new PublicWeatherController(service);
        ResponseEntity<ApiResponse<PublicWeatherResponse>> response = controller.getCurrentWeather();

        assertThat(response.getHeaders().getFirst(HttpHeaders.CACHE_CONTROL))
                .contains("max-age=300")
                .contains("public");
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getData()).isEqualTo(payload);
    }

    @Test
    void setsNoStoreCacheControlWhenWeatherIsEmpty() {
        PublicWeatherService service = mock(PublicWeatherService.class);
        when(service.getCurrentWeather()).thenReturn(Optional.empty());

        PublicWeatherController controller = new PublicWeatherController(service);
        ResponseEntity<ApiResponse<PublicWeatherResponse>> response = controller.getCurrentWeather();

        assertThat(response.getHeaders().getFirst(HttpHeaders.CACHE_CONTROL)).isEqualTo("no-store");
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getData()).isNull();
    }
}
