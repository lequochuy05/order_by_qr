package com.qros.modules.settings.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.settings.dto.response.GeocodeResultResponse;
import com.qros.shared.config.AppProperties;
import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class SettingsGeocodeServiceTest {

    @SuppressWarnings("unchecked")
    @Test
    void parsesPhotonGeoJsonFeatureWithCorrectLatLonOrder() throws Exception {
        AppProperties properties = new AppProperties();
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> okResponse = mock(HttpResponse.class);
        when(okResponse.statusCode()).thenReturn(200);
        when(okResponse.body())
                .thenReturn(
                        "{\"type\":\"FeatureCollection\",\"features\":[{\"properties\":{\"name\":\"Cà Phê Long\",\"housenumber\":\"123\",\"street\":\"Lê Lợi\",\"district\":\"Hải Châu\",\"city\":\"Đà Nẵng\",\"country\":\"Việt Nam\"},\"geometry\":{\"type\":\"Point\",\"coordinates\":[108.219974,16.0749597]}}]}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(okResponse);

        SettingsGeocodeService service = new SettingsGeocodeService(properties, new ObjectMapper(), httpClient);
        List<GeocodeResultResponse> results = service.search("123 Lê Lợi, Đà Nẵng");

        assertThat(results).hasSize(1);
        GeocodeResultResponse first = results.getFirst();
        assertThat(first.displayName()).contains("Cà Phê Long", "123 Lê Lợi", "Hải Châu", "Đà Nẵng");
        assertThat(first.locationName()).isEqualTo("Đà Nẵng");
        assertThat(first.latitude()).isEqualByComparingTo("16.074960");
        assertThat(first.longitude()).isEqualByComparingTo("108.219974");
    }

    @SuppressWarnings("unchecked")
    @Test
    void fallsBackToOpenMeteoWhenPhotonFailsOrReturnsEmpty() throws Exception {
        AppProperties properties = new AppProperties();
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> fallbackResponse = mock(HttpResponse.class);
        when(fallbackResponse.statusCode()).thenReturn(200);
        when(fallbackResponse.body())
                .thenReturn(
                        "{\"results\":[{\"name\":\"Đà Nẵng\",\"latitude\":16.06778,\"longitude\":108.22083,\"admin1\":\"Đà Nẵng\",\"country\":\"Việt Nam\"}]}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenThrow(new IOException("photon down"))
                .thenReturn(fallbackResponse);

        SettingsGeocodeService service = new SettingsGeocodeService(properties, new ObjectMapper(), httpClient);
        List<GeocodeResultResponse> results = service.search("Đà Nẵng");

        assertThat(results).hasSize(1);
        assertThat(results.getFirst().displayName()).isEqualTo("Đà Nẵng, Việt Nam");
        assertThat(results.getFirst().locationName()).isEqualTo("Đà Nẵng");
        assertThat(results.getFirst().latitude()).isEqualByComparingTo("16.067780");
        assertThat(results.getFirst().longitude()).isEqualByComparingTo("108.220830");
    }

    @SuppressWarnings("unchecked")
    @Test
    void returnsEmptyListForShortQueryOrWhenBothProvidersFail() throws Exception {
        AppProperties properties = new AppProperties();
        HttpClient httpClient = mock(HttpClient.class);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenThrow(new IOException("offline"));

        SettingsGeocodeService service = new SettingsGeocodeService(properties, new ObjectMapper(), httpClient);
        assertThat(service.search("a")).isEmpty();
        assertThat(service.search("   ")).isEmpty();
        assertThat(service.search("Hà Nội")).isEmpty();
    }
}
