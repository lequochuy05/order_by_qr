package com.qros.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.dto.response.SecurityAuditLogResponse;
import com.qros.modules.auth.model.SecurityAuditLog;
import com.qros.modules.auth.repository.SecurityAuditLogRepository;
import com.qros.shared.pagination.TimestampIdCursor;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class SecurityAuditLogServiceTest {

    @Test
    void searchCursorEscapesLikeWildcardsAndEncodesMicrosecondCursor() {
        SecurityAuditLogRepository repository = mock(SecurityAuditLogRepository.class);
        SecurityAuditLogService service = new SecurityAuditLogService(repository);

        LocalDateTime ts1 = LocalDateTime.of(2027, 1, 2, 12, 15, 0, 111_222_000);
        LocalDateTime ts2 = LocalDateTime.of(2027, 1, 2, 12, 14, 0, 111_221_000);
        LocalDateTime ts3 = LocalDateTime.of(2027, 1, 2, 12, 13, 0, 0);

        when(repository.findAuditLogsCursor("LOGIN_FAILED", "WARN", "%a\\_b\\%@test.vn%", null, 3))
                .thenReturn(List.of(
                        SecurityAuditLog.builder()
                                .id(3L)
                                .eventType("LOGIN_FAILED")
                                .createdAt(ts1)
                                .build(),
                        SecurityAuditLog.builder()
                                .id(2L)
                                .eventType("LOGIN_FAILED")
                                .createdAt(ts2)
                                .build(),
                        SecurityAuditLog.builder()
                                .id(1L)
                                .eventType("LOGIN_FAILED")
                                .createdAt(ts3)
                                .build()));

        var page = service.searchCursor("LOGIN_FAILED", "WARN", "a_b%@test.vn", null, 2);

        assertThat(page.hasNext()).isTrue();
        assertThat(page.content()).extracting(SecurityAuditLogResponse::id).containsExactly(3L, 2L);
        var decoded = TimestampIdCursor.decode(page.nextCursor());
        assertThat(decoded.timestamp()).isEqualTo(ts2);
        assertThat(decoded.id()).isEqualTo(2L);
    }
}
