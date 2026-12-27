package com.qros.modules.auth.dto.response;

import com.qros.modules.auth.model.SecurityAuditLog;
import java.time.LocalDateTime;

public record SecurityAuditLogResponse(
        Long id,
        String eventType,
        String severity,
        Long actorUserId,
        String actorEmail,
        String actorRole,
        String clientIp,
        String targetType,
        String targetId,
        String details,
        LocalDateTime createdAt) {

    public static SecurityAuditLogResponse from(SecurityAuditLog log) {
        return new SecurityAuditLogResponse(
                log.getId(),
                log.getEventType(),
                log.getSeverity(),
                log.getActorUserId(),
                log.getActorEmail(),
                log.getActorRole(),
                log.getClientIp(),
                log.getTargetType(),
                log.getTargetId(),
                log.getDetails(),
                log.getCreatedAt());
    }
}
