CREATE TABLE `activity_stream` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`activityType` enum('song_played','playlist_created','badge_earned','points_earned','challenge_completed','marketplace_purchase','friend_added','leaderboard_rank_change','achievement_unlocked','profile_updated') NOT NULL,
	`description` text,
	`metadata` text,
	`targetUserId` int,
	`targetId` varchar(255),
	`isPublic` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_stream_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_room_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` varchar(100) NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','moderator','member') NOT NULL DEFAULT 'member',
	`isMuted` boolean NOT NULL DEFAULT false,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`lastReadMessageId` int,
	`lastReadAt` timestamp,
	CONSTRAINT `chat_room_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`roomType` enum('direct','group','channel','broadcast') NOT NULL,
	`createdBy` int NOT NULL,
	`maxUsers` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chat_rooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `chat_rooms_roomId_unique` UNIQUE(`roomId`)
);
--> statement-breakpoint
CREATE TABLE `live_chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`roomId` varchar(100) NOT NULL,
	`message` text NOT NULL,
	`messageType` enum('text','image','emoji','reaction','system') NOT NULL DEFAULT 'text',
	`reactions` text,
	`isEdited` boolean NOT NULL DEFAULT false,
	`editedAt` timestamp,
	`isPinned` boolean NOT NULL DEFAULT false,
	`replyToMessageId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `live_chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notification_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`notificationType` enum('badge_earned','points_earned','challenge_completed','friend_activity','leaderboard_rank','message_received','marketplace_item','achievement_unlocked','system_alert') NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT true,
	`deliveryMethod` enum('push','email','in_app','all') NOT NULL DEFAULT 'all',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notification_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `typing_indicators` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`roomId` varchar(100) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `typing_indicators_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_presence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('online','away','offline','do_not_disturb') NOT NULL DEFAULT 'offline',
	`lastSeenAt` timestamp NOT NULL DEFAULT (now()),
	`currentPage` varchar(255),
	`deviceType` enum('web','mobile','tablet','desktop'),
	`ipAddress` varchar(45),
	`sessionId` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_presence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `activity_stream` ADD CONSTRAINT `activity_stream_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `activity_stream` ADD CONSTRAINT `activity_stream_targetUserId_users_id_fk` FOREIGN KEY (`targetUserId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `chat_room_members` ADD CONSTRAINT `chat_room_members_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `chat_rooms` ADD CONSTRAINT `chat_rooms_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `live_chat_messages` ADD CONSTRAINT `live_chat_messages_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notification_subscriptions` ADD CONSTRAINT `notification_subscriptions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `typing_indicators` ADD CONSTRAINT `typing_indicators_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_presence` ADD CONSTRAINT `user_presence_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;