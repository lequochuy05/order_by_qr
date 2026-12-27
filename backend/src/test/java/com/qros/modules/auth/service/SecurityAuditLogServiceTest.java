package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.dto.response.SecurityAuditLogResponse;
import com.qros.modules.auth.model.SecurityAuditLog;
import com.qros.modules.auth.repository.SecurityAuditLogRepository;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.response.PageResponse;
import com.qros.shared.time.AppTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

class SecurityAuditLogServiceTest {

    @Test
    void recordTruncatesFieldsAndSwallowsDatabaseErrors() {
        SecurityAuditLogRepository repository = mock(SecurityAuditLogRepository.class);
        SecurityAuditLogService service = new SecurityAuditLogService(repository);

        String longDetails = "x".repeat(1200);
        service.record(new SecurityAuditEvent(
                "SETTINGS_UPDATED", "WARN", 1L, "admin@qros.vn", "ADMIN", "10.0.0.1", "SETTINGS", "1", longDetails));

        ArgumentCaptor<SecurityAuditLog> captor = ArgumentCaptor.forClass(SecurityAuditLog.class);
        verify(repository).save(captor.capture());
        SecurityAuditLog saved = captor.getValue();
        assertThat(saved.getEventType()).isEqualTo("SETTINGS_UPDATED");
        assertThat(saved.getSeverity()).isEqualTo("WARN");
        assertThat(saved.getDetails()).hasSize(1000);
        assertThat(saved.getCreatedAt()).isNotNull();

        when(repository.save(any())).thenThrow(new RuntimeException("DB temporary outage"));
        assertThatCode(() -> service.record(new SecurityAuditEvent(
                        "LOGIN_FAILED", "WARN", null, "a@b.test", null, "1.2.3.4", "AUTH", null, "bad")))
                .doesNotThrowAnyException();
    }

    @Test
    void searchMapsPageResponseWithNormalizedBlankFilters() {
        SecurityAuditLogRepository repository = mock(SecurityAuditLogRepository.class);
        SecurityAuditLogService service = new SecurityAuditLogService(repository);
        SecurityAuditLog row = SecurityAuditLog.builder()
                .id(10L)
                .eventType("TOTP_ENABLED")
                .severity("WARN")
                .actorEmail("admin@qros.vn")
                .createdAt(AppTime.now())
                .build();
        PageRequest pageable = PageRequest.of(0, 10);
        when(repository.searchLogs(eq("TOTP_ENABLED"), eq(null), eq(null), eq(pageable)))
                .thenReturn(new PageImpl<>(List.of(row), pageable, 1));

        PageResponse<SecurityAuditLogResponse> response = service.search("TOTP_ENABLED", "  ", "", pageable);

        assertThat(response.content()).hasSize(1);
        assertThat(response.content().getFirst().eventType()).isEqualTo("TOTP_ENABLED");
        assertThat(response.totalElements()).isEqualTo(1);
    }
}
