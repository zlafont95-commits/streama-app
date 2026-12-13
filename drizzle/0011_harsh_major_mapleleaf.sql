CREATE TABLE `pet_card_grading` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`owner_id` int NOT NULL,
	`status` enum('draft','requested','provider_confirmed','graded','cancelled','unavailable') NOT NULL DEFAULT 'draft',
	`provider` varchar(80),
	`provider_reference` varchar(255),
	`grade` varchar(40),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_card_grading_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_listings` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`seller_id` int NOT NULL,
	`listing_type` enum('fixed','auction','bid_request') NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`asking_amount_cents` int NOT NULL,
	`status` enum('draft','active','reserved','sold','cancelled','expired','unavailable') NOT NULL DEFAULT 'draft',
	`expires_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_card_listings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_meme_captions` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`tone` enum('wholesome','playful','lore') NOT NULL,
	`caption` varchar(280) NOT NULL,
	`source` enum('owner','assistant') NOT NULL,
	`selected` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_card_meme_captions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_print_jobs` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`owner_id` int NOT NULL,
	`finish` enum('matte','glossy','holofoil','embossed') NOT NULL,
	`status` enum('draft','requested','provider_confirmed','fulfilled','cancelled','unavailable') NOT NULL DEFAULT 'draft',
	`provider` varchar(80),
	`provider_reference` varchar(255),
	`verification_token` varchar(128) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_card_print_jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_provenance` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`event_type` enum('minted','caption_locked','listed','listing_cancelled','trade_proposed','trade_completed','print_requested','condition_preserved') NOT NULL,
	`actor_id` int NOT NULL,
	`payload_fingerprint` varchar(128) NOT NULL,
	`ipfs_cid` varchar(128),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_card_provenance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_sets` (
	`id` varchar(36) NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` varchar(500),
	`status` enum('draft','active','retired') NOT NULL DEFAULT 'draft',
	`starts_at` timestamp,
	`ends_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_card_sets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_trade_items` (
	`id` varchar(36) NOT NULL,
	`trade_id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`offered_by_user_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_card_trade_items_id` PRIMARY KEY(`id`),
	CONSTRAINT `pet_card_trade_item_uq` UNIQUE(`trade_id`,`card_id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_trades` (
	`id` varchar(36) NOT NULL,
	`proposer_id` int NOT NULL,
	`recipient_id` int NOT NULL,
	`status` enum('draft','pending','accepted','declined','cancelled','expired','unavailable') NOT NULL DEFAULT 'draft',
	`expires_at` timestamp,
	`accepted_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_card_trades_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_card_transactions` (
	`id` varchar(36) NOT NULL,
	`card_id` varchar(36) NOT NULL,
	`listing_id` varchar(36),
	`buyer_id` int NOT NULL,
	`seller_id` int NOT NULL,
	`gross_amount_cents` int NOT NULL,
	`seller_amount_cents` int NOT NULL,
	`platform_amount_cents` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`provider` enum('stripe_connect','paypal_marketplace','unavailable') NOT NULL DEFAULT 'unavailable',
	`provider_reference` varchar(255),
	`status` enum('pending','provider_confirmed','fulfilled','refunded','failed','unavailable') NOT NULL DEFAULT 'unavailable',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_card_transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_meme_cards` (
	`id` varchar(36) NOT NULL,
	`companion_id` int NOT NULL,
	`owner_id` int NOT NULL,
	`serial_number` varchar(80) NOT NULL,
	`status` enum('draft','minted','listed','locked','retired') NOT NULL DEFAULT 'draft',
	`rarity` enum('common','uncommon','rare','epic','mythic') NOT NULL,
	`rarity_score` int NOT NULL,
	`condition` enum('mint','played','preserved') NOT NULL DEFAULT 'mint',
	`generation` int NOT NULL DEFAULT 1,
	`card_set_id` varchar(36),
	`selected_caption_id` varchar(36),
	`card_art_mode` enum('standard','holograph') NOT NULL DEFAULT 'holograph',
	`metadata_snapshot` text NOT NULL,
	`metadata_fingerprint` varchar(128) NOT NULL,
	`qr_nonce` varchar(96) NOT NULL,
	`provenance_cid` varchar(128),
	`provenance_status` enum('pending','pinned','unavailable') NOT NULL DEFAULT 'pending',
	`minted_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pet_meme_cards_id` PRIMARY KEY(`id`),
	CONSTRAINT `pet_meme_cards_companion_id_unique` UNIQUE(`companion_id`),
	CONSTRAINT `pet_meme_cards_serial_number_unique` UNIQUE(`serial_number`)
);
--> statement-breakpoint
CREATE INDEX `pet_card_grading_card_idx` ON `pet_card_grading` (`card_id`);--> statement-breakpoint
CREATE INDEX `pet_card_listing_card_status_idx` ON `pet_card_listings` (`card_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_listing_seller_status_idx` ON `pet_card_listings` (`seller_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_caption_card_idx` ON `pet_card_meme_captions` (`card_id`);--> statement-breakpoint
CREATE INDEX `pet_card_print_owner_status_idx` ON `pet_card_print_jobs` (`owner_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_provenance_card_created_idx` ON `pet_card_provenance` (`card_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `pet_card_trade_item_trade_idx` ON `pet_card_trade_items` (`trade_id`);--> statement-breakpoint
CREATE INDEX `pet_card_trade_recipient_status_idx` ON `pet_card_trades` (`recipient_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_trade_proposer_status_idx` ON `pet_card_trades` (`proposer_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_transaction_card_idx` ON `pet_card_transactions` (`card_id`);--> statement-breakpoint
CREATE INDEX `pet_card_transaction_seller_idx` ON `pet_card_transactions` (`seller_id`);--> statement-breakpoint
CREATE INDEX `pet_card_owner_status_idx` ON `pet_meme_cards` (`owner_id`,`status`);--> statement-breakpoint
CREATE INDEX `pet_card_set_idx` ON `pet_meme_cards` (`card_set_id`);