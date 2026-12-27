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

    @Test
    void escapesHtmlSpecialCharactersInBothEmailTemplates() {
        String resetHtml = ResetPasswordTemplateBuilder.build(
                "https://qros.example.com/reset?a=1&b=\"<script>", "<QROS>", "2026 <b>QROS</b>");
        assertThat(resetHtml)
                .doesNotContain("<script>")
                .doesNotContain("<b>QROS</b>")
                .contains("&lt;QROS&gt;")
                .contains("&lt;b&gt;QROS&lt;/b&gt;")
                .contains("a=1&amp;b=&quot;&lt;script&gt;");

        String otpHtml = Admin2faTemplateBuilder.build("<123456>", "<QROS>", "2026 \"QROS\"");
        assertThat(otpHtml)
                .doesNotContain("<123456>")
                .contains("&lt;123456&gt;")
                .contains("&lt;QROS&gt;")
                .contains("2026 &quot;QROS&quot;");
    }
}
