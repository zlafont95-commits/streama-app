CREATE TABLE IF NOT EXISTS `feed_post_likes` (
  `id` int AUTO_INCREMENT NOT NULL,
  `postId` int NOT NULL,
  `userId` int NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `feed_post_likes_id_pk` PRIMARY KEY(`id`),
  CONSTRAINT `feed_like_post_user_uq` UNIQUE(`postId`,`userId`)
);
