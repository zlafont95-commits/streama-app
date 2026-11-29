CREATE TABLE `gamification_badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`badgeType` enum('milestone','achievement','social','special','seasonal') NOT NULL,
	`milestone` varchar(100),
	`icon` varchar(255) NOT NULL,
	`imageUrl` varchar(500),
	`rarity` enum('common','uncommon','rare','epic','legendary') NOT NULL DEFAULT 'common',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gamification_badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_marketplace_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`category` enum('premium_playlist','early_release','subscription_discount','exclusive_content','badge','feature_unlock','other') NOT NULL,
	`pointsCost` int NOT NULL,
	`value` int,
	`icon` varchar(255),
	`imageUrl` varchar(500),
	`duration` int,
	`quantity` int DEFAULT -1,
	`quantitySold` int DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `points_marketplace_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `social_leaderboards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leaderboardType` enum('global','friends','weekly_challenge') NOT NULL,
	`points` int NOT NULL DEFAULT 0,
	`rank` int,
	`weekStartDate` timestamp,
	`weekEndDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `social_leaderboards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`badgeId` int NOT NULL,
	`awardedAt` timestamp NOT NULL DEFAULT (now()),
	`isDisplayed` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_challenge_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`challengeId` int NOT NULL,
	`progress` int NOT NULL DEFAULT 0,
	`isCompleted` boolean NOT NULL DEFAULT false,
	`completedAt` timestamp,
	`pointsEarned` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_challenge_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_marketplace_purchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`itemId` int NOT NULL,
	`pointsSpent` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`status` enum('completed','pending','cancelled','expired') NOT NULL DEFAULT 'completed',
	`expiresAt` timestamp,
	`claimedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_marketplace_purchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weekly_challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`objective` varchar(100) NOT NULL,
	`targetValue` int NOT NULL,
	`basePointsReward` int NOT NULL,
	`bonusPointsForTop10` int NOT NULL DEFAULT 0,
	`icon` varchar(255),
	`imageUrl` varchar(500),
	`weekStartDate` timestamp NOT NULL,
	`weekEndDate` timestamp NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weekly_challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `social_leaderboards` ADD CONSTRAINT `social_leaderboards_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_badges` ADD CONSTRAINT `user_badges_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_badges` ADD CONSTRAINT `user_badges_badgeId_gamification_badges_id_fk` FOREIGN KEY (`badgeId`) REFERENCES `gamification_badges`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_challenge_progress` ADD CONSTRAINT `user_challenge_progress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_challenge_progress` ADD CONSTRAINT `user_challenge_progress_challengeId_weekly_challenges_id_fk` FOREIGN KEY (`challengeId`) REFERENCES `weekly_challenges`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_marketplace_purchases` ADD CONSTRAINT `user_marketplace_purchases_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_marketplace_purchases` ADD CONSTRAINT `user_marketplace_purchases_itemId_points_marketplace_items_id_fk` FOREIGN KEY (`itemId`) REFERENCES `points_marketplace_items`(`id`) ON DELETE no action ON UPDATE no action;