CREATE TABLE `chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	`message` text NOT NULL,
	`messageType` enum('text','system','notification') NOT NULL DEFAULT 'text',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_join_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','accepted','declined') NOT NULL DEFAULT 'pending',
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	CONSTRAINT `group_join_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int,
	`recipientEmail` varchar(320),
	`platform` varchar(50) NOT NULL,
	`status` enum('pending','accepted','declined') NOT NULL DEFAULT 'pending',
	`message` text,
	`groupId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invitations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stream_access_control` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` int NOT NULL,
	`userId` int NOT NULL,
	`accessType` enum('free','paid','points_redeemed') NOT NULL,
	`paymentId` int,
	`pointsRedemptionId` int,
	`accessGrantedAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `stream_access_control_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streaming_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`hostId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`currentSongId` varchar(255),
	`currentVideoId` varchar(255),
	`isLive` boolean NOT NULL DEFAULT true,
	`streamType` enum('audio','video','mixed') NOT NULL DEFAULT 'mixed',
	`requiresPayment` boolean NOT NULL DEFAULT false,
	`paymentRequired` int,
	`pointsRequired` int,
	`maxParticipants` int,
	`currentParticipants` int NOT NULL DEFAULT 0,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`endedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `streaming_sessions_id` PRIMARY KEY(`id`)
);
