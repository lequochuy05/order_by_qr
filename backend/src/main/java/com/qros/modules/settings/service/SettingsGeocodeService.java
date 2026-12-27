package com.qros.modules.settings.service;

import com.qros.modules.settings.dto.response.GeocodeResultResponse;
import com.qros.shared.config.AppProperties;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Proxies restaurant address geocoding server-side via Photon (primary, supports Vietnamese street
 * addresses) and Open-Meteo Geocoding (fallback) so admin browsers never need third-party
 * geocoding origins in CSP connect-src.
 */
@Slf4j
@Service
public class SettingsGeocodeService {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(5);
    private static final String USER_AGENT = "QROS-Restaurant-Admin/1.4";
    private static final String VIETNAM_BBOX = "102.1,8.1,109.5,23.4";
    private static final int MAX_RESULTS = 5;

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Autowired
    public SettingsGeocodeService(AppProperties appProperties, ObjectMapper objectMapper) {
        this(
                appProperties,
                objectMapper,
                HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
    }

    SettingsGeocodeService(AppProperties appProperties, ObjectMapper objectMapper, HttpClient httpClient) {
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;
        this.httpClient = httpClient;
    }

    public List<GeocodeResultResponse> search(String rawQuery) {
        if (rawQuery == null) {
            return List.of();
        }
        String query = rawQuery.trim();
        if (query.length() < 2) {
            return List.of();
        }
        if (query.length() > 200) {
            query = query.substring(0, 200);
        }

        AppProperties.Weather weather = appProperties.getWeather();
        if (weather == null) {
            return List.of();
        }

        List<GeocodeResultResponse> primaryResults = searchPhoton(weather.getGeocodeBaseUrl(), query);
        if (!primaryResults.isEmpty()) {
            return primaryResults;
        }

        return searchOpenMeteo(weather.getGeocodeFallbackBaseUrl(), query);
    }

    private List<GeocodeResultResponse> searchPhoton(String baseUrl, String query) {
        if (baseUrl == null || baseUrl.isBlank()) {
            return List.of();
        }
        try {
            URI uri = UriComponentsBuilder.fromUriString(baseUrl)
                    .queryParam("q", query)
                    .queryParam("limit", MAX_RESULTS)
                    .queryParam("bbox", VIETNAM_BBOX)
                    .build()
                    .encode()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Accept", "application/json")
                    .header("User-Agent", USER_AGENT)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Photon geocoding returned HTTP {}", response.statusCode());
                return List.of();
            }

            JsonNode features = objectMapper.readTree(response.body()).path("features");
            if (!features.isArray()) {
                return List.of();
            }

            List<GeocodeResultResponse> results = new ArrayList<>();
            for (JsonNode feature : features) {
                JsonNode coords = feature.path("geometry").path("coordinates");
                if (!coords.isArray() || coords.size() < 2) {
                    continue;
                }
                double lon = coords.get(0).asDouble(Double.NaN);
                double lat = coords.get(1).asDouble(Double.NaN);
                if (!isValidCoordinates(lat, lon)) {
                    continue;
                }

                JsonNode props = feature.path("properties");
                String displayName = buildPhotonDisplayName(props, query);
                String locationName = firstNonBlank(
                        textOf(props, "city"),
                        textOf(props, "state"),
                        textOf(props, "district"),
                        textOf(props, "name"),
                        query);
                results.add(new GeocodeResultResponse(displayName, locationName, scaleCoord(lat), scaleCoord(lon)));
                if (results.size() >= MAX_RESULTS) {
                    break;
                }
            }
            return results;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while querying Photon geocoding");
            return List.of();
        } catch (Exception e) {
            log.warn("Photon geocoding failed: {}", e.getMessage());
            return List.of();
        }
    }

    private List<GeocodeResultResponse> searchOpenMeteo(String baseUrl, String query) {
        if (baseUrl == null || baseUrl.isBlank()) {
            return List.of();
        }
        try {
            URI uri = UriComponentsBuilder.fromUriString(baseUrl)
                    .queryParam("name", query)
                    .queryParam("count", MAX_RESULTS)
                    .queryParam("language", "vi")
                    .queryParam("countryCode", "VN")
                    .build()
                    .encode()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Accept", "application/json")
                    .header("User-Agent", USER_AGENT)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Open-Meteo geocoding returned HTTP {}", response.statusCode());
                return List.of();
            }

            JsonNode items = objectMapper.readTree(response.body()).path("results");
            if (!items.isArray()) {
                return List.of();
            }

            List<GeocodeResultResponse> results = new ArrayList<>();
            for (JsonNode item : items) {
                double lat = item.path("latitude").asDouble(Double.NaN);
                double lon = item.path("longitude").asDouble(Double.NaN);
                if (!isValidCoordinates(lat, lon)) {
                    continue;
                }

                String name = textOf(item, "name");
                String admin1 = textOf(item, "admin1");
                String country = textOf(item, "country");
                Set<String> parts = new LinkedHashSet<>();
                addIfPresent(parts, name);
                addIfPresent(parts, admin1);
                addIfPresent(parts, country);

                String displayName = parts.isEmpty() ? query : String.join(", ", parts);
                String locationName = firstNonBlank(name, admin1, query);
                results.add(new GeocodeResultResponse(displayName, locationName, scaleCoord(lat), scaleCoord(lon)));
                if (results.size() >= MAX_RESULTS) {
                    break;
                }
            }
            return results;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while querying Open-Meteo geocoding");
            return List.of();
        } catch (Exception e) {
            log.warn("Open-Meteo geocoding failed: {}", e.getMessage());
            return List.of();
        }
    }

    private static String buildPhotonDisplayName(JsonNode props, String fallback) {
        String name = textOf(props, "name");
        String houseNumber = textOf(props, "housenumber");
        String street = textOf(props, "street");
        String streetLine = null;
        if (houseNumber != null && street != null) {
            streetLine = houseNumber + " " + street;
        } else if (street != null) {
            streetLine = street;
        } else if (houseNumber != null) {
            streetLine = houseNumber;
        }

        Set<String> parts = new LinkedHashSet<>();
        addIfPresent(parts, name);
        addIfPresent(parts, streetLine);
        addIfPresent(parts, textOf(props, "district"));
        addIfPresent(parts, textOf(props, "city"));
        addIfPresent(parts, textOf(props, "state"));
        addIfPresent(parts, textOf(props, "country"));
        return parts.isEmpty() ? fallback : String.join(", ", parts);
    }

    private static void addIfPresent(Set<String> parts, String value) {
        if (value != null && !value.isBlank()) {
            parts.add(value.trim());
        }
    }

    private static String textOf(JsonNode node, String field) {
        JsonNode child = node.path(field);
        if (child.isMissingNode() || child.isNull()) {
            return null;
        }
        String text = child.asString("").trim();
        return text.isEmpty() ? null : text;
    }

    private static String firstNonBlank(String... candidates) {
        for (String candidate : candidates) {
            if (candidate != null && !candidate.isBlank()) {
                return candidate.trim();
            }
        }
        return "";
    }

    private static BigDecimal scaleCoord(double value) {
        return BigDecimal.valueOf(value).setScale(6, RoundingMode.HALF_UP);
    }

    private static boolean isValidCoordinates(double lat, double lon) {
        return Double.isFinite(lat)
                && Double.isFinite(lon)
                && lat >= -90.0
                && lat <= 90.0
                && lon >= -180.0
                && lon <= 180.0;
    }
}
