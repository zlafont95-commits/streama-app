-- MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
-- Additive manual migration: group membership is explicit and invitation acceptance is required.

CREATE TABLE IF NOT EXISTS `cross_platform_group_members` (
  `id` int AUTO_INCREMENT NOT NULL,
  `group_id` int NOT NULL,
  `user_id` int NOT NULL,
  `role` enum('owner','member') NOT NULL DEFAULT 'member',
  `joined_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `cross_platform_group_members_id` PRIMARY KEY(`id`),
  CONSTRAINT `cross_platform_group_members_group_user_unique` UNIQUE(`group_id`,`user_id`),
  CONSTRAINT `cp_group_member_gid_fk` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE cascade ON UPDATE no action,
  CONSTRAINT `cp_group_member_uid_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action
);
