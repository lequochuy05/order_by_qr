package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.qros.shared.config.AppProperties;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.validation.MaxUtf8Bytes;
import com.qros.shared.validation.MaxUtf8BytesValidator;
import java.lang.annotation.Annotation;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class AuthHardeningRegressionTest {

    @Test
    void maxUtf8BytesValidatorRejectsMultibytePasswordExceeding72Bytes() {
        MaxUtf8BytesValidator validator = new MaxUtf8BytesValidator();
        validator.initialize(new MaxUtf8Bytes() {
            @Override
            public int value() {
                return 72;
            }

            @Override
            public String message() {
                return "too many bytes";
            }

            @Override
            public Class<?>[] groups() {
                return new Class[0];
            }

            @Override
            public Class<? extends jakarta.validation.Payload>[] payload() {
                return new Class[0];
            }

            @Override
            public Class<? extends Annotation> annotationType() {
                return MaxUtf8Bytes.class;
            }
        });

        // 25 Vietnamese 3-byte characters = 75 UTF-8 bytes (> 72), even though String.length() == 25
        String multibyte75Bytes = "ệ".repeat(25);
        assertThat(multibyte75Bytes.length()).isEqualTo(25);
        assertThat(validator.isValid(multibyte75Bytes, null)).isFalse();
        assertThat(validator.isValid("A".repeat(72), null)).isTrue();
    }

    @Test
    void clientAddressResolverIgnoresSpoofedForwardedHeaderFromPublicIpAndTrustsCgnatProxy() {
        AppProperties props = new AppProperties();
        props.getSecurity().setTrustProxyHeaders(true);
        ClientAddressResolver resolver = new ClientAddressResolver(props);

        MockHttpServletRequest spoofed = new MockHttpServletRequest();
        spoofed.setRemoteAddr("198.51.100.25");
        spoofed.addHeader("X-Forwarded-For", "1.2.3.4");
        assertThat(resolver.resolve(spoofed)).isEqualTo("198.51.100.25");

        MockHttpServletRequest behindRenderProxy = new MockHttpServletRequest();
        behindRenderProxy.setRemoteAddr("100.64.12.8");
        behindRenderProxy.addHeader("X-Forwarded-For", "203.0.113.99, 100.64.12.8");
        assertThat(resolver.resolve(behindRenderProxy)).isEqualTo("203.0.113.99");
    }
}
