package com.qros.modules.auth.service;

import com.qros.modules.auth.dto.response.SecurityAuditLogResponse;
import com.qros.modules.auth.model.SecurityAuditLog;
import com.qros.modules.auth.repository.SecurityAuditLogRepository;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.pagination.SearchTextNormalizer;
import com.qros.shared.pagination.TimestampIdCursor;
import com.qros.shared.response.CursorPageResponse;
import com.qros.shared.response.PageResponse;
import com.qros.shared.time.AppTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Persists and queries append-only security audit log entries (SEC-10).
 * Uses REQUIRES_NEW so failed auth events are still recorded safely.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SecurityAuditLogService {

    private final SecurityAuditLogRepository repository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(@NonNull SecurityAuditEvent event) {
        try {
            SecurityAuditLog entry = SecurityAuditLog.builder()
                    .eventType(truncate(blankToDefault(event.eventType(), "UNKNOWN"), 64))
                    .severity(truncate(blankToDefault(event.severity(), "INFO"), 16))
                    .actorUserId(event.actorUserId())
                    .actorEmail(truncate(blankToNull(event.actorEmail()), 254))
                    .actorRole(truncate(blankToNull(event.actorRole()), 32))
                    .clientIp(truncate(blankToNull(event.clientIp()), 64))
                    .targetType(truncate(blankToNull(event.targetType()), 64))
                    .targetId(truncate(blankToNull(event.targetId()), 128))
                    .details(truncate(blankToNull(event.details()), 1000))
                    .createdAt(AppTime.now())
                    .build();
            repository.save(entry);
        } catch (RuntimeException ex) {
            log.warn("Unable to persist security audit event type={}: {}", event.eventType(), ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public PageResponse<SecurityAuditLogResponse> search(
            String eventType, String severity, String actorEmail, @NonNull Pageable pageable) {
        String trimmedEmail = blankToNull(actorEmail);
        String escapedEmail = trimmedEmail != null ? SearchTextNormalizer.escapeLike(trimmedEmail) : null;
        Page<SecurityAuditLog> page =
                repository.searchLogs(blankToNull(eventType), blankToNull(severity), escapedEmail, pageable);
        return PageResponse.from(page.map(SecurityAuditLogResponse::from));
    }

    @Transactional(readOnly = true)
    public CursorPageResponse<SecurityAuditLogResponse> searchCursor(
            String eventType, String severity, String actorEmail, String cursor, int size) {
        int safeSize = TimestampIdCursor.clampSize(size, 25, 100);
        TimestampIdCursor decodedCursor = TimestampIdCursor.decode(cursor);
        String actorEmailPattern = SearchTextNormalizer.toRawLowerLikePattern(actorEmail);

        List<SecurityAuditLog> rows = repository.findAuditLogsCursor(
                blankToNull(eventType), blankToNull(severity), actorEmailPattern, decodedCursor, safeSize + 1);
        if (rows.isEmpty()) {
            return CursorPageResponse.empty(safeSize);
        }

        boolean hasNext = rows.size() > safeSize;
        List<SecurityAuditLog> pageRows = hasNext ? rows.subList(0, safeSize) : rows;
        List<SecurityAuditLogResponse> content =
                pageRows.stream().map(SecurityAuditLogResponse::from).toList();

        String nextCursor = null;
        if (hasNext) {
            SecurityAuditLog last = pageRows.get(pageRows.size() - 1);
            nextCursor = TimestampIdCursor.encode(last.getCreatedAt(), last.getId());
        }
        return new CursorPageResponse<>(content, safeSize, hasNext, nextCursor);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static String blankToDefault(String value, String fallback) {
        String trimmed = blankToNull(value);
        return trimmed != null ? trimmed : fallback;
    }

    private static String truncate(String value, int maxLen) {
        if (value == null || value.length() <= maxLen) {
            return value;
        }
        return value.substring(0, maxLen);
    }
}
