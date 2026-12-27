package com.qros.modules.auth.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record TotpConfirmResponse(boolean totpEnabled, LocalDateTime enrolledAt, List<String> recoveryCodes) {}
