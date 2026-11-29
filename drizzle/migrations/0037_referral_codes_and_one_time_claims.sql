-- Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
-- Separate reusable invitation codes from redeemed referral relationships.

CREATE TABLE IF NOT EXISTS `referral_codes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `code` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `referral_codes_owner_id_unique` (`owner_id`),
  UNIQUE KEY `referral_codes_code_unique` (`code`),
  CONSTRAINT `referral_codes_owner_id_users_id_fk` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION
);

INSERT IGNORE INTO `referral_codes` (`owner_id`, `code`, `created_at`, `expires_at`)
SELECT `referrer_id`, `referral_code`, `created_at`, `expires_at`
FROM `referrals`
WHERE `referrer_id` = `referred_user_id`;

DELETE FROM `referrals`
WHERE `referrer_id` = `referred_user_id`
  AND `referrer_bonus_points` = 0
  AND `referred_user_bonus_points` = 0;

ALTER TABLE `referrals` DROP INDEX `referrals_referral_code_unique`;
ALTER TABLE `referrals` ADD UNIQUE KEY `referrals_referred_user_uq` (`referred_user_id`);
