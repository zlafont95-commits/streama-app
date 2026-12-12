CREATE TABLE `streama_assistant_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`signal` enum('helpful','not_helpful') NOT NULL,
	`routeCategory` enum('discover','music','video','podcast','social','library','settings','general') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `streama_assistant_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streama_assistant_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`enabled` boolean NOT NULL DEFAULT false,
	`learningEnabled` boolean NOT NULL DEFAULT false,
	`responseStyle` enum('concise','balanced','detailed') NOT NULL DEFAULT 'balanced',
	`enabledAt` timestamp,
	`disabledAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `streama_assistant_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `streama_assistant_profiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE INDEX `assistant_feedback_owner_created_idx` ON `streama_assistant_feedback` (`userId`,`createdAt`);