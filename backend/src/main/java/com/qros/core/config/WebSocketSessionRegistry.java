package com.qros.core.config;

import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import java.io.IOException;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;

/**
 * In-memory registry of open WebSocket sessions keyed by session ID and normalized email.
 * Actively closes sessions ONLY when a UserAuthChangeEvent explicitly signals token revocation
 * or account lock/deactivation/deletion (disconnectWebSockets == true).
 *
 * Architectural limitation: scoped to a single JVM instance (matching SimpleBroker).
 * Multi-replica deployments require cross-node kick signaling (e.g., Redis Pub/Sub).
 */
@Slf4j
@Component
public class WebSocketSessionRegistry {

    static final CloseStatus SESSION_REVOKED_STATUS =
            new CloseStatus(CloseStatus.POLICY_VIOLATION.getCode(), "Session revoked");

    private final ConcurrentHashMap<String, WebSocketSession> sessionsById = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Set<String>> sessionIdsByEmail = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, String> emailBySessionId = new ConcurrentHashMap<>();

    public void registerSession(WebSocketSession session) {
        if (session == null || session.getId() == null) {
            return;
        }
        sessionsById.put(session.getId(), session);
    }

    public void bindUser(String sessionId, String email) {
        if (sessionId == null || sessionId.isBlank() || email == null || email.isBlank()) {
            return;
        }
        String normalized = normalizeEmail(email);
        String previous = emailBySessionId.put(sessionId, normalized);
        if (previous != null && !previous.equals(normalized)) {
            removeSessionFromEmail(previous, sessionId);
        }
        sessionIdsByEmail
                .computeIfAbsent(normalized, ignored -> ConcurrentHashMap.newKeySet())
                .add(sessionId);
    }

    public void unregisterSession(String sessionId) {
        if (sessionId == null) {
            return;
        }
        sessionsById.remove(sessionId);
        String email = emailBySessionId.remove(sessionId);
        if (email != null) {
            removeSessionFromEmail(email, sessionId);
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onUserAuthChange(UserAuthChangeEvent event) {
        if (event == null || !event.disconnectWebSockets()) {
            return;
        }
        disconnectUserSessions(event.email());
        disconnectUserSessions(event.previousEmail());
    }

    public void disconnectUserSessions(String email) {
        if (email == null || email.isBlank()) {
            return;
        }
        String normalized = normalizeEmail(email);
        Set<String> sessionIds = sessionIdsByEmail.remove(normalized);
        if (sessionIds == null || sessionIds.isEmpty()) {
            return;
        }
        for (String sessionId : sessionIds) {
            emailBySessionId.remove(sessionId, normalized);
            WebSocketSession session = sessionsById.remove(sessionId);
            if (session != null && session.isOpen()) {
                try {
                    session.close(SESSION_REVOKED_STATUS);
                } catch (IOException ex) {
                    log.debug("Failed to close revoked WebSocket session {}: {}", sessionId, ex.getMessage());
                }
            }
        }
    }

    public int countUserSessions(String email) {
        if (email == null || email.isBlank()) {
            return 0;
        }
        Set<String> ids = sessionIdsByEmail.get(normalizeEmail(email));
        return ids == null ? 0 : ids.size();
    }

    private void removeSessionFromEmail(String normalizedEmail, String sessionId) {
        Set<String> ids = sessionIdsByEmail.get(normalizedEmail);
        if (ids != null) {
            ids.remove(sessionId);
            if (ids.isEmpty()) {
                sessionIdsByEmail.remove(normalizedEmail, ids);
            }
        }
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
