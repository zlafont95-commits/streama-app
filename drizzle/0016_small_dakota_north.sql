CREATE TABLE `playlist_contributions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`user_id` int NOT NULL,
	`action` varchar(50) NOT NULL,
	`track_id` varchar(255),
	`track_title` varchar(255),
	`track_artist` varchar(255),
	`details` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `playlist_contributions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `playlist_realtime_sync` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`user_id` int NOT NULL,
	`connection_id` varchar(100) NOT NULL,
	`last_sync_at` timestamp NOT NULL DEFAULT (now()),
	`is_active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `playlist_realtime_sync_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `playlist_version_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`version_number` int NOT NULL,
	`snapshot` text NOT NULL,
	`changed_by` int NOT NULL,
	`change_description` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `playlist_version_history_id` PRIMARY KEY(`id`)
);
