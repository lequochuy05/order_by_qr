package com.qros.modules.auth.repository;

import com.qros.modules.auth.model.SecurityAuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SecurityAuditLogRepository
        extends JpaRepository<SecurityAuditLog, Long>, SecurityAuditLogRepositoryCustom {

    @Query("SELECT l FROM SecurityAuditLog l WHERE "
            + "(CAST(:eventType AS string) IS NULL OR l.eventType = :eventType) AND "
            + "(CAST(:severity AS string) IS NULL OR l.severity = :severity) AND "
            + "(CAST(:actorEmail AS string) IS NULL OR (l.actorEmail IS NOT NULL AND LOWER(l.actorEmail) LIKE LOWER(CONCAT('%', CAST(:actorEmail AS string), '%')) ESCAPE '\\')) "
            + "ORDER BY l.createdAt DESC, l.id DESC")
    Page<SecurityAuditLog> searchLogs(
            @Param("eventType") String eventType,
            @Param("severity") String severity,
            @Param("actorEmail") String actorEmail,
            Pageable pageable);
}
