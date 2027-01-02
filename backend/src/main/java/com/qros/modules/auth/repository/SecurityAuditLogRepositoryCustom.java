package com.qros.modules.auth.repository;

import com.qros.modules.auth.model.SecurityAuditLog;
import com.qros.shared.pagination.TimestampIdCursor;
import java.util.List;

public interface SecurityAuditLogRepositoryCustom {

    List<SecurityAuditLog> findAuditLogsCursor(
            String eventType, String severity, String actorEmailLikePattern, TimestampIdCursor cursor, int limit);
}
