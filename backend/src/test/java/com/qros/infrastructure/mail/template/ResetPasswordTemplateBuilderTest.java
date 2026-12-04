package com.qros.infrastructure.mail.template;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ResetPasswordTemplateBuilderTest {

    @Test
    void rendersModernVietnameseBrandTemplateConsistentWithAdmin2faEmail() {
        String html = ResetPasswordTemplateBuilder.build(
                "https://qros.example.com/reset-password?token=abc", "QROS", "2026 QROS");

        assertThat(html)
                .contains("QROS")
                .contains("Yêu cầu đặt lại mật khẩu")
                .contains("ĐẶT LẠI MẬT KHẨU")
                .contains("30 phút")
                .contains("https://qros.example.com/reset-password?token=abc")
                .contains("#ea580c")
                .contains("&copy; 2026 QROS");
    }
}
