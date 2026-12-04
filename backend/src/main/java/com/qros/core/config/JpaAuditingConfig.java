package com.qros.core.config;

import com.qros.shared.time.AppTime;
import java.util.Optional;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.auditing.DateTimeProvider;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing(dateTimeProviderRef = "appTimeDateTimeProvider")
public class JpaAuditingConfig {

    @Bean
    public DateTimeProvider appTimeDateTimeProvider() {
        return () -> Optional.of(AppTime.now());
    }
}
