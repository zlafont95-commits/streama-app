CREATE TABLE IF NOT EXISTS `user_friendships` (
  `id` int AUTO_INCREMENT NOT NULL,
  `requesterId` int NOT NULL,
  `recipientId` int NOT NULL,
  `status` enum('pending','accepted','declined','blocked') NOT NULL DEFAULT 'pending',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `respondedAt` timestamp NULL,
  CONSTRAINT `user_friendships_id_pk` PRIMARY KEY(`id`),
  CONSTRAINT `friendship_direction_uq` UNIQUE(`requesterId`,`recipientId`)
);

CREATE TABLE IF NOT EXISTS `friend_activities` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userId` int NOT NULL,
  `activityType` enum('song','video','playlist','session') NOT NULL,
  `title` varchar(255) NOT NULL,
  `detail` varchar(500),
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `friend_activities_id_pk` PRIMARY KEY(`id`)
);
