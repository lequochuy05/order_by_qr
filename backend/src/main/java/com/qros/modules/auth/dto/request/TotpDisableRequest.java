package com.qros.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record TotpDisableRequest(
        @NotBlank(message = "Current password is required") String currentPassword,

        @NotBlank(message = "Verification code is required") @Pattern(
                regexp = "^([0-9]{6}|[A-Za-z0-9]{4}[\\s-]?[A-Za-z0-9]{4})$",
                message = "Code must be a 6-digit OTP or recovery code")
        String code) {}
