package com.qros.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record TotpConfirmRequest(
        @NotBlank(message = "Verification code is required") @Pattern(regexp = "^[0-9]{6}$", message = "Verification code must be a 6-digit number") String code) {}
