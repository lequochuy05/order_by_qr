package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class ProductionSecurityConfigValidatorTest {

    private static final String STRONG_ORIGIN_SECRET =
            "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

    @Test
    void prodProfileRequiresSecureRefreshCookie() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setRefreshCookieSecure(false);

        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("prod");
        ProductionSecurityConfigValidator validator =
                new ProductionSecurityConfigValidator(jwtProperties, new AppProperties(), prodEnv);

        assertThatThrownBy(validator::afterPropertiesSet)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("refresh-cookie-secure");

        jwtProperties.setRefreshCookieSecure(true);
        assertThatCode(validator::afterPropertiesSet).doesNotThrowAnyException();
    }

    @Test
    void prodProfileRequiresOriginVerifySecretWhenTrustingCloudflareHeaderOrProxyHops() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setRefreshCookieSecure(true);
        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("prod");

        AppProperties cfWithoutSecret = new AppProperties();
        cfWithoutSecret.getSecurity().setTrustCloudflareHeader(true);
        assertThatThrownBy(() -> new ProductionSecurityConfigValidator(jwtProperties, cfWithoutSecret, prodEnv)
                        .afterPropertiesSet())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("trust-cloudflare-header");

        AppProperties hopsWithoutSecret = new AppProperties();
        hopsWithoutSecret.getSecurity().setTrustedProxyHops(1);
        assertThatThrownBy(() -> new ProductionSecurityConfigValidator(jwtProperties, hopsWithoutSecret, prodEnv)
                        .afterPropertiesSet())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("trusted-proxy-hops");

        AppProperties negativeHops = new AppProperties();
        negativeHops.getSecurity().setTrustedProxyHops(-1);
        assertThatThrownBy(() -> new ProductionSecurityConfigValidator(jwtProperties, negativeHops, prodEnv)
                        .afterPropertiesSet())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("must not be negative");

        AppProperties shortSecret = new AppProperties();
        shortSecret.getSecurity().setOriginVerifySecret("too-short-secret");
        assertThatThrownBy(() ->
                        new ProductionSecurityConfigValidator(jwtProperties, shortSecret, prodEnv).afterPropertiesSet())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 characters");

        AppProperties placeholderSecret = new AppProperties();
        placeholderSecret
                .getSecurity()
                .setOriginVerifySecret("replace-with-64-char-hex-secret-generated-by-openssl-rand-hex-32");
        assertThatThrownBy(() -> new ProductionSecurityConfigValidator(jwtProperties, placeholderSecret, prodEnv)
                        .afterPropertiesSet())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("placeholder");

        AppProperties validConfig = new AppProperties();
        validConfig.getSecurity().setTrustCloudflareHeader(true);
        validConfig.getSecurity().setTrustedProxyHops(1);
        validConfig.getSecurity().setOriginVerifySecret(STRONG_ORIGIN_SECRET);
        assertThatCode(() ->
                        new ProductionSecurityConfigValidator(jwtProperties, validConfig, prodEnv).afterPropertiesSet())
                .doesNotThrowAnyException();
    }

    @Test
    void devProfileAllowsNonSecureRefreshCookieAndCloudflareHeaderWithoutSecret() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setRefreshCookieSecure(false);
        AppProperties appProperties = new AppProperties();
        appProperties.getSecurity().setTrustCloudflareHeader(true);

        MockEnvironment devEnv = new MockEnvironment();
        devEnv.setActiveProfiles("dev");
        ProductionSecurityConfigValidator validator =
                new ProductionSecurityConfigValidator(jwtProperties, appProperties, devEnv);

        assertThatCode(validator::afterPropertiesSet).doesNotThrowAnyException();
    }

    @Test
    void jwtServiceRejectsPlaceholderAndShortSecrets() {
        JwtProperties placeholder = new JwtProperties();
        placeholder.setSecret("replace-with-64-char-hex-secret-generated-by-openssl-rand-hex-32");
        assertThatThrownBy(() -> new JwtService(placeholder))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("placeholder");

        JwtProperties shortSecret = new JwtProperties();
        shortSecret.setSecret("too-short-secret");
        assertThatThrownBy(() -> new JwtService(shortSecret))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }
}
