package com.qros.core.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import org.junit.jupiter.api.Test;
import org.springframework.web.socket.WebSocketSession;

class WebSocketSessionRegistryTest {

    @Test
    void closesOpenSessionsOnlyWhenDisconnectFlagIsTrue() throws Exception {
        WebSocketSessionRegistry registry = new WebSocketSessionRegistry();
        WebSocketSession session = mock(WebSocketSession.class);
        when(session.getId()).thenReturn("ws-1");
        when(session.isOpen()).thenReturn(true);

        registry.registerSession(session);
        registry.bindUser("ws-1", "Staff@Qros.vn");
        assertThat(registry.countUserSessions("staff@qros.vn")).isEqualTo(1);

        // Non-revoking auth update (e.g., profile/info update) must NOT disconnect WebSocket.
        registry.onUserAuthChange(new UserAuthChangeEvent("staff@qros.vn", null, false));
        verify(session, never()).close(WebSocketSessionRegistry.SESSION_REVOKED_STATUS);
        assertThat(registry.countUserSessions("staff@qros.vn")).isEqualTo(1);

        // 2-arg convenience constructor defaults to disconnectWebSockets = false.
        registry.onUserAuthChange(new UserAuthChangeEvent("staff@qros.vn", "old@qros.vn"));
        verify(session, never()).close(WebSocketSessionRegistry.SESSION_REVOKED_STATUS);

        // Revocation or lock/deactivation/delete event closes all open sessions for the user.
        registry.onUserAuthChange(new UserAuthChangeEvent("staff@qros.vn", null, true));
        verify(session).close(WebSocketSessionRegistry.SESSION_REVOKED_STATUS);
        assertThat(registry.countUserSessions("staff@qros.vn")).isZero();
    }

    @Test
    void unregisterSessionCleansRegistryState() {
        WebSocketSessionRegistry registry = new WebSocketSessionRegistry();
        WebSocketSession session = mock(WebSocketSession.class);
        when(session.getId()).thenReturn("ws-2");

        registry.registerSession(session);
        registry.bindUser("ws-2", "chef@qros.vn");
        assertThat(registry.countUserSessions("chef@qros.vn")).isEqualTo(1);

        registry.unregisterSession("ws-2");
        assertThat(registry.countUserSessions("chef@qros.vn")).isZero();
    }
}
