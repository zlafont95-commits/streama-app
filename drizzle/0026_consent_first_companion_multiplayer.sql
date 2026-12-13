-- PROPRIETARY AND CONFIDENTIAL
-- MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
-- Manual fallback migration: the existing Drizzle metadata has pre-existing snapshot collisions.
-- This migration is additive only and intentionally stores opaque proximity cells, never raw coordinates.

CREATE TABLE IF NOT EXISTS `companion_nearby_presence` (
  `id` int AUTO_INCREMENT NOT NULL,
  `user_id` int NOT NULL,
  `proximity_cell` varchar(96) NOT NULL,
  `range_preset` enum('same_cell','nearby_community','friends_only') NOT NULL DEFAULT 'same_cell',
  `activity_status` enum('available','busy') NOT NULL DEFAULT 'available',
  `enabled` boolean NOT NULL DEFAULT true,
  `expires_at` timestamp NOT NULL,
  `last_seen_at` timestamp NOT NULL DEFAULT (now()),
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `companion_nearby_presence_id` PRIMARY KEY(`id`),
  CONSTRAINT `companion_nearby_presence_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_invitations` (
  `id` varchar(36) NOT NULL,
  `invitation_type` enum('battle','breed') NOT NULL,
  `session_id` varchar(36) NOT NULL,
  `inviter_user_id` int NOT NULL,
  `recipient_user_id` int NOT NULL,
  `status` enum('pending','accepted','declined','cancelled','expired') NOT NULL DEFAULT 'pending',
  `expires_at` timestamp NOT NULL,
  `responded_at` timestamp,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `companion_invitations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_battles` (
  `id` varchar(36) NOT NULL,
  `initiator_user_id` int NOT NULL,
  `opponent_user_id` int NOT NULL,
  `status` enum('pending','ready','resolved','cancelled','expired') NOT NULL DEFAULT 'pending',
  `resolution_seed` varchar(96) NOT NULL,
  `winner_user_id` int,
  `summary` text,
  `expires_at` timestamp NOT NULL,
  `resolved_at` timestamp,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `companion_battles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_breeding_sessions` (
  `id` varchar(36) NOT NULL,
  `initiator_user_id` int NOT NULL,
  `status` enum('pending','ready','completed','cancelled','expired') NOT NULL DEFAULT 'pending',
  `maximum_parents` int NOT NULL DEFAULT 3,
  `resolution_seed` varchar(96) NOT NULL,
  `lineage_id` varchar(36),
  `expires_at` timestamp NOT NULL,
  `completed_at` timestamp,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `companion_breeding_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_breeding_participants` (
  `id` int AUTO_INCREMENT NOT NULL,
  `session_id` varchar(36) NOT NULL,
  `user_id` int NOT NULL,
  `parent_companion_id` int NOT NULL,
  `status` enum('invited','accepted','withdrawn') NOT NULL DEFAULT 'invited',
  `joined_at` timestamp,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `companion_breeding_participants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_lineages` (
  `id` varchar(36) NOT NULL,
  `parent_signature` varchar(255) NOT NULL,
  `inherited_skills` text NOT NULL,
  `trait_profile` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `companion_lineages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `companion_offspring` (
  `id` varchar(36) NOT NULL,
  `owner_user_id` int NOT NULL,
  `lineage_id` varchar(36) NOT NULL,
  `display_name` varchar(64) NOT NULL,
  `pet_type` enum('lumina','rhythmix','sonicwing','harmonia','echoform','hybrid') NOT NULL DEFAULT 'hybrid',
  `primary_skill` varchar(64) NOT NULL,
  `supporting_skills` text NOT NULL,
  `trait_profile` text NOT NULL,
  `level` int NOT NULL DEFAULT 1,
  `experience` int NOT NULL DEFAULT 0,
  `active` boolean NOT NULL DEFAULT false,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `companion_offspring_id` PRIMARY KEY(`id`)
);
