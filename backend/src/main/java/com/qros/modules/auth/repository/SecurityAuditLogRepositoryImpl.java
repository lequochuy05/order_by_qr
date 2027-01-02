package com.qros.modules.auth.repository;

import com.qros.modules.auth.model.SecurityAuditLog;
import com.qros.shared.pagination.TimestampIdCursor;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Repository;

@Repository
public class SecurityAuditLogRepositoryImpl implements SecurityAuditLogRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<SecurityAuditLog> findAuditLogsCursor(
            String eventType, String severity, String actorEmailLikePattern, TimestampIdCursor cursor, int limit) {
        StringBuilder sql = new StringBuilder("SELECT * FROM security_audit_logs l WHERE 1=1");
        Map<String, Object> params = new LinkedHashMap<>();

        if (eventType != null) {
            sql.append(" AND l.event_type = :eventType");
            params.put("eventType", eventType);
        }
        if (severity != null) {
            sql.append(" AND l.severity = :severity");
            params.put("severity", severity);
        }
        if (actorEmailLikePattern != null) {
            sql.append(" AND l.actor_email IS NOT NULL AND LOWER(l.actor_email) LIKE :actorEmailPattern ESCAPE '\\'");
            params.put("actorEmailPattern", actorEmailLikePattern);
        }
        // Separate cursor predicate — never emit ":cursorTs IS NULL OR ...".
        if (cursor != null) {
            sql.append(" AND (l.created_at, l.id) < (:cursorTs, :cursorId)");
            params.put("cursorTs", cursor.timestamp());
            params.put("cursorId", cursor.id());
        }

        sql.append(" ORDER BY l.created_at DESC, l.id DESC LIMIT :limit");
        params.put("limit", limit);

        Query query = entityManager.createNativeQuery(sql.toString(), SecurityAuditLog.class);
        params.forEach(query::setParameter);

        @SuppressWarnings("unchecked")
        List<SecurityAuditLog> rows = query.getResultList();
        return rows;
    }
}
