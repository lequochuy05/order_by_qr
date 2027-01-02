package com.qros.modules.ai.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AiStaffRequest(
        @NotBlank(message = "Message cannot be empty") @Size(max = 1000, message = "Message cannot exceed 1000 characters") String message,

        @Size(max = 10, message = "History cannot exceed 10 messages") List<@NotNull @Valid StaffChatMessage> history) {

    public record StaffChatMessage(
            @NotBlank(message = "Role cannot be empty") @Pattern(regexp = "(?i)^(user|assistant|model)$", message = "Role must be user, assistant, or model")
            String role,

            @NotBlank(message = "Content cannot be empty") @Size(max = 2000, message = "Content cannot exceed 2000 characters") String content) {}
}
