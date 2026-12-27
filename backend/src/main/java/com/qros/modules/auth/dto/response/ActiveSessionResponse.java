package com.qros.modules.auth.dto.response;

public record ActiveSessionResponse(
        String familyId, String ip, String userAgent, String createdAt, String lastRefreshedAt, boolean current) {}
