CREATE TABLE `audio_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`profileName` varchar(100) NOT NULL,
	`deviceType` enum('headphones','speakers','earbuds','car','custom') NOT NULL,
	`hearingTestId` int,
	`eqSettings` text,
	`preset` varchar(50),
	`isActive` boolean NOT NULL DEFAULT false,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audio_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hearing_tests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`testDate` timestamp NOT NULL DEFAULT (now()),
	`frequencyResults` text NOT NULL,
	`leftEarResults` text,
	`rightEarResults` text,
	`overallScore` int,
	`hearingAge` int,
	`recommendations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `hearing_tests_id` PRIMARY KEY(`id`)
);
