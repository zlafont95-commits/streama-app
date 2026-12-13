CREATE TABLE `license_activations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`license_key_id` int NOT NULL,
	`device_id` varchar(255) NOT NULL,
	`device_name` varchar(255),
	`ip_address` varchar(45),
	`user_agent` text,
	`activated_at` timestamp NOT NULL DEFAULT (now()),
	`last_validated_at` timestamp NOT NULL DEFAULT (now()),
	`deactivated_at` timestamp,
	CONSTRAINT `license_activations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `license_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(255) NOT NULL,
	`user_id` int NOT NULL,
	`status` enum('active','inactive','revoked','expired') NOT NULL DEFAULT 'active',
	`license_type` enum('personal','commercial','enterprise','developer') NOT NULL DEFAULT 'personal',
	`max_instances` int NOT NULL DEFAULT 1,
	`active_instances` int NOT NULL DEFAULT 0,
	`expires_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`revoked_at` timestamp,
	`revoked_reason` text,
	CONSTRAINT `license_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `license_keys_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `license_validation_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`license_key_id` int NOT NULL,
	`validation_type` varchar(50) NOT NULL,
	`status` varchar(50) NOT NULL,
	`reason` text,
	`ip_address` varchar(45),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `license_validation_logs_id` PRIMARY KEY(`id`)
);
