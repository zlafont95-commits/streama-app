CREATE TABLE `user_legal_acceptances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`terms_version` varchar(64) NOT NULL,
	`privacy_version` varchar(64) NOT NULL,
	`terms_accepted_at` timestamp NOT NULL,
	`privacy_accepted_at` timestamp NOT NULL,
	`acceptance_source` enum('sign_up','material_update') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_legal_acceptances_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_legal_acceptances_user_id_unique` UNIQUE(`user_id`)
);
