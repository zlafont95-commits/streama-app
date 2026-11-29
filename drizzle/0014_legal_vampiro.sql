CREATE TABLE `episode_ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`episode_id` int NOT NULL,
	`rating` int NOT NULL,
	`review` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `episode_ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `episode_series` (
	`id` int AUTO_INCREMENT NOT NULL,
	`episode_id` int NOT NULL,
	`series_id` int NOT NULL,
	`episode_order_in_series` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `episode_series_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`podcast_id` int NOT NULL,
	`rating` int NOT NULL,
	`review` text,
	`is_verified_listener` boolean NOT NULL DEFAULT false,
	`helpful_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_series` (
	`id` int AUTO_INCREMENT NOT NULL,
	`podcast_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`season_number` int,
	`episode_count` int NOT NULL DEFAULT 0,
	`cover_art_url` varchar(500),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_series_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`podcast_id` int NOT NULL,
	`notify_on_new_episode` boolean NOT NULL DEFAULT true,
	`auto_download` boolean NOT NULL DEFAULT false,
	`subscribed_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `podcast_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`episode_id` int NOT NULL,
	`transcription_text` text NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`is_auto_generated` boolean NOT NULL DEFAULT true,
	`confidence` int NOT NULL DEFAULT 0,
	`timestamped_segments` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_transcriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `podcast_transcriptions_episode_id_unique` UNIQUE(`episode_id`)
);
--> statement-breakpoint
ALTER TABLE `episode_ratings` ADD CONSTRAINT `episode_ratings_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_ratings` ADD CONSTRAINT `episode_ratings_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_series` ADD CONSTRAINT `episode_series_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_series` ADD CONSTRAINT `episode_series_series_id_podcast_series_id_fk` FOREIGN KEY (`series_id`) REFERENCES `podcast_series`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_ratings` ADD CONSTRAINT `podcast_ratings_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_ratings` ADD CONSTRAINT `podcast_ratings_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_series` ADD CONSTRAINT `podcast_series_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_subscriptions` ADD CONSTRAINT `podcast_subscriptions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_subscriptions` ADD CONSTRAINT `podcast_subscriptions_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_transcriptions` ADD CONSTRAINT `podcast_transcriptions_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;