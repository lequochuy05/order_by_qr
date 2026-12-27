package com.qros.modules.publicapi.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.shared.config.AppProperties;
import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class PublicWeatherServiceTest {

    @SuppressWarnings("unchecked")
    @Test
    void cachesWeatherResponseForConfiguredTtlAndServesStaleOnFailure() throws Exception {
        AppProperties properties = new AppProperties();
        properties.getWeather().setEnabled(true);
        properties.getWeather().setLat(15.8468);
        properties.getWeather().setLon(108.1023);
        properties.getWeather().setCacheMinutes(30);

        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> okResponse = mock(HttpResponse.class);
        when(okResponse.statusCode()).thenReturn(200);
        when(okResponse.body())
                .thenReturn(
                        "{\"current\":{\"temperature_2m\":29.6,\"apparent_temperature\":32.1,\"weather_code\":1,\"is_day\":1,\"precipitation\":0.0,\"wind_speed_10m\":8.4}}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(okResponse)
                .thenThrow(new IOException("timeout"));

        MutableClock clock = new MutableClock(Instant.parse("2026-12-27T04:00:00Z"));
        PublicWeatherService service = new PublicWeatherService(properties, new ObjectMapper(), httpClient, clock);

        Optional<PublicWeatherResponse> first = service.getCurrentWeather();
        Optional<PublicWeatherResponse> second = service.getCurrentWeather();

        assertThat(first).isPresent();
        assertThat(first.get().temperature()).isEqualTo(30);
        assertThat(first.get().apparentTemperature()).isEqualTo(32);
        assertThat(second).isEqualTo(first);
        verify(httpClient, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));

        // After 31 minutes, refresh fails -> returns stale reading and backs off
        clock.advanceSeconds(31 * 60L);
        Optional<PublicWeatherResponse> stale = service.getCurrentWeather();
        assertThat(stale).isEqualTo(first);
        verify(httpClient, times(2)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void returnsEmptyWhenDisabledOrInvalidCoordinates() {
        AppProperties disabled = new AppProperties();
        disabled.getWeather().setEnabled(false);
        HttpClient httpClient = mock(HttpClient.class);
        PublicWeatherService disabledService =
                new PublicWeatherService(disabled, new ObjectMapper(), httpClient, Clock.systemUTC());

        assertThat(disabledService.getCurrentWeather()).isEmpty();
        verifyNoInteractions(httpClient);

        AppProperties invalid = new AppProperties();
        invalid.getWeather().setEnabled(true);
        invalid.getWeather().setLat(99.0);
        invalid.getWeather().setLon(108.0);
        PublicWeatherService invalidService =
                new PublicWeatherService(invalid, new ObjectMapper(), httpClient, Clock.systemUTC());

        assertThat(invalidService.getCurrentWeather()).isEmpty();
        verifyNoInteractions(httpClient);
    }

    private static final class MutableClock extends Clock {
        private Instant current;

        private MutableClock(Instant initial) {
            this.current = initial;
        }

        void advanceSeconds(long seconds) {
            this.current = this.current.plusSeconds(seconds);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return current;
        }
    }
}
