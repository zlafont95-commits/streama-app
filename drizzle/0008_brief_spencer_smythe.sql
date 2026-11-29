ALTER TABLE `users` ADD `presenceVisibility` enum('hidden','friends') DEFAULT 'hidden' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `lastPresenceAt` timestamp;