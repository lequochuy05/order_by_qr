package com.qros.infrastructure.mail;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import com.qros.shared.config.AppProperties;
import org.junit.jupiter.api.Test;
import org.springframework.boot.mail.autoconfigure.MailProperties;
import org.springframework.mail.javamail.JavaMailSender;
import tools.jackson.databind.json.JsonMapper;

class SmtpEmailServiceTest {

    @Test
    void throwsWhenBrevoApiKeyBlankAndSmtpFallbackDisabled() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MailProperties mailProperties = new MailProperties();
        mailProperties.setUsername("sender@example.com");
        AppProperties appProperties = new AppProperties();
        appProperties.getEmail().setBrevoApiKey("");
        appProperties.getEmail().setSmtpFallbackEnabled(false);

        SmtpEmailService service = new SmtpEmailService(mailSender, mailProperties, appProperties, new JsonMapper());

        assertThatThrownBy(() -> service.sendAdmin2faOtpEmail("admin@example.com", "123456"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("BREVO_API_KEY is required");
        verifyNoInteractions(mailSender);
    }
}
