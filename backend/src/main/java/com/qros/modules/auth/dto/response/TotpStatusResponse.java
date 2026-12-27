package com.qros.modules.auth.dto.response;

import java.time.LocalDateTime;

public record TotpStatusResponse(boolean totpEnabled, LocalDateTime enrolledAt, long remainingRecoveryCodes) {}
