package com.qros.core.config.security;

import com.qros.shared.config.AppProperties;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.ErrorResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

/**
 * Verifies a shared origin header injected by Cloudflare Transform Rules when
 * {@code app.security.origin-verify-secret} is configured, blocking direct access
 * to the Render origin while keeping internal health probes reachable.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
@RequiredArgsConstructor
@Slf4j
public class OriginVerificationFilter extends OncePerRequestFilter {

    static final String DEFAULT_ORIGIN_VERIFY_HEADER = "X-Origin-Verify";
    private static final String FORBIDDEN_MESSAGE = "Direct origin access is forbidden";

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        AppProperties.Security security = appProperties.getSecurity();
        String expectedSecret = security.getOriginVerifySecret();
        if (!StringUtils.hasText(expectedSecret)) {
            filterChain.doFilter(request, response);
            return;
        }

        if (isExemptPath(request.getRequestURI())) {
            filterChain.doFilter(request, response);
            return;
        }

        String headerName = StringUtils.hasText(security.getOriginVerifyHeader())
                ? security.getOriginVerifyHeader().trim()
                : DEFAULT_ORIGIN_VERIFY_HEADER;
        String providedSecret = request.getHeader(headerName);

        if (isSecretMatch(expectedSecret.trim(), providedSecret)) {
            filterChain.doFilter(request, response);
            return;
        }

        log.warn(
                "Rejected direct origin request without valid {} header: {} {} from {}",
                headerName,
                request.getMethod(),
                request.getRequestURI(),
                request.getRemoteAddr());
        writeForbiddenResponse(response);
    }

    private static boolean isExemptPath(String uri) {
        if (uri == null || uri.isEmpty()) {
            return false;
        }
        return "/actuator/health".equals(uri)
                || "/actuator/health/liveness".equals(uri)
                || "/actuator/health/readiness".equals(uri);
    }

    private static boolean isSecretMatch(String expectedSecret, String providedSecret) {
        if (!StringUtils.hasText(providedSecret)) {
            return false;
        }
        return MessageDigest.isEqual(
                expectedSecret.getBytes(StandardCharsets.UTF_8),
                providedSecret.trim().getBytes(StandardCharsets.UTF_8));
    }

    private void writeForbiddenResponse(HttpServletResponse response) throws IOException {
        ErrorResponse error = ErrorResponse.builder()
                .code(ErrorCode.FORBIDDEN.name())
                .message(FORBIDDEN_MESSAGE)
                .build();
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        objectMapper.writeValue(
                response.getWriter(), ApiResponse.error(HttpServletResponse.SC_FORBIDDEN, FORBIDDEN_MESSAGE, error));
    }
}
