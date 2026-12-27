package com.qros.modules.publicapi.service;

import com.qros.modules.publicapi.dto.response.PublicWeatherResponse;
import com.qros.modules.settings.model.SystemSettings;
import com.qros.modules.settings.service.SystemSettingsService;
import com.qros.shared.config.AppProperties;
import com.qros.shared.event.DomainEvents.SettingsChangeEvent;
import com.qros.shared.exception.BusinessException;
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
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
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
    private static final String DEFAULT_USER_AGENT = "QROS/1.0 (https://app.wqros.app)";

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final SystemSettingsService systemSettingsService;
    private final HttpClient httpClient;
    private final Clock clock;
    private final AtomicReference<CachedWeather> cache = new AtomicReference<>();

    @Autowired
    public PublicWeatherService(
            AppProperties appProperties, ObjectMapper objectMapper, SystemSettingsService systemSettingsService) {
        this(
                appProperties,
                objectMapper,
                systemSettingsService,
                HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build(),
                Clock.systemUTC());
    }

    PublicWeatherService(
            AppProperties appProperties,
            ObjectMapper objectMapper,
            SystemSettingsService systemSettingsService,
            HttpClient httpClient,
            Clock clock) {
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
        this.systemSettingsService = systemSettingsService;
        this.httpClient = httpClient;
        this.clock = clock;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onSettingsChange(SettingsChangeEvent event) {
        cache.set(null);
    }

    public Optional<PublicWeatherResponse> getCurrentWeather() {
        AppProperties.Weather weather = appProperties.getWeather();
        if (weather == null || !weather.isEnabled()) {
            return Optional.empty();
        }

        SystemSettings settings;
        try {
            settings = systemSettingsService.getSettingsEntity();
        } catch (BusinessException ex) {
            log.warn("Unable to load settings for weather widget: {}", ex.getMessage());
            return Optional.empty();
        }

        if (!Boolean.TRUE.equals(settings.getShowWeatherWidget())
                || settings.getWeatherLatitude() == null
                || settings.getWeatherLongitude() == null) {
            return Optional.empty();
        }

        double lat = settings.getWeatherLatitude().doubleValue();
        double lon = settings.getWeatherLongitude().doubleValue();
        if (!isValidCoordinates(lat, lon)) {
            log.warn("Invalid weather coordinates configured: lat={}, lon={}", lat, lon);
            return Optional.empty();
        }

        String coordKey = String.format(Locale.ROOT, "%.4f,%.4f", lat, lon);
        Instant now = clock.instant();
        CachedWeather current = cache.get();
        if (current != null && coordKey.equals(current.coordKey()) && now.isBefore(current.expiresAt())) {
            return Optional.ofNullable(current.payload());
        }

        synchronized (this) {
            current = cache.get();
            now = clock.instant();
            if (current != null && coordKey.equals(current.coordKey()) && now.isBefore(current.expiresAt())) {
                return Optional.ofNullable(current.payload());
            }

            Optional<PublicWeatherResponse> fetched = fetchFromProvider(weather, lat, lon);
            if (fetched.isPresent()) {
                Duration ttl = Duration.ofMinutes(Math.max(5, weather.getCacheMinutes()));
                cache.set(new CachedWeather(coordKey, fetched.get(), now.plus(ttl)));
                return fetched;
            }

            PublicWeatherResponse stalePayload =
                    (current != null && coordKey.equals(current.coordKey())) ? current.payload() : null;
            cache.set(new CachedWeather(coordKey, stalePayload, now.plus(ERROR_BACKOFF)));
            return Optional.ofNullable(stalePayload);
        }
    }

    private Optional<PublicWeatherResponse> fetchFromProvider(AppProperties.Weather weather, double lat, double lon) {
        Optional<PublicWeatherResponse> primary = fetchFromOpenMeteo(weather, lat, lon);
        if (primary.isPresent()) {
            return primary;
        }
        return fetchFromMetNorway(weather, lat, lon);
    }

    private Optional<PublicWeatherResponse> fetchFromOpenMeteo(AppProperties.Weather weather, double lat, double lon) {
        try {
            String baseUrl = weather.getApiBaseUrl();
            if (baseUrl == null || baseUrl.isBlank()) {
                return Optional.empty();
            }

            URI uri = UriComponentsBuilder.fromUriString(baseUrl)
                    .queryParam("latitude", String.format(Locale.ROOT, "%.4f", lat))
                    .queryParam("longitude", String.format(Locale.ROOT, "%.4f", lon))
                    .queryParam(
                            "current",
                            "temperature_2m,apparent_temperature,weather_code,is_day,precipitation,wind_speed_10m")
                    .queryParam("timezone", "auto")
                    .build()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Accept", "application/json")
                    .header("User-Agent", resolveUserAgent(weather))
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

    private Optional<PublicWeatherResponse> fetchFromMetNorway(AppProperties.Weather weather, double lat, double lon) {
        try {
            String baseUrl = weather.getFallbackApiBaseUrl();
            if (baseUrl == null || baseUrl.isBlank()) {
                return Optional.empty();
            }

            URI uri = UriComponentsBuilder.fromUriString(baseUrl)
                    .queryParam("lat", String.format(Locale.ROOT, "%.4f", lat))
                    .queryParam("lon", String.format(Locale.ROOT, "%.4f", lon))
                    .build()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Accept", "application/json")
                    .header("User-Agent", resolveUserAgent(weather))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Fallback weather provider returned HTTP {}", response.statusCode());
                return Optional.empty();
            }

            JsonNode timeseries =
                    objectMapper.readTree(response.body()).path("properties").path("timeseries");
            if (!timeseries.isArray() || timeseries.isEmpty()) {
                log.warn("Fallback weather provider response missing 'properties.timeseries'");
                return Optional.empty();
            }

            JsonNode data = timeseries.get(0).path("data");
            JsonNode details = data.path("instant").path("details");
            JsonNode tempNode = details.path("air_temperature");
            if (!tempNode.isNumber()) {
                log.warn("Fallback weather provider response missing numeric 'air_temperature'");
                return Optional.empty();
            }

            int temperature = (int) Math.round(tempNode.asDouble());
            double windMs = details.path("wind_speed").asDouble(0.0);
            double windKmh = Math.round(windMs * 3.6 * 10.0) / 10.0;

            JsonNode period = firstPresentNode(data, "next_1_hours", "next_6_hours", "next_12_hours");
            String symbolCode = period.path("summary").path("symbol_code").asText("");
            int weatherCode = mapMetNorwaySymbolToWmoCode(symbolCode);
            int isDay = symbolCode.toLowerCase(Locale.ROOT).endsWith("_night") ? 0 : 1;
            double precipitation =
                    period.path("details").path("precipitation_amount").asDouble(0.0);

            return Optional.of(
                    new PublicWeatherResponse(temperature, temperature, weatherCode, isDay, precipitation, windKmh));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while fetching weather from fallback provider");
            return Optional.empty();
        } catch (Exception e) {
            log.warn("Failed to fetch weather from fallback provider: {}", e.getMessage());
            return Optional.empty();
        }
    }

    private static String resolveUserAgent(AppProperties.Weather weather) {
        String ua = weather.getUserAgent();
        return (ua == null || ua.isBlank()) ? DEFAULT_USER_AGENT : ua;
    }

    private static JsonNode firstPresentNode(JsonNode parent, String... fieldNames) {
        for (String name : fieldNames) {
            JsonNode candidate = parent.path(name);
            if (!candidate.isMissingNode() && candidate.isObject()) {
                return candidate;
            }
        }
        return parent.path(fieldNames[0]);
    }

    static int mapMetNorwaySymbolToWmoCode(String symbolCode) {
        if (symbolCode == null || symbolCode.isBlank()) {
            return 0;
        }
        String normalized = symbolCode
                .toLowerCase(Locale.ROOT)
                .replace("_day", "")
                .replace("_night", "")
                .replace("_polartwilight", "");
        if (normalized.contains("thunder")) {
            return 95;
        }
        if (normalized.contains("fog")) {
            return 45;
        }
        if (normalized.contains("showers")) {
            return 80;
        }
        if (normalized.contains("heavyrain")) {
            return 65;
        }
        if (normalized.contains("lightrain")) {
            return 51;
        }
        if (normalized.contains("rain") || normalized.contains("sleet") || normalized.contains("snow")) {
            return 61;
        }
        if (normalized.equals("cloudy")) {
            return 3;
        }
        if (normalized.equals("partlycloudy") || normalized.equals("fair")) {
            return 2;
        }
        if (normalized.equals("clearsky")) {
            return 0;
        }
        return 0;
    }

    private static boolean isValidCoordinates(double lat, double lon) {
        return Double.isFinite(lat)
                && Double.isFinite(lon)
                && lat >= -90.0
                && lat <= 90.0
                && lon >= -180.0
                && lon <= 180.0;
    }

    private record CachedWeather(String coordKey, PublicWeatherResponse payload, Instant expiresAt) {}
}
