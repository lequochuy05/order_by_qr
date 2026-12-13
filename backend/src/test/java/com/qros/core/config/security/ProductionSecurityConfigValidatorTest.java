package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class ProductionSecurityConfigValidatorTest {

    @Test
    void prodProfileRequiresSecureRefreshCookie() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setRefreshCookieSecure(false);

        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("prod");
        ProductionSecurityConfigValidator validator = new ProductionSecurityConfigValidator(jwtProperties, prodEnv);

        assertThatThrownBy(validator::afterPropertiesSet)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("refresh-cookie-secure");

        jwtProperties.setRefreshCookieSecure(true);
        assertThatCode(validator::afterPropertiesSet).doesNotThrowAnyException();
    }

    @Test
    void devProfileAllowsNonSecureRefreshCookie() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setRefreshCookieSecure(false);

        MockEnvironment devEnv = new MockEnvironment();
        devEnv.setActiveProfiles("dev");
        ProductionSecurityConfigValidator validator = new ProductionSecurityConfigValidator(jwtProperties, devEnv);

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
