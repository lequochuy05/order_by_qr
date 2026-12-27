package com.qros.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;

public record TotpSetupRequest(
        @NotBlank(message = "Current password is required") String currentPassword) {}
