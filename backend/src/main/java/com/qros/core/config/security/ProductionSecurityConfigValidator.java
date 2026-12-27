package com.qros.core.config.security;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.JwtProperties;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
public class ProductionSecurityConfigValidator implements InitializingBean {

    private static final int MIN_ORIGIN_VERIFY_SECRET_LENGTH = 32;

    private final JwtProperties jwtProperties;
    private final AppProperties appProperties;
    private final Environment environment;

    @Override
    public void afterPropertiesSet() {
        if (!environment.acceptsProfiles(Profiles.of("prod"))) {
            return;
        }
        if (!jwtProperties.isRefreshCookieSecure()) {
            throw new IllegalStateException("security.jwt.refresh-cookie-secure must be true in prod profile");
        }

        AppProperties.Security security = appProperties.getSecurity();
        String originSecret = security.getOriginVerifySecret();
        if (StringUtils.hasText(originSecret)) {
            String trimmed = originSecret.trim();
            String lower = trimmed.toLowerCase(Locale.ROOT);
            if (trimmed.length() < MIN_ORIGIN_VERIFY_SECRET_LENGTH
                    || lower.contains("replace-with")
                    || lower.contains("changeme")
                    || lower.contains("your-")) {
                throw new IllegalStateException(
                        "app.security.origin-verify-secret must be at least 32 characters and not a placeholder in prod profile");
            }
        }

        if (security.isTrustCloudflareHeader() && !StringUtils.hasText(originSecret)) {
            throw new IllegalStateException(
                    "app.security.origin-verify-secret is required when app.security.trust-cloudflare-header is enabled in prod profile");
        }

        if (security.getTrustedProxyHops() < 0) {
            throw new IllegalStateException("app.security.trusted-proxy-hops must not be negative");
        }

        if (security.getTrustedProxyHops() > 0 && !StringUtils.hasText(originSecret)) {
            throw new IllegalStateException(
                    "app.security.origin-verify-secret is required when app.security.trusted-proxy-hops is greater than 0 in prod profile");
        }
    }
}
