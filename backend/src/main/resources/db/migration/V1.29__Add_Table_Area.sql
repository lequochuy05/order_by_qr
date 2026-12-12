ALTER TABLE tables
ADD COLUMN IF NOT EXISTS area VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_tables_area_active
ON tables (area)
WHERE is_deleted = false;
