CREATE TABLE `user_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reporterId` int NOT NULL,
	`reportedUserId` int NOT NULL,
	`reason` enum('harassment','spam','impersonation','safety','other') NOT NULL,
	`details` varchar(1000),
	`status` enum('pending') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_report_unique_uq` UNIQUE(`reporterId`,`reportedUserId`,`reason`)
);
--> statement-breakpoint
CREATE INDEX `user_report_reporter_idx` ON `user_reports` (`reporterId`);