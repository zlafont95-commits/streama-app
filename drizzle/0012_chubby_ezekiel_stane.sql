CREATE TABLE `message_read_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`messageId` int NOT NULL,
	`userId` int NOT NULL,
	`readAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `message_read_status_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_sync_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`platform` varchar(50) NOT NULL,
	`lastSyncedAt` timestamp NOT NULL DEFAULT (now()),
	`syncStatus` enum('active','paused','error','disconnected') NOT NULL DEFAULT 'active',
	`errorMessage` text,
	`messagesSynced` int NOT NULL DEFAULT 0,
	CONSTRAINT `platform_sync_status_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `group_members` MODIFY COLUMN `role` enum('owner','admin','moderator','member') NOT NULL DEFAULT 'member';--> statement-breakpoint
ALTER TABLE `group_members` ADD `joinedVia` varchar(50) DEFAULT 'direct' NOT NULL;--> statement-breakpoint
ALTER TABLE `group_members` ADD `nickname` varchar(50);--> statement-breakpoint
ALTER TABLE `group_members` ADD `isMuted` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `group_members` ADD `isBanned` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `group_members` ADD `notificationsEnabled` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `group_members` ADD `lastActiveAt` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `message_read_status` ADD CONSTRAINT `message_read_status_messageId_group_chat_messages_id_fk` FOREIGN KEY (`messageId`) REFERENCES `group_chat_messages`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `message_read_status` ADD CONSTRAINT `message_read_status_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `platform_sync_status` ADD CONSTRAINT `platform_sync_status_groupId_cross_platform_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;