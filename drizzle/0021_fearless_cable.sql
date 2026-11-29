CREATE TABLE `saved_searches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`query` varchar(255) NOT NULL,
	`searchType` enum('global','users','badges','marketplace') NOT NULL,
	`filters` text,
	`icon` varchar(50),
	`color` varchar(7),
	`isPinned` boolean NOT NULL DEFAULT false,
	`accessCount` int NOT NULL DEFAULT 0,
	`lastAccessedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `saved_searches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `search_analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`query` varchar(255) NOT NULL,
	`searchType` enum('global','users','badges','marketplace') NOT NULL,
	`resultCount` int NOT NULL DEFAULT 0,
	`clickedResult` varchar(255),
	`resultType` enum('user','badge','item','none'),
	`sessionId` varchar(100),
	`ipAddress` varchar(45),
	`userAgent` text,
	`responseTime` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `search_cache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`query` varchar(255) NOT NULL,
	`searchType` enum('global','users','badges','marketplace') NOT NULL,
	`cachedResults` text NOT NULL,
	`resultCount` int NOT NULL DEFAULT 0,
	`searchCount` int NOT NULL DEFAULT 1,
	`lastAccessedAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_cache_id` PRIMARY KEY(`id`),
	CONSTRAINT `search_cache_query_unique` UNIQUE(`query`)
);
--> statement-breakpoint
CREATE TABLE `search_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`query` varchar(255) NOT NULL,
	`searchType` enum('global','users','badges','marketplace') NOT NULL,
	`resultCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trending_searches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`query` varchar(255) NOT NULL,
	`searchType` enum('global','users','badges','marketplace') NOT NULL,
	`searchCount` int NOT NULL DEFAULT 0,
	`uniqueUsers` int NOT NULL DEFAULT 0,
	`trend` enum('rising','stable','declining') NOT NULL DEFAULT 'stable',
	`trendScore` int NOT NULL DEFAULT 0,
	`period` enum('hourly','daily','weekly','monthly') NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `trending_searches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `saved_searches` ADD CONSTRAINT `saved_searches_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `search_analytics` ADD CONSTRAINT `search_analytics_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `search_history` ADD CONSTRAINT `search_history_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;