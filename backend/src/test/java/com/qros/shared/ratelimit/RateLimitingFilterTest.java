package com.qros.shared.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import jakarta.servlet.FilterChain;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import tools.jackson.databind.ObjectMapper;

class RateLimitingFilterTest {

    @Test
    void normalizePathDecodesPercentEncodingStripsMatrixParamsAndNormalizesSlashes() {
        assertThat(RateLimitingFilter.normalizePath("/api/v1/public/%61i/chat")).isEqualTo("/api/v1/public/ai/chat");
        assertThat(RateLimitingFilter.normalizePath("/api/v1/public/orders;x=1/"))
                .isEqualTo("/api/v1/public/orders");
        assertThat(RateLimitingFilter.normalizePath("//api/v1//public/orders///"))
                .isEqualTo("/api/v1/public/orders");
        assertThat(RateLimitingFilter.normalizePath("/api/v1/public/ai/chat;jsessionid=abc"))
                .isEqualTo("/api/v1/public/ai/chat");
    }

    @Test
    void enforcesRateLimitAcrossEncodedAndMatrixParameterizedPathsWithUtf8Response() throws Exception {
        RedisRateLimiter rateLimiter = mock(RedisRateLimiter.class);
        ClientAddressResolver resolver = mock(ClientAddressResolver.class);
        when(resolver.resolve(any())).thenReturn("203.0.113.10");

        RateLimitProperties.RateLimitRule rule = new RateLimitProperties.RateLimitRule();
        rule.setScope("public:ai");
        rule.setPath("/api/v1/public/ai/chat");
        rule.setMethod("POST");
        rule.setMaxRequests(10);
        rule.setWindow(Duration.ofMinutes(1));

        RateLimitProperties props = new RateLimitProperties();
        props.setRules(List.of(rule));

        RateLimitingFilter filter = new RateLimitingFilter(rateLimiter, resolver, new ObjectMapper(), props);

        doThrow(new BusinessException(
                        ErrorCode.RATE_LIMIT_EXCEEDED, "Too many requests", Map.of("retryAfterSeconds", 60)))
                .when(rateLimiter)
                .requireAllowed(eq("public:ai"), eq("203.0.113.10"), anyInt(), eq(Duration.ofMinutes(1)));

        for (String path : new String[] {
            "/api/v1/public/ai/chat",
            "/api/v1/public/%61i/chat",
            "/api/v1/public/ai/chat;x=1",
            "/api/v1/public/ai/chat/"
        }) {
            MockHttpServletRequest request = new MockHttpServletRequest("POST", path);
            MockHttpServletResponse response = new MockHttpServletResponse();
            FilterChain chain = mock(FilterChain.class);

            filter.doFilter(request, response, chain);

            verify(chain, never()).doFilter(any(), any());
            assertThat(response.getStatus()).isEqualTo(429);
            assertThat(response.getCharacterEncoding()).isEqualTo("UTF-8");
            assertThat(response.getHeader("Retry-After")).isEqualTo("60");
        }
    }
}
