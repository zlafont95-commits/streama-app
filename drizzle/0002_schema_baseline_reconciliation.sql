-- Copyright © 2026 Zachary Lafontaine. All rights reserved.
--
-- Streama’s live database already contains the schema represented by the
-- 0002 snapshot. This no-op migration registers that verified baseline in the
-- canonical Drizzle ledger without replaying duplicate CREATE or ALTER DDL.
-- It is intentionally safe to apply exactly once through drizzle-kit migrate.

