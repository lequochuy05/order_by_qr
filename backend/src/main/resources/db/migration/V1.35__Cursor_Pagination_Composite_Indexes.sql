-- V1.35: Composite keyset indexes & GIN trigram index for cursor pagination (Spec 022)

-- 1-3. Orders (OrderHistory & StaffOrder)
CREATE INDEX IF NOT EXISTS idx_orders_cursor_created_id
    ON orders (created_at DESC, id DESC)
    WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_orders_cursor_status_created_id
    ON orders (status, created_at DESC, id DESC)
    WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_orders_cursor_type_created_id
    ON orders (order_type, created_at DESC, id DESC)
    WHERE is_deleted = false;

-- 4-6. Stock Movements (column is `type`; `order_item_id` already has selective idx_stock_movements_order_item in V1.1)
CREATE INDEX IF NOT EXISTS idx_stock_movements_cursor_created_id
    ON stock_movements (created_at DESC, id DESC)
    WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_stock_movements_cursor_inv_created_id
    ON stock_movements (inventory_item_id, created_at DESC, id DESC)
    WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_stock_movements_cursor_type_created_id
    ON stock_movements (type, created_at DESC, id DESC)
    WHERE is_deleted = false;

-- 7-9. Security Audit Logs
CREATE INDEX IF NOT EXISTS idx_security_audit_logs_cursor_created_id
    ON security_audit_logs (created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_logs_cursor_event_created_id
    ON security_audit_logs (event_type, created_at DESC, id DESC);

-- Ensure pg_trgm is installed and resolve its schema explicitly so the GIN
-- operator class works even if pg_trgm was missing or installed outside public
-- (e.g. extensions schema on managed PostgreSQL).
DO $$
DECLARE
    trgm_schema TEXT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_extension WHERE extname = 'pg_trgm') THEN
        CREATE EXTENSION IF NOT EXISTS pg_trgm;
    END IF;

    SELECT n.nspname
    INTO trgm_schema
    FROM pg_catalog.pg_extension e
    JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'pg_trgm';

    EXECUTE format(
        'CREATE INDEX IF NOT EXISTS idx_security_audit_logs_actor_email_trgm '
        || 'ON security_audit_logs USING gin (LOWER(actor_email) %I.gin_trgm_ops) '
        || 'WHERE actor_email IS NOT NULL',
        trgm_schema
    );
END
$$;

-- 10-11. Order Reporting Fact (multi-day keyset payment_time & created_at summary)
CREATE INDEX IF NOT EXISTS idx_order_reporting_fact_cursor_payment_id
    ON order_reporting_fact (payment_time DESC, order_id DESC)
    INCLUDE (business_date)
    WHERE status = 'COMPLETED' AND payment_status = 'PAID' AND payment_time IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_order_reporting_fact_created_at_type_status
    ON order_reporting_fact (created_at DESC, order_type, status);
