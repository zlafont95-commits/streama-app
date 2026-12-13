CREATE TABLE `collaborative_music_queues` (
	`id` varchar(36) NOT NULL,
	`name` varchar(200) NOT NULL,
	`host_id` int NOT NULL,
	`is_dj_mode` boolean NOT NULL DEFAULT false,
	`dj_settings` json,
	`current_volume` int DEFAULT 80,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `collaborative_music_queues_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `queue_participants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`queue_id` varchar(36) NOT NULL,
	`user_id` int NOT NULL,
	`role` varchar(20) NOT NULL DEFAULT 'guest',
	`joined_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queue_participants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `queue_tracks` (
	`id` varchar(36) NOT NULL,
	`queue_id` varchar(36) NOT NULL,
	`track_id` varchar(100) NOT NULL,
	`track_title` varchar(300) NOT NULL,
	`track_artist` varchar(300),
	`track_duration` int,
	`added_by` int NOT NULL,
	`position` int NOT NULL,
	`votes` int NOT NULL DEFAULT 0,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queue_tracks_id` PRIMARY KEY(`id`)
);
