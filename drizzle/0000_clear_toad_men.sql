CREATE TABLE `account_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`theme` enum('system','dark','light') NOT NULL DEFAULT 'system',
	`compactMode` boolean NOT NULL DEFAULT false,
	`autoplay` boolean NOT NULL DEFAULT true,
	`shareListeningActivity` boolean NOT NULL DEFAULT false,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `account_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `account_preferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`icon` varchar(500),
	`category` varchar(50) NOT NULL,
	`requirement` int NOT NULL,
	`requirement_type` varchar(50) NOT NULL,
	`reward_points` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`),
	CONSTRAINT `achievements_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `active_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('online','away','offline') NOT NULL DEFAULT 'online',
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `active_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `active_users_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `audio_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`profileName` varchar(100) NOT NULL,
	`deviceType` enum('headphones','speakers','earbuds','car','custom') NOT NULL,
	`hearingTestId` int,
	`eqSettings` text,
	`preset` varchar(50),
	`isActive` boolean NOT NULL DEFAULT false,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audio_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collaborative_music_queues` (
	`id` varchar(36) NOT NULL,
	`name` varchar(200) NOT NULL,
	`host_id` int NOT NULL,
	`is_dj_mode` boolean NOT NULL DEFAULT false,
	`dj_settings` json,
	`current_volume` int DEFAULT 80,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `collaborative_music_queues_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collaborative_playlist_activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlistId` int NOT NULL,
	`actorId` int NOT NULL,
	`action` enum('collaborator_invited','collaborator_removed','collaborator_role_changed','tracks_updated') NOT NULL,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collaborative_playlist_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collaborative_playlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlistId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','editor','viewer') NOT NULL DEFAULT 'viewer',
	`invitedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collaborative_playlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_battles` (
	`id` varchar(36) NOT NULL,
	`initiator_user_id` int NOT NULL,
	`opponent_user_id` int NOT NULL,
	`status` enum('pending','ready','resolved','cancelled','expired') NOT NULL DEFAULT 'pending',
	`resolution_seed` varchar(96) NOT NULL,
	`winner_user_id` int,
	`summary` text,
	`expires_at` timestamp NOT NULL,
	`resolved_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_battles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_breeding_participants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` varchar(36) NOT NULL,
	`user_id` int NOT NULL,
	`parent_companion_id` int NOT NULL,
	`status` enum('invited','accepted','withdrawn') NOT NULL DEFAULT 'invited',
	`joined_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_breeding_participants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_breeding_sessions` (
	`id` varchar(36) NOT NULL,
	`initiator_user_id` int NOT NULL,
	`status` enum('pending','ready','completed','cancelled','expired') NOT NULL DEFAULT 'pending',
	`maximum_parents` int NOT NULL DEFAULT 3,
	`resolution_seed` varchar(96) NOT NULL,
	`lineage_id` varchar(36),
	`expires_at` timestamp NOT NULL,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_breeding_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_collectibles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companionId` int NOT NULL,
	`ownerId` int NOT NULL,
	`status` enum('eligible','approved') NOT NULL DEFAULT 'eligible',
	`termsVersion` varchar(64),
	`ownerConsentAt` timestamp,
	`metadataSnapshot` text,
	`metadataFingerprint` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companion_collectibles_id` PRIMARY KEY(`id`),
	CONSTRAINT `companion_collectibles_companionId_unique` UNIQUE(`companionId`)
);
--> statement-breakpoint
CREATE TABLE `companion_interactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companionId` int NOT NULL,
	`interactionType` enum('selected','pet','discovery','liked_song','playlist_updated','watch_party','group_activity','reward_claimed','reflection_requested') NOT NULL,
	`experienceEarned` int NOT NULL DEFAULT 0,
	`sourceKey` varchar(255),
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_interactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_invitations` (
	`id` varchar(36) NOT NULL,
	`invitation_type` enum('battle','breed') NOT NULL,
	`session_id` varchar(36) NOT NULL,
	`inviter_user_id` int NOT NULL,
	`recipient_user_id` int NOT NULL,
	`status` enum('pending','accepted','declined','cancelled','expired') NOT NULL DEFAULT 'pending',
	`expires_at` timestamp NOT NULL,
	`responded_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_invitations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_lineages` (
	`id` varchar(36) NOT NULL,
	`parent_signature` varchar(255) NOT NULL,
	`inherited_skills` text NOT NULL,
	`trait_profile` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `companion_lineages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_nearby_presence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`proximity_cell` varchar(96) NOT NULL,
	`range_preset` enum('same_cell','nearby_community','friends_only') NOT NULL DEFAULT 'same_cell',
	`activity_status` enum('available','busy') NOT NULL DEFAULT 'available',
	`enabled` boolean NOT NULL DEFAULT true,
	`expires_at` timestamp NOT NULL,
	`last_seen_at` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companion_nearby_presence_id` PRIMARY KEY(`id`),
	CONSTRAINT `companion_nearby_presence_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `companion_offspring` (
	`id` varchar(36) NOT NULL,
	`owner_user_id` int NOT NULL,
	`lineage_id` varchar(36) NOT NULL,
	`display_name` varchar(64) NOT NULL,
	`pet_type` enum('lumina','rhythmix','sonicwing','harmonia','echoform','hybrid') NOT NULL DEFAULT 'hybrid',
	`primary_skill` varchar(64) NOT NULL,
	`supporting_skills` text NOT NULL,
	`trait_profile` text NOT NULL,
	`level` int NOT NULL DEFAULT 1,
	`experience` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companion_offspring_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companion_skill_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companionId` int NOT NULL,
	`skill` enum('discovery_sense','queue_flow','party_pulse','social_harmony','echo_memory') NOT NULL,
	`level` int NOT NULL DEFAULT 1,
	`experience` int NOT NULL DEFAULT 0,
	`unlocked` boolean NOT NULL DEFAULT true,
	`lastUsedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companion_skill_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `connected_devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`deviceName` varchar(255) NOT NULL,
	`deviceType` varchar(50) NOT NULL,
	`deviceId` varchar(255) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT false,
	`lastConnected` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `connected_devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `connected_devices_deviceId_unique` UNIQUE(`deviceId`)
);
--> statement-breakpoint
CREATE TABLE `creator_catalog_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`mediaType` enum('track','video','podcast') NOT NULL,
	`title` varchar(255) NOT NULL,
	`creatorName` varchar(255) NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`artworkUrl` varchar(500),
	`rightsAttested` boolean NOT NULL DEFAULT false,
	`rightsStatement` text,
	`moderationStatus` enum('draft','submitted','approved','rejected','revoked') NOT NULL DEFAULT 'draft',
	`moderationNote` text,
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `creator_catalog_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cross_app_playlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`createdBy` int NOT NULL,
	`content` text,
	`isPublic` boolean NOT NULL DEFAULT false,
	`collaborators` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cross_app_playlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cross_platform_group_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_id` int NOT NULL,
	`user_id` int NOT NULL,
	`role` enum('owner','member') NOT NULL DEFAULT 'member',
	`joined_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cross_platform_group_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `cross_platform_group_members_group_user_unique` UNIQUE(`group_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `cross_platform_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_name` varchar(255) NOT NULL,
	`group_description` text,
	`created_by` int NOT NULL,
	`platforms` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `cross_platform_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `daily_engagement_metrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`date` varchar(10) NOT NULL,
	`songs_streamed` int NOT NULL DEFAULT 0,
	`videos_watched` int NOT NULL DEFAULT 0,
	`podcasts_listened` int NOT NULL DEFAULT 0,
	`points_earned` int NOT NULL DEFAULT 0,
	`session_count` int NOT NULL DEFAULT 0,
	`total_session_duration` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `daily_engagement_metrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `episode_ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`episode_id` int NOT NULL,
	`rating` int NOT NULL,
	`review` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `episode_ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `episode_series` (
	`id` int AUTO_INCREMENT NOT NULL,
	`episode_id` int NOT NULL,
	`series_id` int NOT NULL,
	`episode_order_in_series` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `episode_series_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `external_app_integrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`appName` varchar(100) NOT NULL,
	`accessToken` text,
	`refreshToken` text,
	`expiresAt` timestamp,
	`isConnected` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `external_app_integrations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `feed_post_likes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`postId` int NOT NULL,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `feed_post_likes_id` PRIMARY KEY(`id`),
	CONSTRAINT `feed_like_post_user_uq` UNIQUE(`postId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `feed_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contentType` enum('song','video','playlist','mix','group_activity') NOT NULL,
	`contentId` varchar(255) NOT NULL,
	`contentSource` varchar(50) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`thumbnail` varchar(500),
	`likes` int NOT NULL DEFAULT 0,
	`shares` int NOT NULL DEFAULT 0,
	`comments` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `feed_posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `friend_activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`activityType` enum('song','video','playlist','session') NOT NULL,
	`title` varchar(255) NOT NULL,
	`detail` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `friend_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_id` int NOT NULL,
	`sender_user_id` int NOT NULL,
	`message_content` text NOT NULL,
	`platform_source` varchar(100),
	`media_urls` text,
	`synced_to_platforms` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `group_chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`group_id` int NOT NULL,
	`from_user_id` int NOT NULL,
	`to_user_identifier` varchar(255),
	`target_platforms` text,
	`invite_message` text,
	`status` varchar(50) DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	`expires_at` timestamp,
	`accepted_at` timestamp,
	CONSTRAINT `group_invites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','moderator','member') NOT NULL DEFAULT 'member',
	`joinedVia` varchar(50) NOT NULL DEFAULT 'direct',
	`nickname` varchar(50),
	`isMuted` boolean NOT NULL DEFAULT false,
	`isBanned` boolean NOT NULL DEFAULT false,
	`notificationsEnabled` boolean NOT NULL DEFAULT true,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`lastActiveAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `group_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hearing_tests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`testDate` timestamp NOT NULL DEFAULT (now()),
	`frequencyResults` text NOT NULL,
	`leftEarResults` text,
	`rightEarResults` text,
	`overallScore` int,
	`hearingAge` int,
	`recommendations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `hearing_tests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `liked_songs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`songId` varchar(255) NOT NULL,
	`songTitle` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`album` varchar(255),
	`likedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `liked_songs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `listening_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`songId` varchar(255) NOT NULL,
	`songTitle` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`album` varchar(255),
	`duration` int,
	`playedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listening_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('group_invite','friend_request','message','points_earned','tier_upgrade','subscription_expiring','referral_bonus','achievement_unlocked','podcast_new_episode','payment_received','system_alert') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`action_url` varchar(500),
	`metadata` text,
	`is_read` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`read_at` timestamp,
	`expires_at` timestamp,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`paymentMethod` varchar(50) NOT NULL,
	`subscriptionTier` enum('free','premium_monthly','premium_yearly','student','family'),
	`stripePaymentIntentId` varchar(255),
	`stripeSessionId` varchar(255),
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `platform_integrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform_name` varchar(100) NOT NULL,
	`oauth_client_id` varchar(500),
	`oauth_client_secret` varchar(500),
	`apiKey` text,
	`apiSecret` text,
	`redirect_uri` varchar(500),
	`scopes` text,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `platform_integrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_integrations_platform_name_unique` UNIQUE(`platform_name`)
);
--> statement-breakpoint
CREATE TABLE `playlist_contributions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`user_id` int NOT NULL,
	`action` varchar(50) NOT NULL,
	`track_id` varchar(255),
	`track_title` varchar(255),
	`track_artist` varchar(255),
	`details` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `playlist_contributions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `playlist_realtime_sync` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`user_id` int NOT NULL,
	`connection_id` varchar(100) NOT NULL,
	`last_sync_at` timestamp NOT NULL DEFAULT (now()),
	`is_active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `playlist_realtime_sync_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `playlist_version_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`playlist_id` int NOT NULL,
	`version_number` int NOT NULL,
	`snapshot` text NOT NULL,
	`changed_by` int NOT NULL,
	`change_description` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `playlist_version_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `playlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`songs` text,
	`isPublic` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `playlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_episodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`podcast_id` int NOT NULL,
	`episode_number` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`audio_file_url` varchar(500) NOT NULL,
	`duration_seconds` int,
	`is_published` boolean DEFAULT false,
	`total_listens` int DEFAULT 0,
	`published_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `podcast_episodes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_listeners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`episode_id` int NOT NULL,
	`listen_duration_seconds` int,
	`is_completed` boolean DEFAULT false,
	`rating` int,
	`review` text,
	`listening_started_at` timestamp,
	`listening_completed_at` timestamp,
	CONSTRAINT `podcast_listeners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`podcast_id` int NOT NULL,
	`rating` int NOT NULL,
	`review` text,
	`is_verified_listener` boolean NOT NULL DEFAULT false,
	`helpful_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_series` (
	`id` int AUTO_INCREMENT NOT NULL,
	`podcast_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`season_number` int,
	`episode_count` int NOT NULL DEFAULT 0,
	`cover_art_url` varchar(500),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_series_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`podcast_id` int NOT NULL,
	`notify_on_new_episode` boolean NOT NULL DEFAULT true,
	`auto_download` boolean NOT NULL DEFAULT false,
	`subscribed_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `podcast_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `podcast_transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`episode_id` int NOT NULL,
	`transcription_text` text NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`is_auto_generated` boolean NOT NULL DEFAULT true,
	`confidence` int NOT NULL DEFAULT 0,
	`timestamped_segments` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `podcast_transcriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `podcast_transcriptions_episode_id_unique` UNIQUE(`episode_id`)
);
--> statement-breakpoint
CREATE TABLE `podcasts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creator_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`cover_art_url` varchar(500),
	`category` varchar(100),
	`is_published` boolean DEFAULT false,
	`total_episodes` int DEFAULT 0,
	`total_listeners` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `podcasts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_leaderboard` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`rank` int,
	`total_points` int,
	`current_tier` varchar(50),
	`weekly_points` int DEFAULT 0,
	`monthly_points` int DEFAULT 0,
	`last_updated` timestamp DEFAULT (now()),
	CONSTRAINT `points_leaderboard_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_redemptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`pointsSpent` int NOT NULL,
	`rewardType` varchar(100) NOT NULL,
	`rewardDuration` int NOT NULL,
	`status` enum('pending','completed','expired') NOT NULL DEFAULT 'completed',
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `points_redemptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_tiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tier_name` text NOT NULL,
	`min_points` int NOT NULL,
	`max_points` int,
	`badge_url` text,
	`benefits` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `points_tiers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `points_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`type` enum('earned','spent','bonus','refund') NOT NULL,
	`source` varchar(100) NOT NULL,
	`description` text,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `points_transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `queue_participants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`queue_id` varchar(36) NOT NULL,
	`user_id` int NOT NULL,
	`role` varchar(20) NOT NULL DEFAULT 'guest',
	`joined_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queue_participants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `queue_track_votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`queue_id` varchar(36) NOT NULL,
	`track_id` varchar(36) NOT NULL,
	`user_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queue_track_votes_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_qtv_queue_track_user` UNIQUE(`queue_id`,`track_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `queue_tracks` (
	`id` varchar(36) NOT NULL,
	`queue_id` varchar(36) NOT NULL,
	`track_id` varchar(100) NOT NULL,
	`track_title` varchar(300) NOT NULL,
	`track_artist` varchar(300),
	`track_duration` int,
	`added_by` int NOT NULL,
	`position` int NOT NULL,
	`votes` int NOT NULL DEFAULT 0,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queue_tracks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `referral_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`owner_id` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp,
	CONSTRAINT `referral_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `referral_codes_owner_id_unique` UNIQUE(`owner_id`),
	CONSTRAINT `referral_codes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrer_id` int NOT NULL,
	`referred_user_id` int NOT NULL,
	`referral_code` varchar(50) NOT NULL,
	`bonus_points_awarded` int NOT NULL DEFAULT 0,
	`referrer_bonus_points` int NOT NULL DEFAULT 100,
	`referred_user_bonus_points` int NOT NULL DEFAULT 50,
	`status` enum('pending','completed','expired') NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`completed_at` timestamp,
	`expires_at` timestamp,
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`),
	CONSTRAINT `referrals_referred_user_uq` UNIQUE(`referred_user_id`)
);
--> statement-breakpoint
CREATE TABLE `streama_assistant_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`signal` enum('helpful','not_helpful') NOT NULL,
	`routeCategory` enum('discover','music','video','podcast','social','library','settings','general') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `streama_assistant_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streama_assistant_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`enabled` boolean NOT NULL DEFAULT false,
	`learningEnabled` boolean NOT NULL DEFAULT false,
	`responseStyle` enum('concise','balanced','detailed') NOT NULL DEFAULT 'balanced',
	`enabledAt` timestamp,
	`disabledAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `streama_assistant_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `streama_assistant_profiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `streaming_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`ownerId` int NOT NULL,
	`description` text,
	`isPublic` boolean NOT NULL DEFAULT false,
	`currentTrackId` varchar(255),
	`currentPlaybackTime` int NOT NULL DEFAULT 0,
	`isPlaying` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `streaming_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streams` (
	`id` varchar(36) NOT NULL,
	`creator_id` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`stream_type` enum('video','audio_dj','ai_drop') NOT NULL DEFAULT 'video',
	`playback_url` text NOT NULL,
	`protocol` enum('hls','webrtc','direct') NOT NULL DEFAULT 'hls',
	`cover_art_url` text,
	`is_live` boolean NOT NULL DEFAULT false,
	`metadata` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `streams_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscription_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`tier` enum('free','premium_monthly','premium_yearly','student','family') NOT NULL,
	`price` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`billingPeriod` enum('monthly','yearly','one_time') NOT NULL,
	`features` text NOT NULL,
	`maxUsers` int NOT NULL DEFAULT 1,
	`isActive` boolean NOT NULL DEFAULT true,
	`stripePriceId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscription_plans_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscription_plans_tier_unique` UNIQUE(`tier`)
);
--> statement-breakpoint
CREATE TABLE `user_achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`achievement_id` int NOT NULL,
	`unlocked_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`total_songs_streamed` int NOT NULL DEFAULT 0,
	`total_videos_watched` int NOT NULL DEFAULT 0,
	`total_podcasts_listened` int NOT NULL DEFAULT 0,
	`total_groups_joined` int NOT NULL DEFAULT 0,
	`total_groups_created` int NOT NULL DEFAULT 0,
	`total_platforms_connected` int NOT NULL DEFAULT 0,
	`total_points_earned` int NOT NULL DEFAULT 0,
	`total_points_spent` int NOT NULL DEFAULT 0,
	`total_invites_sent` int NOT NULL DEFAULT 0,
	`total_invites_received` int NOT NULL DEFAULT 0,
	`average_session_duration` int NOT NULL DEFAULT 0,
	`last_active_at` timestamp,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_companions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`petType` enum('lumina','rhythmix','sonicwing','harmonia','echoform') NOT NULL,
	`displayName` varchar(64) NOT NULL,
	`level` int NOT NULL DEFAULT 1,
	`experience` int NOT NULL DEFAULT 0,
	`affinity` int NOT NULL DEFAULT 50,
	`energy` int NOT NULL DEFAULT 100,
	`mood` enum('curious','happy','focused','social','resting') NOT NULL DEFAULT 'curious',
	`roamingEnabled` boolean NOT NULL DEFAULT true,
	`appearance` text,
	`selectedAt` timestamp NOT NULL DEFAULT (now()),
	`lastInteractionAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_companions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_companions_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `user_follows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`followerId` int NOT NULL,
	`followingId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_follows_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_follow_unique_uq` UNIQUE(`followerId`,`followingId`)
);
--> statement-breakpoint
CREATE TABLE `user_friendships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` int NOT NULL,
	`recipientId` int NOT NULL,
	`status` enum('pending','accepted','declined','blocked') NOT NULL DEFAULT 'pending',
	`blockedByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	CONSTRAINT `user_friendships_id` PRIMARY KEY(`id`),
	CONSTRAINT `friendship_direction_uq` UNIQUE(`requesterId`,`recipientId`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `user_platform_connections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`platform_name` varchar(100) NOT NULL,
	`platform_user_id` varchar(255) NOT NULL,
	`platform_username` varchar(255),
	`accessToken` text,
	`refresh_token` text,
	`token_expires_at` timestamp,
	`is_active` boolean DEFAULT true,
	`connected_at` timestamp DEFAULT (now()),
	`disconnected_at` timestamp,
	CONSTRAINT `user_platform_connections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_points_balance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`total_points` int DEFAULT 0,
	`current_tier` text,
	`last_updated` timestamp DEFAULT (now()),
	CONSTRAINT `user_points_balance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reporterId` int NOT NULL,
	`reportedUserId` int NOT NULL,
	`reason` enum('harassment','spam','impersonation','safety','other') NOT NULL,
	`details` varchar(1000),
	`status` enum('pending') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_report_unique_uq` UNIQUE(`reporterId`,`reportedUserId`,`reason`)
);
--> statement-breakpoint
CREATE TABLE `user_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`taskType` varchar(100) NOT NULL,
	`taskName` varchar(255) NOT NULL,
	`description` text,
	`pointsReward` int NOT NULL,
	`targetCount` int NOT NULL,
	`currentCount` int NOT NULL DEFAULT 0,
	`status` enum('active','completed','expired') NOT NULL DEFAULT 'active',
	`completedAt` timestamp,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`points` int NOT NULL DEFAULT 0,
	`subscriptionTier` enum('free','premium_monthly','premium_yearly','student','family') NOT NULL DEFAULT 'free',
	`subscriptionStatus` enum('active','cancelled','expired','trial') NOT NULL DEFAULT 'active',
	`subscriptionExpiresAt` timestamp,
	`stripeCustomerId` varchar(255),
	`avatarUrl` varchar(500),
	`avatarStorageKey` varchar(512),
	`coverImageUrl` varchar(500),
	`coverImageStorageKey` varchar(512),
	`presenceVisibility` enum('hidden','friends') NOT NULL DEFAULT 'hidden',
	`lastPresenceAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
--> statement-breakpoint
CREATE TABLE `video_call_participants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`callId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','accepted','declined','left') NOT NULL DEFAULT 'pending',
	`invitedAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`joinedAt` timestamp,
	CONSTRAINT `video_call_participants_id` PRIMARY KEY(`id`),
	CONSTRAINT `video_call_participant_uq` UNIQUE(`callId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `video_call_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`hostId` int NOT NULL,
	`roomName` varchar(180) NOT NULL,
	`title` varchar(160) NOT NULL,
	`status` enum('waiting','active','ended') NOT NULL DEFAULT 'waiting',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`startedAt` timestamp,
	`endedAt` timestamp,
	CONSTRAINT `video_call_rooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `video_call_room_name_uq` UNIQUE(`roomName`)
);
--> statement-breakpoint
CREATE TABLE `video_invite_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`durationMinutes` int NOT NULL,
	`priceUSD` int NOT NULL,
	`pointsCost` int NOT NULL,
	`description` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_invite_pricing_id` PRIMARY KEY(`id`),
	CONSTRAINT `video_invite_pricing_durationMinutes_unique` UNIQUE(`durationMinutes`)
);
--> statement-breakpoint
CREATE TABLE `video_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`status` enum('pending','accepted','declined','expired') NOT NULL DEFAULT 'pending',
	`paymentMethod` enum('card','points') NOT NULL,
	`paymentId` int,
	`pointsSpent` int,
	`cost` int NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_invites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `video_mix_playlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`createdBy` int NOT NULL,
	`videos` text,
	`isPublic` boolean NOT NULL DEFAULT true,
	`views` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_mix_playlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`thumbnail` varchar(500),
	`duration` int,
	`views` int NOT NULL DEFAULT 0,
	`uploadedBy` int,
	`isPublic` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `videos_id` PRIMARY KEY(`id`),
	CONSTRAINT `videos_videoId_unique` UNIQUE(`videoId`)
);
--> statement-breakpoint
CREATE TABLE `watch_parties` (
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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `watch_parties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `watch_party_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`partyId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('host','participant') NOT NULL DEFAULT 'participant',
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `watch_party_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `watch_party_member_uq` UNIQUE(`partyId`,`userId`)
);
--> statement-breakpoint
ALTER TABLE `cross_platform_group_members` ADD CONSTRAINT `fk_xplat_gm_gid` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cross_platform_group_members` ADD CONSTRAINT `cross_platform_group_members_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cross_platform_groups` ADD CONSTRAINT `cross_platform_groups_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `daily_engagement_metrics` ADD CONSTRAINT `daily_engagement_metrics_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_ratings` ADD CONSTRAINT `episode_ratings_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_ratings` ADD CONSTRAINT `episode_ratings_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_series` ADD CONSTRAINT `episode_series_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `episode_series` ADD CONSTRAINT `episode_series_series_id_podcast_series_id_fk` FOREIGN KEY (`series_id`) REFERENCES `podcast_series`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_chat_messages` ADD CONSTRAINT `group_chat_messages_group_id_cross_platform_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_chat_messages` ADD CONSTRAINT `group_chat_messages_sender_user_id_users_id_fk` FOREIGN KEY (`sender_user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_invites` ADD CONSTRAINT `group_invites_group_id_cross_platform_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `group_invites` ADD CONSTRAINT `group_invites_from_user_id_users_id_fk` FOREIGN KEY (`from_user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_episodes` ADD CONSTRAINT `podcast_episodes_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_listeners` ADD CONSTRAINT `podcast_listeners_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_listeners` ADD CONSTRAINT `podcast_listeners_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_ratings` ADD CONSTRAINT `podcast_ratings_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_ratings` ADD CONSTRAINT `podcast_ratings_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_series` ADD CONSTRAINT `podcast_series_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_subscriptions` ADD CONSTRAINT `podcast_subscriptions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_subscriptions` ADD CONSTRAINT `podcast_subscriptions_podcast_id_podcasts_id_fk` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcast_transcriptions` ADD CONSTRAINT `podcast_transcriptions_episode_id_podcast_episodes_id_fk` FOREIGN KEY (`episode_id`) REFERENCES `podcast_episodes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `podcasts` ADD CONSTRAINT `podcasts_creator_id_users_id_fk` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `points_leaderboard` ADD CONSTRAINT `points_leaderboard_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `referral_codes` ADD CONSTRAINT `referral_codes_owner_id_users_id_fk` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `referrals` ADD CONSTRAINT `referrals_referrer_id_users_id_fk` FOREIGN KEY (`referrer_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `referrals` ADD CONSTRAINT `referrals_referred_user_id_users_id_fk` FOREIGN KEY (`referred_user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_achievements` ADD CONSTRAINT `user_achievements_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_achievements` ADD CONSTRAINT `user_achievements_achievement_id_achievements_id_fk` FOREIGN KEY (`achievement_id`) REFERENCES `achievements`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_analytics` ADD CONSTRAINT `user_analytics_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_platform_connections` ADD CONSTRAINT `user_platform_connections_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_points_balance` ADD CONSTRAINT `user_points_balance_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `feed_comment_post_created_idx` ON `feed_post_comments` (`postId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `feed_comment_owner_idx` ON `feed_post_comments` (`userId`);--> statement-breakpoint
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
CREATE INDEX `pet_card_set_idx` ON `pet_meme_cards` (`card_set_id`);--> statement-breakpoint
CREATE INDEX `assistant_feedback_owner_created_idx` ON `streama_assistant_feedback` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `streams_is_live_idx` ON `streams` (`is_live`,`created_at`);--> statement-breakpoint
CREATE INDEX `streams_creator_idx` ON `streams` (`creator_id`);--> statement-breakpoint
CREATE INDEX `user_report_reporter_idx` ON `user_reports` (`reporterId`);