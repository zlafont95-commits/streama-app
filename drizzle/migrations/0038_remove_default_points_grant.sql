-- PROPRIETARY AND CONFIDENTIAL
-- Copyright © 2026 Zachary Lafontaine. All rights reserved.
--
-- New accounts must not receive an unverified default points grant. Existing
-- account balances are intentionally unchanged because they require an
-- owner-approved reconciliation rather than an automated destructive reset.
ALTER TABLE `users` MODIFY COLUMN `points` int NOT NULL DEFAULT 0;
