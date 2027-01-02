package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.qros.shared.config.AppProperties;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import tools.jackson.databind.ObjectMapper;

class OriginVerificationFilterTest {

    private static final String STRONG_SECRET = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

    @Test
    void passesThroughWhenOriginVerifySecretIsUnset() throws Exception {
        AppProperties properties = new AppProperties();
        OriginVerificationFilter filter = new OriginVerificationFilter(properties, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/public/settings");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        filter.doFilter(request, response, filterChain);

        verify(filterChain).doFilter(request, response);
    }

    @Test
    void rejectsRequestWithoutHeaderWhenSecretIsConfigured() throws Exception {
        AppProperties properties = configuredProperties(STRONG_SECRET, null);
        OriginVerificationFilter filter = new OriginVerificationFilter(properties, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/public/settings");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        filter.doFilter(request, response, filterChain);

        verify(filterChain, never()).doFilter(request, response);
        assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);
        assertThat(response.getContentAsString()).contains("\"code\":\"FORBIDDEN\"");
    }

    @Test
    void rejectsRequestWithWrongSecretHeader() throws Exception {
        AppProperties properties = configuredProperties(STRONG_SECRET, null);
        OriginVerificationFilter filter = new OriginVerificationFilter(properties, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/public/settings");
        request.addHeader("X-Origin-Verify", "wrong-secret-value");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        filter.doFilter(request, response, filterChain);

        verify(filterChain, never()).doFilter(request, response);
        assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);
    }

    @Test
    void allowsRequestWithMatchingSecretAndCustomHeaderName() throws Exception {
        AppProperties properties = configuredProperties(STRONG_SECRET, "X-Custom-Origin-Auth");
        OriginVerificationFilter filter = new OriginVerificationFilter(properties, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/public/settings");
        request.addHeader("X-Custom-Origin-Auth", STRONG_SECRET);
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        filter.doFilter(request, response, filterChain);

        verify(filterChain).doFilter(request, response);
    }

    @Test
    void exemptsHealthProbesButStillGuardsPrometheusAndTraversalPaths() throws Exception {
        AppProperties properties = configuredProperties(STRONG_SECRET, null);
        OriginVerificationFilter filter = new OriginVerificationFilter(properties, new ObjectMapper());

        for (String healthPath :
                new String[] {"/actuator/health", "/actuator/health/liveness", "/actuator/health/readiness"}) {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", healthPath);
            MockHttpServletResponse response = new MockHttpServletResponse();
            FilterChain filterChain = mock(FilterChain.class);

            filter.doFilter(request, response, filterChain);

            verify(filterChain).doFilter(request, response);
        }

        for (String guardedPath : new String[] {
            "/actuator/prometheus",
            "/actuator/health/../api/v1/public/settings",
            "/actuator/health/%2e%2e/api/v1/public/settings",
            "/actuator/health;jsessionid=abc",
            "/actuator/health/extra"
        }) {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", guardedPath);
            MockHttpServletResponse response = new MockHttpServletResponse();
            FilterChain filterChain = mock(FilterChain.class);

            filter.doFilter(request, response, filterChain);

            verify(filterChain, never()).doFilter(request, response);
            assertThat(response.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);
        }
    }

    private static AppProperties configuredProperties(String secret, String headerName) {
        AppProperties properties = new AppProperties();
        properties.getSecurity().setOriginVerifySecret(secret);
        if (headerName != null) {
            properties.getSecurity().setOriginVerifyHeader(headerName);
        }
        return properties;
    }
}
