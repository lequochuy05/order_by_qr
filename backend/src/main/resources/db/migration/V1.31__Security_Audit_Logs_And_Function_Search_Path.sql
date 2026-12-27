-- V1.31: Append-only security audit logs (SEC-10) and PL/pgSQL search_path hardening (SEC-14)

CREATE TABLE IF NOT EXISTS security_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    event_type VARCHAR(64) NOT NULL,
    severity VARCHAR(16) NOT NULL DEFAULT 'INFO',
    actor_user_id BIGINT,
    actor_email VARCHAR(254),
    actor_role VARCHAR(32),
    client_ip VARCHAR(64),
    target_type VARCHAR(64),
    target_id VARCHAR(128),
    details VARCHAR(1000),
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_security_audit_logs_created_at_desc
    ON security_audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_logs_event_type_created
    ON security_audit_logs (event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_logs_actor_created
    ON security_audit_logs (actor_email, created_at DESC);

-- Harden PL/pgSQL functions with an explicit search_path (SEC-14).
ALTER FUNCTION rebuild_daily_order_activity_summary(DATE) SET search_path = public, pg_temp;
ALTER FUNCTION apply_daily_order_activity_delta(DATE, BIGINT, BIGINT) SET search_path = public, pg_temp;
ALTER FUNCTION sync_order_reporting_fact() SET search_path = public, pg_temp;
ALTER FUNCTION soft_delete_session_memberships() SET search_path = public, pg_temp;
