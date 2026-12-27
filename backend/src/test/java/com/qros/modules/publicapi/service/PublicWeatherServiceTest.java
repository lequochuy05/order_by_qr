package com.qros.modules.publicapi.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.modules.settings.model.SystemSettings;
import com.qros.modules.settings.service.SystemSettingsService;
import com.qros.shared.config.AppProperties;
import com.qros.shared.event.DomainEvents.SettingsChangeEvent;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import tools.jackson.databind.ObjectMapper;

class PublicWeatherServiceTest {

    @SuppressWarnings("unchecked")
    @Test
    void cachesWeatherResponseForConfiguredTtlAndServesStaleOnFailure() throws Exception {
        AppProperties properties = new AppProperties();
        properties.getWeather().setEnabled(true);
        properties.getWeather().setCacheMinutes(30);

        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        when(settingsService.getSettingsEntity())
                .thenReturn(weatherSettings(true, new BigDecimal("16.054400"), new BigDecimal("108.202200")));

        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> okResponse = okWeatherResponse(29.6, 32.1);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(okResponse)
                .thenThrow(new IOException("timeout"))
                .thenThrow(new IOException("fallback timeout"));

        MutableClock clock = new MutableClock(Instant.parse("2026-12-27T04:00:00Z"));
        PublicWeatherService service =
                new PublicWeatherService(properties, new ObjectMapper(), settingsService, httpClient, clock);

        Optional<PublicWeatherResponse> first = service.getCurrentWeather();
        Optional<PublicWeatherResponse> second = service.getCurrentWeather();

        assertThat(first).isPresent();
        assertThat(first.get().temperature()).isEqualTo(30);
        assertThat(first.get().apparentTemperature()).isEqualTo(32);
        assertThat(second).isEqualTo(first);
        verify(httpClient, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));

        // After 31 minutes, refresh fails on both providers -> returns stale reading for same coordinates and backs off
        clock.advanceSeconds(31 * 60L);
        Optional<PublicWeatherResponse> stale = service.getCurrentWeather();
        assertThat(stale).isEqualTo(first);
        verify(httpClient, times(3)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @SuppressWarnings("unchecked")
    @Test
    void bypassesOldCacheWhenCoordinatesChangeAndClearsOnSettingsChangeEvent() throws Exception {
        AppProperties properties = new AppProperties();
        properties.getWeather().setEnabled(true);
        properties.getWeather().setCacheMinutes(30);

        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        when(settingsService.getSettingsEntity())
                .thenReturn(weatherSettings(true, new BigDecimal("16.054400"), new BigDecimal("108.202200")))
                .thenReturn(weatherSettings(true, new BigDecimal("21.027800"), new BigDecimal("105.834200")))
                .thenReturn(weatherSettings(true, new BigDecimal("21.027800"), new BigDecimal("105.834200")));

        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> firstResponse = okWeatherResponse(30.0, 32.0);
        HttpResponse<String> secondResponse = okWeatherResponse(21.0, 20.0);
        HttpResponse<String> thirdResponse = okWeatherResponse(22.0, 21.0);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(firstResponse)
                .thenReturn(secondResponse)
                .thenReturn(thirdResponse);

        MutableClock clock = new MutableClock(Instant.parse("2026-12-27T04:00:00Z"));
        PublicWeatherService service =
                new PublicWeatherService(properties, new ObjectMapper(), settingsService, httpClient, clock);

        Optional<PublicWeatherResponse> daNang = service.getCurrentWeather();
        Optional<PublicWeatherResponse> haNoi = service.getCurrentWeather();

        assertThat(daNang).isPresent();
        assertThat(daNang.get().temperature()).isEqualTo(30);
        assertThat(haNoi).isPresent();
        assertThat(haNoi.get().temperature()).isEqualTo(21);

        // SettingsChangeEvent clears cache immediately even within TTL
        service.onSettingsChange(mock(SettingsChangeEvent.class));
        Optional<PublicWeatherResponse> haNoiRefreshed = service.getCurrentWeather();
        assertThat(haNoiRefreshed).isPresent();
        assertThat(haNoiRefreshed.get().temperature()).isEqualTo(22);

        ArgumentCaptor<HttpRequest> requestCaptor = ArgumentCaptor.forClass(HttpRequest.class);
        verify(httpClient, times(3)).send(requestCaptor.capture(), any(HttpResponse.BodyHandler.class));
        assertThat(requestCaptor.getAllValues().get(0).uri().toString()).contains("latitude=16.0544");
        assertThat(requestCaptor.getAllValues().get(1).uri().toString()).contains("latitude=21.0278");
    }

    @SuppressWarnings("unchecked")
    @Test
    void doesNotServeStalePayloadFromDifferentCoordinatesOnFailure() throws Exception {
        AppProperties properties = new AppProperties();
        properties.getWeather().setEnabled(true);
        properties.getWeather().setCacheMinutes(30);

        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        when(settingsService.getSettingsEntity())
                .thenReturn(weatherSettings(true, new BigDecimal("16.054400"), new BigDecimal("108.202200")))
                .thenReturn(weatherSettings(true, new BigDecimal("10.823100"), new BigDecimal("106.629700")));

        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> firstResponse = okWeatherResponse(28.0, 30.0);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(firstResponse)
                .thenThrow(new IOException("provider down"))
                .thenThrow(new IOException("fallback down"));

        MutableClock clock = new MutableClock(Instant.parse("2026-12-27T04:00:00Z"));
        PublicWeatherService service =
                new PublicWeatherService(properties, new ObjectMapper(), settingsService, httpClient, clock);

        assertThat(service.getCurrentWeather()).isPresent();
        assertThat(service.getCurrentWeather()).isEmpty();
        verify(httpClient, times(3)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @SuppressWarnings("unchecked")
    @Test
    void fallsBackToMetNorwayWhenPrimaryReturns429() throws Exception {
        AppProperties properties = new AppProperties();
        properties.getWeather().setEnabled(true);
        properties.getWeather().setCacheMinutes(30);

        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        when(settingsService.getSettingsEntity())
                .thenReturn(weatherSettings(true, new BigDecimal("16.054400"), new BigDecimal("108.202200")));

        HttpResponse<String> rateLimited = mock(HttpResponse.class);
        when(rateLimited.statusCode()).thenReturn(429);

        HttpResponse<String> metNorwayOk = mock(HttpResponse.class);
        when(metNorwayOk.statusCode()).thenReturn(200);
        when(metNorwayOk.body())
                .thenReturn(
                        "{\"properties\":{\"timeseries\":[{\"data\":{\"instant\":{\"details\":{\"air_temperature\":19.1,\"wind_speed\":5.6}},\"next_1_hours\":{\"summary\":{\"symbol_code\":\"partlycloudy_night\"},\"details\":{\"precipitation_amount\":0.4}}}}]}}");

        HttpClient httpClient = mock(HttpClient.class);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(rateLimited)
                .thenReturn(metNorwayOk);

        MutableClock clock = new MutableClock(Instant.parse("2026-12-27T12:00:00Z"));
        PublicWeatherService service =
                new PublicWeatherService(properties, new ObjectMapper(), settingsService, httpClient, clock);

        Optional<PublicWeatherResponse> first = service.getCurrentWeather();
        Optional<PublicWeatherResponse> cached = service.getCurrentWeather();

        assertThat(first).isPresent();
        assertThat(first.get().temperature()).isEqualTo(19);
        assertThat(first.get().apparentTemperature()).isEqualTo(19);
        assertThat(first.get().weatherCode()).isEqualTo(2);
        assertThat(first.get().isDay()).isEqualTo(0);
        assertThat(first.get().precipitation()).isEqualTo(0.4);
        assertThat(first.get().windSpeed()).isEqualTo(20.2);
        assertThat(cached).isEqualTo(first);

        ArgumentCaptor<HttpRequest> requestCaptor = ArgumentCaptor.forClass(HttpRequest.class);
        verify(httpClient, times(2)).send(requestCaptor.capture(), any(HttpResponse.BodyHandler.class));
        assertThat(requestCaptor.getAllValues().get(0).uri().toString()).contains("api.open-meteo.com");
        assertThat(requestCaptor.getAllValues().get(1).uri().toString()).contains("api.met.no");
        assertThat(requestCaptor.getAllValues().get(1).uri().toString()).contains("lat=16.0544");
        assertThat(requestCaptor.getAllValues().get(1).uri().toString()).contains("lon=108.2022");
        assertThat(requestCaptor.getAllValues().get(1).headers().firstValue("User-Agent"))
                .contains("QROS/1.0 (https://app.wqros.app)");
    }

    @Test
    void returnsEmptyWhenDisabledOrMissingOrInvalidCoordinates() {
        HttpClient httpClient = mock(HttpClient.class);
        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        when(settingsService.getSettingsEntity())
                .thenReturn(weatherSettings(false, new BigDecimal("16.054400"), new BigDecimal("108.202200")))
                .thenReturn(weatherSettings(true, null, null))
                .thenReturn(weatherSettings(true, new BigDecimal("99.000000"), new BigDecimal("108.000000")));

        AppProperties disabled = new AppProperties();
        disabled.getWeather().setEnabled(false);
        PublicWeatherService disabledService =
                new PublicWeatherService(disabled, new ObjectMapper(), settingsService, httpClient, Clock.systemUTC());
        assertThat(disabledService.getCurrentWeather()).isEmpty();

        AppProperties enabled = new AppProperties();
        enabled.getWeather().setEnabled(true);
        PublicWeatherService service =
                new PublicWeatherService(enabled, new ObjectMapper(), settingsService, httpClient, Clock.systemUTC());
        assertThat(service.getCurrentWeather()).isEmpty(); // showWeatherWidget=false
        assertThat(service.getCurrentWeather()).isEmpty(); // null coordinates
        assertThat(service.getCurrentWeather()).isEmpty(); // out-of-range coordinates

        verifyNoInteractions(httpClient);
    }

    @SuppressWarnings("unchecked")
    private static HttpResponse<String> okWeatherResponse(double temp, double apparent) {
        HttpResponse<String> okResponse = mock(HttpResponse.class);
        when(okResponse.statusCode()).thenReturn(200);
        when(okResponse.body())
                .thenReturn(String.format(
                        java.util.Locale.ROOT,
                        "{\"current\":{\"temperature_2m\":%.1f,\"apparent_temperature\":%.1f,\"weather_code\":1,\"is_day\":1,\"precipitation\":0.0,\"wind_speed_10m\":8.4}}",
                        temp,
                        apparent));
        return okResponse;
    }

    private static SystemSettings weatherSettings(boolean enabled, BigDecimal lat, BigDecimal lon) {
        return SystemSettings.builder()
                .id(1L)
                .showWeatherWidget(enabled)
                .weatherLatitude(lat)
                .weatherLongitude(lon)
                .build();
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
