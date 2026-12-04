-- V1.28__Standardize_Phone_And_Subscription_Invoice_Precision.sql
-- Standardize subscription_invoices.amount precision to NUMERIC(15, 2) matching all other monetary columns
-- and safely canonicalize Vietnamese phone numbers stored in users.phone (+84/84 -> 0xxxxxxxxx).

ALTER TABLE subscription_invoices
    ALTER COLUMN amount TYPE NUMERIC(15, 2);

UPDATE users u
SET phone = '0' || SUBSTRING(TRIM(u.phone) FROM 4)
WHERE u.phone IS NOT NULL
  AND TRIM(u.phone) ~ '^\+84[0-9]{9}$'
  AND NOT EXISTS (
      SELECT 1
      FROM users other
      WHERE other.id <> u.id
        AND other.phone = '0' || SUBSTRING(TRIM(u.phone) FROM 4)
  );

UPDATE users u
SET phone = '0' || SUBSTRING(TRIM(u.phone) FROM 3)
WHERE u.phone IS NOT NULL
  AND TRIM(u.phone) ~ '^84[0-9]{9}$'
  AND NOT EXISTS (
      SELECT 1
      FROM users other
      WHERE other.id <> u.id
        AND other.phone = '0' || SUBSTRING(TRIM(u.phone) FROM 3)
  );
