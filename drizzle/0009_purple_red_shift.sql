CREATE TABLE `feed_post_comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`postId` int NOT NULL,
	`userId` int NOT NULL,
	`body` varchar(1000) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feed_post_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `feed_comment_post_created_idx` ON `feed_post_comments` (`postId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `feed_comment_owner_idx` ON `feed_post_comments` (`userId`);