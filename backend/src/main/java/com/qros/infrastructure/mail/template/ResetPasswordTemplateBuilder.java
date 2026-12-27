package com.qros.infrastructure.mail.template;

import org.springframework.web.util.HtmlUtils;

public final class ResetPasswordTemplateBuilder {

    private ResetPasswordTemplateBuilder() {}

    public static String build(String resetLink, String brandName, String copyright) {
        String safeBrandName = escapeHtml(brandName);
        String safeResetLink = escapeHtml(resetLink);
        String safeCopyright = escapeHtml(copyright);
        return """
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; line-height: 1.6; max-width: 540px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
              <div style="background: linear-gradient(135deg, #ea580c 0%%, #f97316 100%%); color: #ffffff; padding: 24px; text-align: center;">
                  <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">%s</h1>
                  <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Khôi phục bảo mật tài khoản hệ thống</p>
              </div>
              <div style="padding: 32px 28px;">
                  <h2 style="color: #0f172a; font-size: 18px; margin-top: 0; font-weight: 700;">Yêu cầu đặt lại mật khẩu</h2>
                  <p style="color: #475569; font-size: 14px; margin-bottom: 24px;">Hệ thống nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng nhấn nút bên dưới để tạo mật khẩu mới:</p>

                  <div style="text-align: center; margin: 28px 0;">
                    <a href="%s"
                      style="background: linear-gradient(135deg, #ea580c 0%%, #f97316 100%%); color: #ffffff; padding: 14px 28px;
                              text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: 700; display: inline-block;">
                      ĐẶT LẠI MẬT KHẨU
                    </a>
                    <p style="margin: 12px 0 0 0; font-size: 12px; color: #9a3412;">Liên kết này có hiệu lực trong vòng <strong>30 phút</strong></p>
                  </div>

                  <div style="border-left: 3px solid #f97316; padding-left: 12px; margin-top: 24px;">
                    <p style="color: #64748b; font-size: 12px; margin: 0;">Nếu bạn không thực hiện yêu cầu này, bạn có thể bỏ qua email một cách an toàn và mật khẩu hiện tại sẽ không bị thay đổi.</p>
                  </div>
              </div>
              <div style="background: #f8fafc; color: #94a3b8; padding: 16px 20px; text-align: center; font-size: 11px; border-top: 1px solid #e2e8f0;">
                  <p style="margin: 0;">&copy; %s. Tất cả các quyền được bảo lưu.</p>
              </div>
            </div>
            """.formatted(safeBrandName, safeResetLink, safeCopyright);
    }

    private static String escapeHtml(String value) {
        return value == null ? "" : HtmlUtils.htmlEscape(value, "UTF-8");
    }
}
