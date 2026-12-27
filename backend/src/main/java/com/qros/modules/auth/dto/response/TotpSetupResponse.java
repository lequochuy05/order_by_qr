package com.qros.modules.auth.dto.response;

public record TotpSetupResponse(String secretBase32, String otpauthUri) {}
