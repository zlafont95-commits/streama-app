CREATE TABLE IF NOT EXISTS `watch_parties` (
  `id` int AUTO_INCREMENT NOT NULL,
  `hostId` int NOT NULL,
  `title` varchar(160) NOT NULL,
  `contentType` enum('video','stream') NOT NULL,
  `contentId` varchar(255) NOT NULL,
  `contentTitle` varchar(255) NOT NULL,
  `contentThumbnail` varchar(500),
  `isPublic` boolean NOT NULL DEFAULT true,
  `isPlaying` boolean NOT NULL DEFAULT false,
  `positionSeconds` int NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `watch_parties_id_pk` PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `watch_party_members` (
  `id` int AUTO_INCREMENT NOT NULL,
  `partyId` int NOT NULL,
  `userId` int NOT NULL,
  `role` enum('host','participant') NOT NULL DEFAULT 'participant',
  `joinedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `watch_party_members_id_pk` PRIMARY KEY(`id`),
  CONSTRAINT `watch_party_member_uq` UNIQUE(`partyId`,`userId`)
);
