-- Consent-first LiveKit call room metadata. LiveKit secrets and signed JWTs never enter this schema.
CREATE TABLE IF NOT EXISTS `video_call_rooms` (
  `id` int NOT NULL AUTO_INCREMENT,
  `hostId` int NOT NULL,
  `roomName` varchar(180) NOT NULL,
  `title` varchar(160) NOT NULL,
  `status` enum('waiting','active','ended') NOT NULL DEFAULT 'waiting',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `startedAt` timestamp NULL,
  `endedAt` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `video_call_room_name_uq` (`roomName`)
);

CREATE TABLE IF NOT EXISTS `video_call_participants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `callId` int NOT NULL,
  `userId` int NOT NULL,
  `status` enum('pending','accepted','declined','left') NOT NULL DEFAULT 'pending',
  `invitedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `respondedAt` timestamp NULL,
  `joinedAt` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `video_call_participant_uq` (`callId`,`userId`)
);
