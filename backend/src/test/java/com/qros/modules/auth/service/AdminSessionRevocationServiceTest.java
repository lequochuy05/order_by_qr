package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

class AdminSessionRevocationServiceTest {

    @Test
    void revokeAllSessionsIncrementsTokenVersionRevokesRefreshAndDisconnectsWebSockets() {
        UserLookupService userLookupService = mock(UserLookupService.class);
        RefreshTokenService refreshTokenService = mock(RefreshTokenService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);

        User target = User.builder()
                .id(42L)
                .email("staff@qros.vn")
                .role(UserRole.STAFF)
                .status(UserStatus.ACTIVE)
                .build();
        User admin = User.builder()
                .id(1L)
                .email("admin@qros.vn")
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .build();

        when(userLookupService.findById(42L)).thenReturn(Optional.of(target));
        when(userLookupService.findByEmailIgnoreCase("admin@qros.vn")).thenReturn(Optional.of(admin));
        when(userLookupService.incrementTokenVersionAndGet(42L)).thenReturn(1L);

        AdminSessionRevocationService service =
                new AdminSessionRevocationService(userLookupService, refreshTokenService, eventPublisher);

        service.revokeAllSessionsForUser(42L, "admin@qros.vn", "127.0.0.1");

        verify(userLookupService).incrementTokenVersionAndGet(42L);
        verify(refreshTokenService).revokeUserTokens(42L);
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent("staff@qros.vn", null, true));
        verify(eventPublisher)
                .publishEvent(new SecurityAuditEvent(
                        "ALL_SESSIONS_REVOKED",
                        "WARN",
                        1L,
                        "admin@qros.vn",
                        "ADMIN",
                        "127.0.0.1",
                        "USER",
                        "42",
                        "Admin revoked all active sessions for user staff@qros.vn"));
    }

    @Test
    void revokeAllSessionsThrowsWhenTargetUserNotFound() {
        UserLookupService userLookupService = mock(UserLookupService.class);
        RefreshTokenService refreshTokenService = mock(RefreshTokenService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);
        when(userLookupService.findById(999L)).thenReturn(Optional.empty());

        AdminSessionRevocationService service =
                new AdminSessionRevocationService(userLookupService, refreshTokenService, eventPublisher);

        assertThatThrownBy(() -> service.revokeAllSessionsForUser(999L, "admin@qros.vn", "127.0.0.1"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.USER_NOT_FOUND));
        verifyNoInteractions(refreshTokenService, eventPublisher);
    }
}
