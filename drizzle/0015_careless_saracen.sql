CREATE TABLE `audioFiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`chapterNumber` int DEFAULT 0,
	`chapterTitle` varchar(500),
	`audioUrl` varchar(500) NOT NULL,
	`audioKey` varchar(255) NOT NULL,
	`durationSeconds` int,
	`narratorVoice` varchar(100) DEFAULT 'default',
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audioFiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audioSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`audioFileId` int NOT NULL,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`endedAt` timestamp,
	`positionSeconds` int DEFAULT 0,
	`isCompleted` enum('true','false') DEFAULT 'false',
	`narratorFeedback` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audioSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`author` varchar(255),
	`description` text,
	`content` text,
	`source` varchar(100) NOT NULL,
	`sourceId` varchar(255),
	`sourceUrl` varchar(500),
	`coverImageUrl` varchar(500),
	`language` varchar(10) DEFAULT 'en',
	`publicationYear` int,
	`wordCount` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `books_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historicalContent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`author` varchar(255),
	`description` text,
	`content` text,
	`contentType` enum('article','biography','timeline','document','speech','historical_fiction') NOT NULL,
	`period` varchar(255),
	`startYear` int,
	`endYear` int,
	`location` varchar(255),
	`historicalFigures` text,
	`tags` text,
	`source` varchar(100) NOT NULL,
	`sourceId` varchar(255),
	`sourceUrl` varchar(500),
	`coverImageUrl` varchar(500),
	`language` varchar(10) DEFAULT 'en',
	`wordCount` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `historicalContent_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historicalTimelines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`historicalContentId` int NOT NULL,
	`eventTitle` varchar(500) NOT NULL,
	`eventDate` varchar(100),
	`year` int,
	`month` int,
	`day` int,
	`description` text,
	`imageUrl` varchar(500),
	`location` varchar(255),
	`significance` varchar(100),
	`sequenceOrder` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historicalTimelines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historicalVisuals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`historicalContentId` int NOT NULL,
	`timestamp` int,
	`imageUrl` varchar(500) NOT NULL,
	`imageKey` varchar(255) NOT NULL,
	`visualType` enum('period_artwork','historical_photo','map','portrait','document','reconstruction') NOT NULL,
	`caption` text,
	`historicalContext` text,
	`period` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historicalVisuals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streams` (
	`id` varchar(36) NOT NULL,
	`creatorId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`streamType` enum('video','audio_dj','ai_drop') NOT NULL,
	`playbackUrl` text NOT NULL,
	`protocol` enum('hls','webrtc','direct') NOT NULL DEFAULT 'hls',
	`coverArtUrl` text,
	`isLive` boolean NOT NULL DEFAULT true,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `streams_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userBookmarks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bookId` int NOT NULL,
	`positionSeconds` int NOT NULL DEFAULT 0,
	`label` varchar(255),
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userBookmarks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userCreations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`voiceTranscription` text,
	`visualPrompt` text,
	`imageUrl` varchar(500),
	`imageKey` varchar(255),
	`visualStyle` varchar(100) DEFAULT 'cinematic',
	`emotionalTone` varchar(255),
	`confidenceScore` int,
	`title` varchar(500),
	`description` text,
	`isPublic` enum('true','false') DEFAULT 'false',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userCreations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userLibrary` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bookId` int NOT NULL,
	`status` enum('reading','completed','archived') DEFAULT 'reading',
	`currentChapter` int DEFAULT 0,
	`currentPosition` int DEFAULT 0,
	`readingProgress` int DEFAULT 0,
	`notes` text,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	`lastReadAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userLibrary_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userPlans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`plan` enum('free','premium') NOT NULL DEFAULT 'free',
	`stripeCustomerId` varchar(255),
	`stripeSubscriptionId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPlans_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPlans_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`narratorVoiceId` varchar(120),
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`playbackSpeed` varchar(10) NOT NULL DEFAULT '1',
	`visualStyle` varchar(100) NOT NULL DEFAULT 'cinematic',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `visualPrefetchMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`bookId` int,
	`eventType` enum('cache_hit','cache_miss','generation_error') NOT NULL,
	`source` enum('foreground','prefetch') NOT NULL,
	`cacheKey` varchar(64) NOT NULL,
	`durationMs` int NOT NULL DEFAULT 0,
	`queueWaitMs` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `visualPrefetchMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `voiceAnalysis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creationId` int NOT NULL,
	`audioUrl` varchar(500),
	`audioKey` varchar(255),
	`durationSeconds` int,
	`primaryEmotion` varchar(100),
	`emotionScores` text,
	`tone` varchar(100),
	`pace` varchar(100),
	`intensity` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `voiceAnalysis_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `audioFiles` ADD CONSTRAINT `audioFiles_bookId_books_id_fk` FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audioSessions` ADD CONSTRAINT `audioSessions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audioSessions` ADD CONSTRAINT `audioSessions_audioFileId_audioFiles_id_fk` FOREIGN KEY (`audioFileId`) REFERENCES `audioFiles`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `historicalTimelines` ADD CONSTRAINT `historicalTimelines_historicalContentId_historicalContent_id_fk` FOREIGN KEY (`historicalContentId`) REFERENCES `historicalContent`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `historicalVisuals` ADD CONSTRAINT `historicalVisuals_historicalContentId_historicalContent_id_fk` FOREIGN KEY (`historicalContentId`) REFERENCES `historicalContent`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `streams` ADD CONSTRAINT `streams_creatorId_users_id_fk` FOREIGN KEY (`creatorId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userBookmarks` ADD CONSTRAINT `userBookmarks_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userBookmarks` ADD CONSTRAINT `userBookmarks_bookId_books_id_fk` FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userCreations` ADD CONSTRAINT `userCreations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userLibrary` ADD CONSTRAINT `userLibrary_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userLibrary` ADD CONSTRAINT `userLibrary_bookId_books_id_fk` FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userPlans` ADD CONSTRAINT `userPlans_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD CONSTRAINT `userPreferences_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `visualPrefetchMetrics` ADD CONSTRAINT `visualPrefetchMetrics_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `voiceAnalysis` ADD CONSTRAINT `voiceAnalysis_creationId_userCreations_id_fk` FOREIGN KEY (`creationId`) REFERENCES `userCreations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `visual_prefetch_user_created_at_idx` ON `visualPrefetchMetrics` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `visual_prefetch_created_at_idx` ON `visualPrefetchMetrics` (`createdAt`);