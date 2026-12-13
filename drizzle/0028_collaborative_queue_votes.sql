CREATE TABLE `queue_track_votes` (
  `id` int AUTO_INCREMENT NOT NULL,
  `queue_id` varchar(36) NOT NULL,
  `track_id` varchar(36) NOT NULL,
  `user_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `queue_track_votes_id` PRIMARY KEY(`id`),
  CONSTRAINT `uq_qtv_queue_track_user` UNIQUE(`queue_id`,`track_id`,`user_id`)
);
