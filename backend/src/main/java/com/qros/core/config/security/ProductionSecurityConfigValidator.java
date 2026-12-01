package com.qros.core.config.security;

import com.qros.shared.security.JwtProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProductionSecurityConfigValidator implements InitializingBean {

    private final JwtProperties jwtProperties;
    private final Environment environment;

    @Override
    public void afterPropertiesSet() {
        if (environment.acceptsProfiles(Profiles.of("prod")) && !jwtProperties.isRefreshCookieSecure()) {
            throw new IllegalStateException("security.jwt.refresh-cookie-secure must be true in prod profile");
        }
    }
}
