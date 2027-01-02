-- Add missing leading indexes on foreign-key columns referencing users(id)
-- to avoid sequential scans during user cleanup, audit lookups, and FK checks.

CREATE INDEX IF NOT EXISTS idx_order_status_history_changed_by
    ON order_status_history (changed_by);

CREATE INDEX IF NOT EXISTS idx_order_item_status_history_changed_by
    ON order_item_status_history (changed_by);

CREATE INDEX IF NOT EXISTS idx_table_sessions_created_by_user_id
    ON table_sessions (created_by_user_id);

CREATE INDEX IF NOT EXISTS idx_table_session_tables_joined_by_user_id
    ON table_session_tables (joined_by_user_id);

CREATE INDEX IF NOT EXISTS idx_table_service_requests_claimed_by_user_id
    ON table_service_requests (claimed_by_user_id);

CREATE INDEX IF NOT EXISTS idx_table_service_requests_resolved_by_user_id
    ON table_service_requests (resolved_by_user_id);
