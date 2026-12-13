package com.qros.modules.user.dto.request;

import com.qros.shared.validation.PhoneUtils;
import jakarta.validation.constraints.*;

public record ProfileUpdateRequest(
        @NotBlank(message = "Full name cannot be empty") @Size(min = 2, max = 50, message = "Full name must be between 2 and 50 characters") String fullName,

        @Size(max = 15, message = "Phone number must not exceed 15 characters") @Pattern(regexp = PhoneUtils.VN_PHONE_REGEX, message = "Phone number is invalid") String phone) {}
