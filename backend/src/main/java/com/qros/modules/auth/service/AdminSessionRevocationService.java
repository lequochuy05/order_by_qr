package com.qros.modules.auth.service;

import com.qros.modules.user.model.User;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Coordinates atomic token revocation across DB, Redis refresh sessions, USER_AUTH cache,
 * and active WebSocket connections when an ADMIN revokes all sessions for a user.
 */
@Service
@RequiredArgsConstructor
public class AdminSessionRevocationService {

    private final UserLookupService userLookupService;
    private final RefreshTokenService refreshTokenService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public void revokeAllSessionsForUser(@NonNull Long targetUserId, String actorEmail, String clientIp) {
        User target = userLookupService
                .findById(targetUserId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        userLookupService.incrementTokenVersionAndGet(target.getId());
        refreshTokenService.revokeUserTokens(target.getId());
        eventPublisher.publishEvent(new UserAuthChangeEvent(target.getEmail(), null, true));

        User actor = actorEmail != null
                ? userLookupService.findByEmailIgnoreCase(actorEmail).orElse(null)
                : null;
        eventPublisher.publishEvent(new SecurityAuditEvent(
                "ALL_SESSIONS_REVOKED",
                "WARN",
                actor != null ? actor.getId() : null,
                actorEmail,
                actor != null ? actor.getRole().name() : "ADMIN",
                clientIp,
                "USER",
                String.valueOf(target.getId()),
                "Admin revoked all active sessions for user " + target.getEmail()));
    }
}
