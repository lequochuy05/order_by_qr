package com.qros.modules.publicapi.service;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.shared.config.AppProperties;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Fetches restaurant weather from Open-Meteo server-side and caches it in memory
 * so customer browsers never need direct third-party access to api.open-meteo.com.
 */
@Slf4j
@Service
public class PublicWeatherService {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration ERROR_BACKOFF = Duration.ofMinutes(2);

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final Clock clock;
    private final AtomicReference<CachedWeather> cache = new AtomicReference<>();

    @Autowired
    public PublicWeatherService(AppProperties appProperties, ObjectMapper objectMapper) {
        this(
                appProperties,
                objectMapper,
                HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build(),
                Clock.systemUTC());
    }

    PublicWeatherService(AppProperties appProperties, ObjectMapper objectMapper, HttpClient httpClient, Clock clock) {
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
        this.httpClient = httpClient;
        this.clock = clock;
    }

    public Optional<PublicWeatherResponse> getCurrentWeather() {
        AppProperties.Weather weather = appProperties.getWeather();
        if (weather == null || !weather.isEnabled()) {
            return Optional.empty();
        }
        if (!isValidCoordinates(weather.getLat(), weather.getLon())) {
            log.warn("Invalid weather coordinates configured: lat={}, lon={}", weather.getLat(), weather.getLon());
            return Optional.empty();
        }

        Instant now = clock.instant();
        CachedWeather current = cache.get();
        if (current != null && now.isBefore(current.expiresAt())) {
            return Optional.ofNullable(current.payload());
        }

        synchronized (this) {
            current = cache.get();
            now = clock.instant();
            if (current != null && now.isBefore(current.expiresAt())) {
                return Optional.ofNullable(current.payload());
            }

            Optional<PublicWeatherResponse> fetched = fetchFromProvider(weather);
            if (fetched.isPresent()) {
                Duration ttl = Duration.ofMinutes(Math.max(5, weather.getCacheMinutes()));
                cache.set(new CachedWeather(fetched.get(), now.plus(ttl)));
                return fetched;
            }

            PublicWeatherResponse stalePayload = current != null ? current.payload() : null;
            cache.set(new CachedWeather(stalePayload, now.plus(ERROR_BACKOFF)));
            return Optional.ofNullable(stalePayload);
        }
    }

    private Optional<PublicWeatherResponse> fetchFromProvider(AppProperties.Weather weather) {
        try {
            String baseUrl = weather.getApiBaseUrl();
            if (baseUrl == null || baseUrl.isBlank()) {
                return Optional.empty();
            }

            URI uri = UriComponentsBuilder.fromUriString(baseUrl)
                    .queryParam("latitude", String.format(Locale.ROOT, "%.4f", weather.getLat()))
                    .queryParam("longitude", String.format(Locale.ROOT, "%.4f", weather.getLon()))
                    .queryParam(
                            "current",
                            "temperature_2m,apparent_temperature,weather_code,is_day,precipitation,wind_speed_10m")
                    .queryParam("timezone", "auto")
                    .build()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Weather provider returned HTTP {}", response.statusCode());
                return Optional.empty();
            }

            JsonNode currentNode = objectMapper.readTree(response.body()).path("current");
            if (currentNode.isMissingNode() || !currentNode.isObject()) {
                log.warn("Weather provider response missing 'current' object");
                return Optional.empty();
            }

            return Optional.of(new PublicWeatherResponse(
                    (int) Math.round(currentNode.path("temperature_2m").asDouble()),
                    (int) Math.round(currentNode.path("apparent_temperature").asDouble()),
                    currentNode.path("weather_code").asInt(),
                    currentNode.path("is_day").asInt(),
                    currentNode.path("precipitation").asDouble(),
                    currentNode.path("wind_speed_10m").asDouble()));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while fetching weather from provider");
            return Optional.empty();
        } catch (Exception e) {
            log.warn("Failed to fetch weather from provider: {}", e.getMessage());
            return Optional.empty();
        }
    }

    private static boolean isValidCoordinates(double lat, double lon) {
        return Double.isFinite(lat)
                && Double.isFinite(lon)
                && lat >= -90.0
                && lat <= 90.0
                && lon >= -180.0
                && lon <= 180.0;
    }

    private record CachedWeather(PublicWeatherResponse payload, Instant expiresAt) {}
}
