CREATE TABLE `cross_platform_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_name` varchar(255) NOT NULL,
	`group_description` text,
	`created_by` int NOT NULL,
	`platforms` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `cross_platform_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_id` int NOT NULL,
	`sender_user_id` int NOT NULL,
	`message_content` text NOT NULL,
	`platform_source` varchar(100),
	`media_urls` text,
	`synced_to_platforms` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `group_chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_id` int NOT NULL,
	`from_user_id` int NOT NULL,
	`to_user_identifier` varchar(255),
	`target_platforms` text,
	`invite_message` text,
	`status` varchar(50) DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	`expires_at` timestamp,
	`accepted_at` timestamp,
	CONSTRAINT `group_invites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_integrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform_name` varchar(100) NOT NULL,
	`oauth_client_id` varchar(500),
	`oauth_client_secret` varchar(500),
	`api_key` varchar(500),
	`api_secret` varchar(500),
	`redirect_uri` varchar(500),
	`scopes` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `platform_integrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_integrations_platform_name_unique` UNIQUE(`platform_name`)
);
--> statement-breakpoint
CREATE TABLE `podcast_episodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`podcast_id` int NOT NULL,
	`episode_number` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`audio_file_url` varchar(500) NOT NULL,
	`duration_seconds` int,
	`is_published` boolean DEFAULT false,
	`total_listens` int DEFAULT 0,
	`published_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `podcast_episodes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_listeners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`episode_id` int NOT NULL,
	`listen_duration_seconds` int,
	`is_completed` boolean DEFAULT false,
	`rating` int,
	`review` text,
	`listening_started_at` timestamp,
	`listening_completed_at` timestamp,
	CONSTRAINT `podcast_listeners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcasts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creator_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`cover_art_url` varchar(500),
	`category` varchar(100),
	`is_published` boolean DEFAULT false,
	`total_episodes` int DEFAULT 0,
	`total_listeners` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `podcasts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_leaderboard` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`rank` int,
	`total_points` int,
	`current_tier` varchar(50),
	`weekly_points` int DEFAULT 0,
	`monthly_points` int DEFAULT 0,
	`last_updated` timestamp DEFAULT (now()),
	CONSTRAINT `points_leaderboard_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_tiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tier_name` text NOT NULL,
	`min_points` int NOT NULL,
	`max_points` int,
	`badge_url` text,
	`benefits` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `points_tiers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_platform_connections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`platform_name` varchar(100) NOT NULL,
	`platform_user_id` varchar(255) NOT NULL,
	`platform_username` varchar(255),
	`access_token` text,
	`refresh_token` text,
	`token_expires_at` timestamp,
	`is_active` boolean DEFAULT true,
	`connected_at` timestamp DEFAULT (now()),
	`disconnected_at` timestamp,
	CONSTRAINT `user_platform_connections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_points_balance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`total_points` int DEFAULT 0,
	`current_tier` text,
	`last_updated` timestamp DEFAULT (now()),
	CONSTRAINT `user_points_balance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `cross_platform_groups` ADD CONSTRAINT `cross_platform_groups_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_chat_messages` ADD CONSTRAINT `group_chat_messages_group_id_cross_platform_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_chat_messages` ADD CONSTRAINT `group_chat_messages_sender_user_id_users_id_fk` FOREIGN KEY (`sender_user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_invites` ADD CONSTRAINT `group_invites_group_id_cross_platform_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_invites` ADD CONSTRAINT `group_invites_from_user_id_users_id_fk` FOREIGN KEY (`from_user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_episodes` ADD CONSTRAINT `podcast_episodes_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_listeners` ADD CONSTRAINT `podcast_listeners_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_listeners` ADD CONSTRAINT `podcast_listeners_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcasts` ADD CONSTRAINT `podcasts_creator_id_users_id_fk` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `points_leaderboard` ADD CONSTRAINT `points_leaderboard_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_platform_connections` ADD CONSTRAINT `user_platform_connections_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_points_balance` ADD CONSTRAINT `user_points_balance_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;