-- Streama proprietary companion collectible-readiness foundation.
-- This migration does not create tokens, wallets, blockchain transactions,
-- marketplace listings, price data, or trading functionality.
CREATE TABLE IF NOT EXISTS `companion_collectibles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `companionId` int NOT NULL,
  `ownerId` int NOT NULL,
  `status` enum('eligible','approved') NOT NULL DEFAULT 'eligible',
  `termsVersion` varchar(64) DEFAULT NULL,
  `ownerConsentAt` timestamp NULL DEFAULT NULL,
  `metadataSnapshot` text DEFAULT NULL,
  `metadataFingerprint` varchar(128) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_comp_collectible_comp` (`companionId`),
  KEY `idx_comp_collectible_owner` (`ownerId`),
  CONSTRAINT `fk_comp_collectible_comp` FOREIGN KEY (`companionId`) REFERENCES `user_companions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comp_collectible_owner` FOREIGN KEY (`ownerId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
