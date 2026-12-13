CREATE TABLE `active_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('online','away','offline') NOT NULL DEFAULT 'online',
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `active_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `active_users_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `video_invite_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`durationMinutes` int NOT NULL,
	`priceUSD` int NOT NULL,
	`pointsCost` int NOT NULL,
	`description` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_invite_pricing_id` PRIMARY KEY(`id`),
	CONSTRAINT `video_invite_pricing_durationMinutes_unique` UNIQUE(`durationMinutes`)
);
--> statement-breakpoint
CREATE TABLE `video_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`status` enum('pending','accepted','declined','expired') NOT NULL DEFAULT 'pending',
	`paymentMethod` enum('card','points') NOT NULL,
	`paymentId` int,
	`pointsSpent` int,
	`cost` int NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_invites_id` PRIMARY KEY(`id`)
);
