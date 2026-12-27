package com.qros.modules.auth.listener;

import com.qros.modules.auth.service.SecurityAuditLogService;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Listens for decoupled {@link SecurityAuditEvent} records from all modules
 * without introducing inter-module repository or constructor dependencies.
 */
@Component
@RequiredArgsConstructor
public class SecurityAuditEventListener {

    private final SecurityAuditLogService securityAuditLogService;

    @EventListener
    public void onSecurityAuditEvent(SecurityAuditEvent event) {
        if (event != null) {
            securityAuditLogService.record(event);
        }
    }
}
