CREATE TABLE `featured_artists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`artistId` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`bio` text,
	`avatar` varchar(500),
	`followers` int NOT NULL DEFAULT 0,
	`totalPlays` int NOT NULL DEFAULT 0,
	`isVerified` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `featured_artists_id` PRIMARY KEY(`id`),
	CONSTRAINT `featured_artists_artistId_unique` UNIQUE(`artistId`)
);
--> statement-breakpoint
CREATE TABLE `featured_playlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlistId` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`thumbnail` varchar(500),
	`trackCount` int NOT NULL DEFAULT 0,
	`views` int NOT NULL DEFAULT 0,
	`curator` varchar(255),
	`genre` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `featured_playlists_id` PRIMARY KEY(`id`),
	CONSTRAINT `featured_playlists_playlistId_unique` UNIQUE(`playlistId`)
);
--> statement-breakpoint
CREATE TABLE `recommended_tracks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`trackId` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`album` varchar(255),
	`thumbnail` varchar(500),
	`duration` int,
	`genre` varchar(100),
	`mood` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recommended_tracks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trending_tracks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`trackId` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`album` varchar(255),
	`thumbnail` varchar(500),
	`duration` int,
	`views` int NOT NULL DEFAULT 0,
	`plays` int NOT NULL DEFAULT 0,
	`likes` int NOT NULL DEFAULT 0,
	`rank` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trending_tracks_id` PRIMARY KEY(`id`),
	CONSTRAINT `trending_tracks_trackId_unique` UNIQUE(`trackId`)
);
--> statement-breakpoint
CREATE TABLE `user_recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`trackId` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`reason` varchar(255),
	`score` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_recommendations_id` PRIMARY KEY(`id`)
);
