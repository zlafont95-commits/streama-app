/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
  json,
  uniqueIndex,
  index,
  serial,
  uuid
} from "drizzle-orm/pg-core";

export const roleEnum_1 = pgEnum("role_enum_1", ["user", "admin"]);
export const subscriptionTierEnum_2 = pgEnum("subscriptionTier_enum_2", ["free", "premium_monthly", "premium_yearly", "student", "family"]);
export const subscriptionStatusEnum_3 = pgEnum("subscriptionStatus_enum_3", ["active", "cancelled", "expired", "trial"]);
export const presenceVisibilityEnum_4 = pgEnum("presenceVisibility_enum_4", ["hidden", "friends"]);
export const mediaTypeEnum_5 = pgEnum("mediaType_enum_5", ["track", "video", "podcast"]);
export const moderationStatusEnum_6 = pgEnum("moderationStatus_enum_6", ["draft", "submitted", "approved", "rejected", "revoked"]);
export const themeEnum_7 = pgEnum("theme_enum_7", ["system", "dark", "light"]);
export const responseStyleEnum_8 = pgEnum("responseStyle_enum_8", ["concise", "balanced", "detailed"]);
export const signalEnum_9 = pgEnum("signal_enum_9", ["helpful", "not_helpful"]);
export const routeCategoryEnum_10 = pgEnum("routeCategory_enum_10", ["discover", "music", "video", "podcast", "social", "library", "settings", "general"]);
export const tierEnum_11 = pgEnum("tier_enum_11", ["free", "premium_monthly", "premium_yearly", "student", "family"]);
export const billingPeriodEnum_12 = pgEnum("billingPeriod_enum_12", ["monthly", "yearly", "one_time"]);
export const statusEnum_13 = pgEnum("status_enum_13", ["pending", "completed", "failed", "refunded"]);
export const subscriptionTierEnum_14 = pgEnum("subscriptionTier_enum_14", ["free", "premium_monthly", "premium_yearly", "student", "family"]);
export const statusEnum_15 = pgEnum("status_enum_15", ["pending", "completed", "expired"]);
export const typeEnum_16 = pgEnum("type_enum_16", ["earned", "spent", "bonus", "refund"]);
export const statusEnum_17 = pgEnum("status_enum_17", ["active", "completed", "expired"]);
export const roleEnum_18 = pgEnum("role_enum_18", ["owner", "editor", "viewer"]);
export const actionEnum_19 = pgEnum("action_enum_19", ["collaborator_invited", "collaborator_removed", "collaborator_role_changed", "tracks_updated"]);
export const petTypeEnum_20 = pgEnum("petType_enum_20", ["lumina", "rhythmix", "sonicwing", "harmonia", "echoform"]);
export const moodEnum_21 = pgEnum("mood_enum_21", ["curious", "happy", "focused", "social", "resting"]);
export const skillEnum_22 = pgEnum("skill_enum_22", ["discovery_sense", "queue_flow", "party_pulse", "social_harmony", "echo_memory"]);
export const interactionTypeEnum_23 = pgEnum("interactionType_enum_23", ["selected", "pet", "discovery", "liked_song", "playlist_updated", "watch_party", "group_activity", "reward_claimed", "reflection_requested"]);
export const statusEnum_24 = pgEnum("status_enum_24", ["eligible", "approved"]);
export const deviceTypeEnum_25 = pgEnum("deviceType_enum_25", ["headphones", "speakers", "earbuds", "car", "custom"]);
export const roleEnum_26 = pgEnum("role_enum_26", ["owner", "admin", "moderator", "member"]);
export const contentTypeEnum_27 = pgEnum("contentType_enum_27", ["song", "video", "playlist", "mix", "group_activity"]);
export const contentTypeEnum_28 = pgEnum("contentType_enum_28", ["video", "stream"]);
export const roleEnum_29 = pgEnum("role_enum_29", ["host", "participant"]);
export const statusEnum_30 = pgEnum("status_enum_30", ["pending", "accepted", "declined", "blocked"]);
export const reasonEnum_31 = pgEnum("reason_enum_31", ["harassment", "spam", "impersonation", "safety", "other"]);
export const statusEnum_32 = pgEnum("status_enum_32", ["pending"]);
export const activityTypeEnum_33 = pgEnum("activityType_enum_33", ["song", "video", "playlist", "session"]);
export const statusEnum_34 = pgEnum("status_enum_34", ["waiting", "active", "ended"]);
export const statusEnum_35 = pgEnum("status_enum_35", ["pending", "accepted", "declined", "left"]);
export const statusEnum_36 = pgEnum("status_enum_36", ["online", "away", "offline"]);
export const statusEnum_37 = pgEnum("status_enum_37", ["pending", "accepted", "declined", "expired"]);
export const paymentMethodEnum_38 = pgEnum("paymentMethod_enum_38", ["card", "points"]);
export const roleEnum_39 = pgEnum("role_enum_39", ["owner", "member"]);
export const typeEnum_40 = pgEnum("type_enum_40", [
    "group_invite",
    "friend_request",
    "message",
    "points_earned",
    "tier_upgrade",
    "subscription_expiring",
    "referral_bonus",
    "achievement_unlocked",
    "podcast_new_episode",
    "payment_received",
    "system_alert"
  ]);
export const statusEnum_41 = pgEnum("status_enum_41", ["pending", "completed", "expired"]);
export const statusEnum_42 = pgEnum("status_enum_42", ["active", "inactive", "revoked", "expired"]);
export const license_typeEnum_43 = pgEnum("license_type_enum_43", ["personal", "commercial", "enterprise", "developer"]);
export const range_presetEnum_44 = pgEnum("range_preset_enum_44", ["same_cell", "nearby_community", "friends_only"]);
export const activity_statusEnum_45 = pgEnum("activity_status_enum_45", ["available", "busy"]);
export const invitation_typeEnum_46 = pgEnum("invitation_type_enum_46", ["battle", "breed"]);
export const statusEnum_47 = pgEnum("status_enum_47", ["pending", "accepted", "declined", "cancelled", "expired"]);
export const statusEnum_48 = pgEnum("status_enum_48", ["pending", "ready", "resolved", "cancelled", "expired"]);
export const statusEnum_49 = pgEnum("status_enum_49", ["pending", "ready", "completed", "cancelled", "expired"]);
export const statusEnum_50 = pgEnum("status_enum_50", ["invited", "accepted", "withdrawn"]);
export const pet_typeEnum_51 = pgEnum("pet_type_enum_51", ["lumina", "rhythmix", "sonicwing", "harmonia", "echoform", "hybrid"]);
export const statusEnum_52 = pgEnum("status_enum_52", ["draft", "minted", "listed", "locked", "retired"]);
export const rarityEnum_53 = pgEnum("rarity_enum_53", ["common", "uncommon", "rare", "epic", "mythic"]);
export const conditionEnum_54 = pgEnum("condition_enum_54", ["mint", "played", "preserved"]);
export const card_art_modeEnum_55 = pgEnum("card_art_mode_enum_55", ["standard", "holograph"]);
export const provenance_statusEnum_56 = pgEnum("provenance_status_enum_56", ["pending", "pinned", "unavailable"]);
export const listing_typeEnum_57 = pgEnum("listing_type_enum_57", ["fixed", "auction", "bid_request"]);
export const statusEnum_58 = pgEnum("status_enum_58", ["draft", "active", "reserved", "sold", "cancelled", "expired", "unavailable"]);
export const statusEnum_59 = pgEnum("status_enum_59", ["draft", "pending", "accepted", "declined", "cancelled", "expired", "unavailable"]);
export const providerEnum_60 = pgEnum("provider_enum_60", ["stripe_connect", "paypal_marketplace", "unavailable"]);
export const statusEnum_61 = pgEnum("status_enum_61", ["pending", "provider_confirmed", "fulfilled", "refunded", "failed", "unavailable"]);
export const event_typeEnum_62 = pgEnum("event_type_enum_62", ["minted", "caption_locked", "listed", "listing_cancelled", "trade_proposed", "trade_completed", "print_requested", "condition_preserved"]);
export const finishEnum_63 = pgEnum("finish_enum_63", ["matte", "glossy", "holofoil", "embossed"]);
export const statusEnum_64 = pgEnum("status_enum_64", ["draft", "requested", "provider_confirmed", "fulfilled", "cancelled", "unavailable"]);
export const toneEnum_65 = pgEnum("tone_enum_65", ["wholesome", "playful", "lore"]);
export const sourceEnum_66 = pgEnum("source_enum_66", ["owner", "assistant"]);
export const statusEnum_67 = pgEnum("status_enum_67", ["draft", "active", "retired"]);
export const statusEnum_68 = pgEnum("status_enum_68", ["draft", "requested", "provider_confirmed", "graded", "cancelled", "unavailable"]);
export const acceptance_sourceEnum_69 = pgEnum("acceptance_source_enum_69", ["sign_up", "material_update"]);

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = pgTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: serial("id").primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum_1("role").default("user").notNull(),
  points: integer("points").default(0).notNull(),
  subscriptionTier: subscriptionTierEnum_2("subscriptionTier").default("free").notNull(),
  subscriptionStatus: subscriptionStatusEnum_3("subscriptionStatus").default("active").notNull(),
  subscriptionExpiresAt: timestamp("subscriptionExpiresAt"),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  /** Managed-storage metadata for the authenticated account's optional avatar image. */
  avatarUrl: varchar("avatarUrl", { length: 500 }),
  avatarStorageKey: varchar("avatarStorageKey", { length: 512 }),
  /** Managed-storage metadata for the authenticated account's optional profile cover image. */
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  coverImageStorageKey: varchar("coverImageStorageKey", { length: 512 }),
  /** Presence begins hidden and can only be shared with accepted friends after explicit consent. */
  presenceVisibility: presenceVisibilityEnum_4("presenceVisibility").default("hidden").notNull(),
  /** Latest authenticated foreground heartbeat; cleared when presence visibility is withdrawn. */
  lastPresenceAt: timestamp("lastPresenceAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Private creator-submitted catalog metadata. Media files remain in managed
 * storage; records cannot be public until an administrator approves the
 * submitter's rights attestation and publication request.
 */
export const creatorCatalogItems = pgTable("creator_catalog_items", {
  id: serial("id").primaryKey(),
  ownerId: integer("ownerId").notNull(),
  mediaType: mediaTypeEnum_5("mediaType").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  creatorName: varchar("creatorName", { length: 255 }).notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull(),
  artworkUrl: varchar("artworkUrl", { length: 500 }),
  rightsAttested: boolean("rightsAttested").default(false).notNull(),
  rightsStatement: text("rightsStatement"),
  moderationStatus: moderationStatusEnum_6("moderationStatus").default("draft").notNull(),
  moderationNote: text("moderationNote"),
  reviewedBy: integer("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  publishedAt: timestamp("publishedAt"),
  priceCents: integer("priceCents").default(0).notNull(),
  collaboratorsJson: text("collaboratorsJson"),
  miltonScreeningJson: text("miltonScreeningJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type CreatorCatalogItem = typeof creatorCatalogItems.$inferSelect;
export type InsertCreatorCatalogItem = typeof creatorCatalogItems.$inferInsert;

/**
 * Account preferences that are safe to sync across a signed-in user's devices.
 * Sensitive privacy, security, and provider authorization controls remain in
 * their dedicated consent-aware services.
 */
export const accountPreferences = pgTable("account_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().unique(),
  theme: themeEnum_7("theme").default("system").notNull(),
  compactMode: boolean("compactMode").default(false).notNull(),
  autoplay: boolean("autoplay").default(true).notNull(),
  shareListeningActivity: boolean("shareListeningActivity").default(false).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type AccountPreference = typeof accountPreferences.$inferSelect;

/**
 * Opt-in, account-owned controls for the separate project-wide Streama
 * Assistant. This table contains explicit settings only; raw conversations,
 * private media history, and model responses are deliberately not retained.
 */
export const streamaAssistantProfiles = pgTable("streama_assistant_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().unique(),
  enabled: boolean("enabled").default(false).notNull(),
  learningEnabled: boolean("learningEnabled").default(false).notNull(),
  responseStyle: responseStyleEnum_8("responseStyle").default("balanced").notNull(),
  enabledAt: timestamp("enabledAt"),
  disabledAt: timestamp("disabledAt"),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type StreamaAssistantProfile = typeof streamaAssistantProfiles.$inferSelect;

/**
 * Bounded, explicit feedback signals. The message that led to a response and
 * the response text are never stored in this learning ledger.
 */
export const streamaAssistantFeedback = pgTable("streama_assistant_feedback", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  signal: signalEnum_9("signal").notNull(),
  routeCategory: routeCategoryEnum_10("routeCategory").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  ownerCreatedIndex: index("assistant_feedback_owner_created_idx").on(table.userId, table.createdAt),
}));

export type StreamaAssistantFeedback = typeof streamaAssistantFeedback.$inferSelect;

/**
 * Subscription plans table
 */
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  tier: tierEnum_11("tier").notNull().unique(),
  price: integer("price").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  billingPeriod: billingPeriodEnum_12("billingPeriod").notNull(),
  features: text("features").notNull(),
  maxUsers: integer("maxUsers").default(1).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

/**
 * Payment transactions table
 */
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  status: statusEnum_13("status").default("pending").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }).notNull(),
  subscriptionTier: subscriptionTierEnum_14("subscriptionTier"),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Points redemption table
 */
export const pointsRedemptions = pgTable("points_redemptions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  pointsSpent: integer("pointsSpent").notNull(),
  rewardType: varchar("rewardType", { length: 100 }).notNull(),
  rewardDuration: integer("rewardDuration").notNull(),
  status: statusEnum_15("status").default("completed").notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointsRedemption = typeof pointsRedemptions.$inferSelect;
export type InsertPointsRedemption = typeof pointsRedemptions.$inferInsert;

/**
 * Points transactions table
 */
export const pointsTransactions = pgTable("points_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  amount: integer("amount").notNull(),
  type: typeEnum_16("type").notNull(),
  source: varchar("source", { length: 100 }).notNull(),
  description: text("description"),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointsTransaction = typeof pointsTransactions.$inferSelect;
export type InsertPointsTransaction = typeof pointsTransactions.$inferInsert;

/**
 * User tasks table
 */
export const userTasks = pgTable("user_tasks", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  taskType: varchar("taskType", { length: 100 }).notNull(),
  taskName: varchar("taskName", { length: 255 }).notNull(),
  description: text("description"),
  pointsReward: integer("pointsReward").notNull(),
  targetCount: integer("targetCount").notNull(),
  currentCount: integer("currentCount").default(0).notNull(),
  status: statusEnum_17("status").default("active").notNull(),
  completedAt: timestamp("completedAt"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserTask = typeof userTasks.$inferSelect;
export type InsertUserTask = typeof userTasks.$inferInsert;

/**
 * Playlists table
 */
export const playlists = pgTable("playlists", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  songs: text("songs"),
  isPublic: boolean("isPublic").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylist = typeof playlists.$inferInsert;

/**
 * Liked songs table
 */
export const likedSongs = pgTable("liked_songs", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  songId: varchar("songId", { length: 255 }).notNull(),
  songTitle: varchar("songTitle", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  album: varchar("album", { length: 255 }),
  likedAt: timestamp("likedAt").defaultNow().notNull(),
});

export type LikedSong = typeof likedSongs.$inferSelect;
export type InsertLikedSong = typeof likedSongs.$inferInsert;

/**
 * Listening history table
 */
export const listeningHistory = pgTable("listening_history", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  songId: varchar("songId", { length: 255 }).notNull(),
  songTitle: varchar("songTitle", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  album: varchar("album", { length: 255 }),
  duration: integer("duration"),
  playedAt: timestamp("playedAt").defaultNow().notNull(),
});

export type ListeningHistory = typeof listeningHistory.$inferSelect;
export type InsertListeningHistory = typeof listeningHistory.$inferInsert;

/**
 * Videos table
 */
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  videoId: varchar("videoId", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  thumbnail: varchar("thumbnail", { length: 500 }),
  duration: integer("duration"),
  views: integer("views").default(0).notNull(),
  uploadedBy: integer("uploadedBy"),
  isPublic: boolean("isPublic").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Video = typeof videos.$inferSelect;
export type InsertVideo = typeof videos.$inferInsert;

/**
 * Collaborative playlists table
 */
export const collaborativePlaylists = pgTable("collaborative_playlists", {
  id: serial("id").primaryKey(),
  playlistId: integer("playlistId").notNull(),
  userId: integer("userId").notNull(),
  role: roleEnum_18("role").default("viewer").notNull(),
  invitedAt: timestamp("invitedAt").defaultNow().notNull(),
});

export type CollaborativePlaylist = typeof collaborativePlaylists.$inferSelect;
export type InsertCollaborativePlaylist = typeof collaborativePlaylists.$inferInsert;

/**
 * Append-only activity history for authorized collaborative playlist changes.
 * Metadata stores non-sensitive operation context such as a collaborator role or track count.
 */
export const collaborativePlaylistActivities = pgTable("collaborative_playlist_activities", {
  id: serial("id").primaryKey(),
  playlistId: integer("playlistId").notNull(),
  actorId: integer("actorId").notNull(),
  action: actionEnum_19("action").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CollaborativePlaylistActivity = typeof collaborativePlaylistActivities.$inferSelect;
export type InsertCollaborativePlaylistActivity = typeof collaborativePlaylistActivities.$inferInsert;

/**
 * One explicitly selected companion per user. Companion state is server-owned so
 * progression cannot be manipulated from the client.
 */
export const userCompanions = pgTable("user_companions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().unique(),
  petType: petTypeEnum_20("petType").notNull(),
  displayName: varchar("displayName", { length: 64 }).notNull(),
  level: integer("level").default(1).notNull(),
  experience: integer("experience").default(0).notNull(),
  affinity: integer("affinity").default(50).notNull(),
  energy: integer("energy").default(100).notNull(),
  mood: moodEnum_21("mood").default("curious").notNull(),
  roamingEnabled: boolean("roamingEnabled").default(false).notNull(),
  appearance: text("appearance"),
  selectedAt: timestamp("selectedAt").defaultNow().notNull(),
  lastInteractionAt: timestamp("lastInteractionAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserCompanion = typeof userCompanions.$inferSelect;
export type InsertUserCompanion = typeof userCompanions.$inferInsert;

/**
 * Per-companion skill tracks. Each skill is unlocked and progressed through
 * validated Streama activity, not client-local counters.
 */
export const companionSkillProgress = pgTable("companion_skill_progress", {
  id: serial("id").primaryKey(),
  companionId: integer("companionId").notNull(),
  skill: skillEnum_22("skill").notNull(),
  level: integer("level").default(1).notNull(),
  experience: integer("experience").default(0).notNull(),
  unlocked: boolean("unlocked").default(true).notNull(),
  lastUsedAt: timestamp("lastUsedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type CompanionSkillProgress = typeof companionSkillProgress.$inferSelect;
export type InsertCompanionSkillProgress = typeof companionSkillProgress.$inferInsert;

/**
 * Append-only, non-sensitive companion interaction ledger used for progression
 * and display-safe activity history. Source keys make high-frequency events
 * idempotent in the service layer.
 */
export const companionInteractions = pgTable("companion_interactions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  companionId: integer("companionId").notNull(),
  interactionType: interactionTypeEnum_23("interactionType").notNull(),
  experienceEarned: integer("experienceEarned").default(0).notNull(),
  sourceKey: varchar("sourceKey", { length: 255 }),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CompanionInteraction = typeof companionInteractions.$inferSelect;
export type InsertCompanionInteraction = typeof companionInteractions.$inferInsert;

/**
 * Owner-approved collectible-readiness records for Legend companions. These
 * records intentionally contain no wallet, token, chain, listing, or price
 * fields: Streama must not mint or market a companion without a later explicit
 * blockchain, legal, and marketplace integration decision.
 */
export const companionCollectibles = pgTable("companion_collectibles", {
  id: serial("id").primaryKey(),
  companionId: integer("companionId").notNull().unique(),
  ownerId: integer("ownerId").notNull(),
  status: statusEnum_24("status").default("eligible").notNull(),
  termsVersion: varchar("termsVersion", { length: 64 }),
  ownerConsentAt: timestamp("ownerConsentAt"),
  metadataSnapshot: text("metadataSnapshot"),
  metadataFingerprint: varchar("metadataFingerprint", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type CompanionCollectible = typeof companionCollectibles.$inferSelect;
export type InsertCompanionCollectible = typeof companionCollectibles.$inferInsert;

/**
 * Video mix playlists table
 */
export const videoMixPlaylists = pgTable("video_mix_playlists", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: integer("createdBy").notNull(),
  videos: text("videos"),
  isPublic: boolean("isPublic").default(true).notNull(),
  views: integer("views").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type VideoMixPlaylist = typeof videoMixPlaylists.$inferSelect;
export type InsertVideoMixPlaylist = typeof videoMixPlaylists.$inferInsert;


/**
 * Audio profiles table - personalized sound settings per device
 */
export const audioProfiles = pgTable("audio_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  profileName: varchar("profileName", { length: 100 }).notNull(),
  deviceType: deviceTypeEnum_25("deviceType").notNull(),
  hearingTestId: integer("hearingTestId"),
  eqSettings: text("eqSettings"), // JSON: bass, mid, treble, custom frequencies
  preset: varchar("preset", { length: 50 }), // bass_boost, vocal_clarity, balanced, etc.
  isActive: boolean("isActive").default(false).notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type AudioProfile = typeof audioProfiles.$inferSelect;
export type InsertAudioProfile = typeof audioProfiles.$inferInsert;

/**
 * Hearing tests table - stores user hearing test results
 */
export const hearingTests = pgTable("hearing_tests", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  testDate: timestamp("testDate").defaultNow().notNull(),
  frequencyResults: text("frequencyResults").notNull(), // JSON: frequency response data
  leftEarResults: text("leftEarResults"), // JSON: detailed left ear data
  rightEarResults: text("rightEarResults"), // JSON: detailed right ear data
  overallScore: integer("overallScore"), // 0-100 score
  hearingAge: integer("hearingAge"), // estimated hearing age
  recommendations: text("recommendations"), // AI-generated recommendations
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HearingTest = typeof hearingTests.$inferSelect;
export type InsertHearingTest = typeof hearingTests.$inferInsert;




/**
 * Connected devices for casting and multi-device playback
 */
export const connectedDevices = pgTable("connected_devices", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  deviceName: varchar("deviceName", { length: 255 }).notNull(),
  deviceType: varchar("deviceType", { length: 50 }).notNull(),
  deviceId: varchar("deviceId", { length: 255 }).notNull().unique(),
  isActive: boolean("isActive").default(false).notNull(),
  lastConnected: timestamp("lastConnected"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConnectedDevice = typeof connectedDevices.$inferSelect;
export type InsertConnectedDevice = typeof connectedDevices.$inferInsert;

/**
 * Streaming groups for synchronized playback
 */
export const streamingGroups = pgTable("streaming_groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  ownerId: integer("ownerId").notNull(),
  description: text("description"),
  isPublic: boolean("isPublic").default(false).notNull(),
  currentTrackId: varchar("currentTrackId", { length: 255 }),
  currentPlaybackTime: integer("currentPlaybackTime").default(0).notNull(),
  isPlaying: boolean("isPlaying").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type StreamingGroup = typeof streamingGroups.$inferSelect;
export type InsertStreamingGroup = typeof streamingGroups.$inferInsert;

/**
 * Group members - Enhanced with platform tracking and moderation
 */
export const groupMembers = pgTable("group_members", {
  id: serial("id").primaryKey(),
  groupId: integer("groupId").notNull(),
  userId: integer("userId").notNull(),
  role: roleEnum_26("role").default("member").notNull(),
  joinedVia: varchar("joinedVia", { length: 50 }).default("direct").notNull(),
  nickname: varchar("nickname", { length: 50 }),
  isMuted: boolean("isMuted").default(false).notNull(),
  isBanned: boolean("isBanned").default(false).notNull(),
  notificationsEnabled: boolean("notificationsEnabled").default(true).notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  lastActiveAt: timestamp("lastActiveAt").defaultNow().notNull(),
});

export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupMember = typeof groupMembers.$inferInsert;

/**
 * External app integrations
 */
export const externalAppIntegrations = pgTable("external_app_integrations", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  appName: varchar("appName", { length: 100 }).notNull(),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  expiresAt: timestamp("expiresAt"),
  isConnected: boolean("isConnected").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ExternalAppIntegration = typeof externalAppIntegrations.$inferSelect;
export type InsertExternalAppIntegration = typeof externalAppIntegrations.$inferInsert;

/**
 * Social feed posts
 */
export const feedPosts = pgTable("feed_posts", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  contentType: contentTypeEnum_27("contentType").notNull(),
  contentId: varchar("contentId", { length: 255 }).notNull(),
  contentSource: varchar("contentSource", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  thumbnail: varchar("thumbnail", { length: 500 }),
  likes: integer("likes").default(0).notNull(),
  shares: integer("shares").default(0).notNull(),
  comments: integer("comments").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FeedPost = typeof feedPosts.$inferSelect;
export type InsertFeedPost = typeof feedPosts.$inferInsert;

/** One authenticated reaction per user and social-feed post. */
export const feedPostLikes = pgTable("feed_post_likes", {
  id: serial("id").primaryKey(),
  postId: integer("postId").notNull(),
  userId: integer("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniquePostUser: uniqueIndex("feed_like_post_user_uq").on(table.postId, table.userId),
}));

export type FeedPostLike = typeof feedPostLikes.$inferSelect;

/** Authenticated social-feed comments. Content is never generated by the client or server. */
export const feedPostComments = pgTable("feed_post_comments", {
  id: serial("id").primaryKey(),
  postId: integer("postId").notNull(),
  userId: integer("userId").notNull(),
  body: varchar("body", { length: 1_000 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
}, table => ({
  postCreatedIndex: index("feed_comment_post_created_idx").on(table.postId, table.createdAt),
  ownerIndex: index("feed_comment_owner_idx").on(table.userId),
}));

export type FeedPostComment = typeof feedPostComments.$inferSelect;

/**
 * A synchronized, server-owned Watch Party room. Content references are display
 * metadata only; Streama does not proxy or redistribute third-party media.
 */
export const watchParties = pgTable("watch_parties", {
  id: serial("id").primaryKey(),
  hostId: integer("hostId").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  contentType: contentTypeEnum_28("contentType").notNull(),
  contentId: varchar("contentId", { length: 255 }).notNull(),
  contentTitle: varchar("contentTitle", { length: 255 }).notNull(),
  contentThumbnail: varchar("contentThumbnail", { length: 500 }),
  isPublic: boolean("isPublic").default(true).notNull(),
  isPlaying: boolean("isPlaying").default(false).notNull(),
  positionSeconds: integer("positionSeconds").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const watchPartyMembers = pgTable("watch_party_members", {
  id: serial("id").primaryKey(),
  partyId: integer("partyId").notNull(),
  userId: integer("userId").notNull(),
  role: roleEnum_29("role").default("participant").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
}, table => ({
  uniquePartyUser: uniqueIndex("watch_party_member_uq").on(table.partyId, table.userId),
}));

export type WatchParty = typeof watchParties.$inferSelect;
export type WatchPartyMember = typeof watchPartyMembers.$inferSelect;

/** Explicit person-to-person social consent. A request is private until accepted. */
export const userFriendships = pgTable("user_friendships", {
  id: serial("id").primaryKey(),
  requesterId: integer("requesterId").notNull(),
  recipientId: integer("recipientId").notNull(),
  status: statusEnum_30("status").default("pending").notNull(),
  blockedByUserId: integer("blockedByUserId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
}, table => ({
  uniqueDirection: uniqueIndex("friendship_direction_uq").on(table.requesterId, table.recipientId),
}));

/** One directional, authenticated follow relationship. Blocking removes related follows. */
export const userFollows = pgTable("user_follows", {
  id: serial("id").primaryKey(),
  followerId: integer("followerId").notNull(),
  followingId: integer("followingId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniqueFollowerFollowing: uniqueIndex("user_follow_unique_uq").on(table.followerId, table.followingId),
}));

/** Account-owned reports. No moderation outcome is generated until a reviewed workflow exists. */
export const userReports = pgTable("user_reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporterId").notNull(),
  reportedUserId: integer("reportedUserId").notNull(),
  reason: reasonEnum_31("reason").notNull(),
  details: varchar("details", { length: 1000 }),
  status: statusEnum_32("status").default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniqueReport: uniqueIndex("user_report_unique_uq").on(table.reporterId, table.reportedUserId, table.reason),
  reporterIndex: index("user_report_reporter_idx").on(table.reporterId),
}));

/** An activity a user explicitly chose to share with accepted friends. */
export const friendActivities = pgTable("friend_activities", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  activityType: activityTypeEnum_33("activityType").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  detail: varchar("detail", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserFriendship = typeof userFriendships.$inferSelect;
export type UserReport = typeof userReports.$inferSelect;
export type FriendActivity = typeof friendActivities.$inferSelect;

/**
 * Server-owned LiveKit call room metadata. The API secret and access tokens are
 * deliberately never persisted in this table or returned through public APIs.
 */
export const videoCallRooms = pgTable("video_call_rooms", {
  id: serial("id").primaryKey(),
  hostId: integer("hostId").notNull(),
  roomName: varchar("roomName", { length: 180 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  status: statusEnum_34("status").default("waiting").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  startedAt: timestamp("startedAt"),
  endedAt: timestamp("endedAt"),
}, table => ({
  uniqueRoomName: uniqueIndex("video_call_room_name_uq").on(table.roomName),
}));

/** Explicit invite acceptance is required before Streama may issue a room token. */
export const videoCallParticipants = pgTable("video_call_participants", {
  id: serial("id").primaryKey(),
  callId: integer("callId").notNull(),
  userId: integer("userId").notNull(),
  status: statusEnum_35("status").default("pending").notNull(),
  invitedAt: timestamp("invitedAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
  joinedAt: timestamp("joinedAt"),
}, table => ({
  uniqueCallUser: uniqueIndex("video_call_participant_uq").on(table.callId, table.userId),
}));

export type VideoCallRoom = typeof videoCallRooms.$inferSelect;
export type VideoCallParticipant = typeof videoCallParticipants.$inferSelect;

/**
 * Cross-app shared playlists
 */
export const crossAppPlaylists = pgTable("cross_app_playlists", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: integer("createdBy").notNull(),
  content: text("content"),
  isPublic: boolean("isPublic").default(false).notNull(),
  collaborators: text("collaborators"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type CrossAppPlaylist = typeof crossAppPlaylists.$inferSelect;
export type InsertCrossAppPlaylist = typeof crossAppPlaylists.$inferInsert;


/**
 * Active users tracking for real-time online status
 */
export const activeUsers = pgTable("active_users", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().unique(),
  status: statusEnum_36("status").default("online").notNull(),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ActiveUser = typeof activeUsers.$inferSelect;
export type InsertActiveUser = typeof activeUsers.$inferInsert;

/**
 * Chat messages between users
 */
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  senderId: integer("senderId").notNull(),
  recipientId: integer("recipientId").notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * Video invite requests with payment tracking
 */
export const videoInvites = pgTable("video_invites", {
  id: serial("id").primaryKey(),
  senderId: integer("senderId").notNull(),
  recipientId: integer("recipientId").notNull(),
  status: statusEnum_37("status").default("pending").notNull(),
  paymentMethod: paymentMethodEnum_38("paymentMethod").notNull(),
  paymentId: integer("paymentId"),
  pointsSpent: integer("pointsSpent"),
  cost: integer("cost").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type VideoInvite = typeof videoInvites.$inferSelect;
export type InsertVideoInvite = typeof videoInvites.$inferInsert;

/**
 * Video invite pricing configuration
 */
export const videoInvitePricing = pgTable("video_invite_pricing", {
  id: serial("id").primaryKey(),
  durationMinutes: integer("durationMinutes").notNull().unique(),
  priceUSD: integer("priceUSD").notNull(),
  pointsCost: integer("pointsCost").notNull(),
  description: varchar("description", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type VideoInvitePricing = typeof videoInvitePricing.$inferSelect;
export type InsertVideoInvitePricing = typeof videoInvitePricing.$inferInsert;


// ========== POINTS PROGRAM ==========
export const pointsTiers = pgTable('points_tiers', {
  id: serial('id').primaryKey(),
  tierName: text('tier_name').notNull(), // Bronze, Silver, Gold, Platinum, Diamond
  minPoints: integer('min_points').notNull(),
  maxPoints: integer('max_points'),
  badge: text('badge_url'),
  benefits: text('benefits'), // JSON array of benefits
  createdAt: timestamp('created_at').defaultNow(),
});

export const userPointsBalance = pgTable('user_points_balance', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  totalPoints: integer('total_points').default(0),
  currentTier: text('current_tier'), // Bronze, Silver, Gold, etc.
  lastUpdated: timestamp('last_updated').defaultNow(),
});


export const pointsLeaderboard = pgTable("points_leaderboard", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  rank: integer("rank"),
  totalPoints: integer("total_points"),
  currentTier: varchar("current_tier", { length: 50 }),
  weeklyPoints: integer("weekly_points").default(0),
  monthlyPoints: integer("monthly_points").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// ========== PODCAST STREAMING ==========
export const podcasts = pgTable("podcasts", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id")
    .notNull()
    .references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coverArtUrl: varchar("cover_art_url", { length: 500 }),
  category: varchar("category", { length: 100 }),
  isPublished: boolean("is_published").default(false),
  totalEpisodes: integer("total_episodes").default(0),
  totalListeners: integer("total_listeners").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const podcastEpisodes = pgTable("podcast_episodes", {
  id: serial("id").primaryKey(),
  podcastId: integer("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  episodeNumber: integer("episode_number").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  audioFileUrl: varchar("audio_file_url", { length: 500 }).notNull(),
  durationSeconds: integer("duration_seconds"),
  isPublished: boolean("is_published").default(false),
  totalListens: integer("total_listens").default(0),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const podcastListeners = pgTable("podcast_listeners", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  episodeId: integer("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  listenDurationSeconds: integer("listen_duration_seconds"),
  isCompleted: boolean("is_completed").default(false),
  rating: integer("rating"),
  review: text("review"),
  listeningStartedAt: timestamp("listening_started_at"),
  listeningCompletedAt: timestamp("listening_completed_at"),
});

// ========== PLATFORM INTEGRATIONS ==========
export const platformIntegrations = pgTable("platform_integrations", {
  id: serial("id").primaryKey(),
  platformName: varchar("platform_name", { length: 100 }).notNull().unique(),
  oauthClientId: varchar("oauth_client_id", { length: 500 }),
  oauthClientSecret: varchar("oauth_client_secret", { length: 500 }),
  apiKey: varchar("api_key", { length: 500 }),
  apiSecret: varchar("api_secret", { length: 500 }),
  redirectUri: varchar("redirect_uri", { length: 500 }),
  scopes: text("scopes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPlatformConnections = pgTable("user_platform_connections", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  platformName: varchar("platform_name", { length: 100 }).notNull(),
  platformUserId: varchar("platform_user_id", { length: 255 }).notNull(),
  platformUsername: varchar("platform_username", { length: 255 }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  isActive: boolean("is_active").default(true),
  connectedAt: timestamp("connected_at").defaultNow(),
  disconnectedAt: timestamp("disconnected_at"),
});

// ========== CROSS-PLATFORM GROUP CHATS ==========
export const crossPlatformGroups = pgTable("cross_platform_groups", {
  id: serial("id").primaryKey(),
  groupName: varchar("group_name", { length: 255 }).notNull(),
  groupDescription: text("group_description"),
  createdBy: integer("created_by")
    .notNull()
    .references(() => users.id),
  platforms: text("platforms"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

/** Explicit consented membership for cross-platform group conversations. */
export const crossPlatformGroupMembers = pgTable(
  "cross_platform_group_members",
  {
    id: serial("id").primaryKey(),
    groupId: integer("group_id").notNull().references(() => crossPlatformGroups.id),
    userId: integer("user_id").notNull().references(() => users.id),
    role: roleEnum_39("role").notNull().default("member"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  table => ({ groupUserUnique: uniqueIndex("cross_platform_group_members_group_user_unique").on(table.groupId, table.userId) }),
);

export const groupChatMessages = pgTable("group_chat_messages", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id")
    .notNull()
    .references(() => crossPlatformGroups.id),
  senderUserId: integer("sender_user_id")
    .notNull()
    .references(() => users.id),
  messageContent: text("message_content").notNull(),
  platformSource: varchar("platform_source", { length: 100 }),
  mediaUrls: text("media_urls"),
  syncedToPlatforms: text("synced_to_platforms"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groupInvites = pgTable("group_invites", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id")
    .notNull()
    .references(() => crossPlatformGroups.id),
  fromUserId: integer("from_user_id")
    .notNull()
    .references(() => users.id),
  toUserIdentifier: varchar("to_user_identifier", { length: 255 }),
  targetPlatforms: text("target_platforms"),
  inviteMessage: text("invite_message"),
  status: varchar("status", { length: 50 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  acceptedAt: timestamp("accepted_at"),
});



// ========== NOTIFICATIONS SYSTEM ==========
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  type: typeEnum_40("type").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  actionUrl: varchar("action_url", { length: 500 }),
  metadata: text("metadata"), // JSON for additional data
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  readAt: timestamp("read_at"),
  expiresAt: timestamp("expires_at"),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// ========== REFERRAL PROGRAM ==========
export const referralCodes = pgTable("referral_codes", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id")
    .notNull()
    .references(() => users.id)
    .unique(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

export type ReferralCode = typeof referralCodes.$inferSelect;

export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id")
    .notNull()
    .references(() => users.id),
  referredUserId: integer("referred_user_id")
    .notNull()
    .references(() => users.id),
  referralCode: varchar("referral_code", { length: 50 }).notNull(),
  bonusPointsAwarded: integer("bonus_points_awarded").default(0).notNull(),
  referrerBonusPoints: integer("referrer_bonus_points").default(100).notNull(),
  referredUserBonusPoints: integer("referred_user_bonus_points").default(50).notNull(),
  status: statusEnum_41("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"),
}, table => ({
  uniqueReferredUser: uniqueIndex("referrals_referred_user_uq").on(table.referredUserId),
}));

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ========== ANALYTICS & ENGAGEMENT TRACKING ==========
export const userAnalytics = pgTable("user_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  totalSongsStreamed: integer("total_songs_streamed").default(0).notNull(),
  totalVideosWatched: integer("total_videos_watched").default(0).notNull(),
  totalPodcastsListened: integer("total_podcasts_listened").default(0).notNull(),
  totalGroupsJoined: integer("total_groups_joined").default(0).notNull(),
  totalGroupsCreated: integer("total_groups_created").default(0).notNull(),
  totalPlatformsConnected: integer("total_platforms_connected").default(0).notNull(),
  totalPointsEarned: integer("total_points_earned").default(0).notNull(),
  totalPointsSpent: integer("total_points_spent").default(0).notNull(),
  totalInvitesSent: integer("total_invites_sent").default(0).notNull(),
  totalInvitesReceived: integer("total_invites_received").default(0).notNull(),
  averageSessionDuration: integer("average_session_duration").default(0).notNull(), // in seconds
  lastActiveAt: timestamp("last_active_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type UserAnalytics = typeof userAnalytics.$inferSelect;
export type InsertUserAnalytics = typeof userAnalytics.$inferInsert;

// ========== DAILY ENGAGEMENT METRICS ==========
export const dailyEngagementMetrics = pgTable("daily_engagement_metrics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  songsStreamed: integer("songs_streamed").default(0).notNull(),
  videosWatched: integer("videos_watched").default(0).notNull(),
  podcastsListened: integer("podcasts_listened").default(0).notNull(),
  pointsEarned: integer("points_earned").default(0).notNull(),
  sessionCount: integer("session_count").default(0).notNull(),
  totalSessionDuration: integer("total_session_duration").default(0).notNull(), // in seconds
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DailyEngagementMetrics = typeof dailyEngagementMetrics.$inferSelect;
export type InsertDailyEngagementMetrics = typeof dailyEngagementMetrics.$inferInsert;

// ========== ACHIEVEMENTS & MILESTONES ==========
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 500 }),
  category: varchar("category", { length: 50 }).notNull(), // streaming, social, points, etc.
  requirement: integer("requirement").notNull(), // e.g., 100 songs for "Century Listener"
  requirementType: varchar("requirement_type", { length: 50 }).notNull(), // songs_streamed, points_earned, etc.
  rewardPoints: integer("reward_points").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  achievementId: integer("achievement_id")
    .notNull()
    .references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = typeof userAchievements.$inferInsert;

// ========== PODCAST SERIES ==========
export const podcastSeries = pgTable("podcast_series", {
  id: serial("id").primaryKey(),
  podcastId: integer("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  seasonNumber: integer("season_number"),
  episodeCount: integer("episode_count").default(0).notNull(),
  coverArtUrl: varchar("cover_art_url", { length: 500 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PodcastSeries = typeof podcastSeries.$inferSelect;
export type InsertPodcastSeries = typeof podcastSeries.$inferInsert;

// Link episodes to series
export const episodeSeries = pgTable("episode_series", {
  id: serial("id").primaryKey(),
  episodeId: integer("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  seriesId: integer("series_id")
    .notNull()
    .references(() => podcastSeries.id),
  episodeOrderInSeries: integer("episode_order_in_series").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type EpisodeSeries = typeof episodeSeries.$inferSelect;
export type InsertEpisodeSeries = typeof episodeSeries.$inferInsert;

// ========== PODCAST RATINGS & REVIEWS ==========
export const podcastRatings = pgTable("podcast_ratings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  podcastId: integer("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  isVerifiedListener: boolean("is_verified_listener").default(false).notNull(),
  helpfulCount: integer("helpful_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PodcastRating = typeof podcastRatings.$inferSelect;
export type InsertPodcastRating = typeof podcastRatings.$inferInsert;

export const episodeRatings = pgTable("episode_ratings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  episodeId: integer("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type EpisodeRating = typeof episodeRatings.$inferSelect;
export type InsertEpisodeRating = typeof episodeRatings.$inferInsert;

// ========== PODCAST TRANSCRIPTIONS ==========
export const podcastTranscriptions = pgTable("podcast_transcriptions", {
  id: serial("id").primaryKey(),
  episodeId: integer("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id)
    .unique(),
  transcriptionText: text("transcription_text").notNull(),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  isAutoGenerated: boolean("is_auto_generated").default(true).notNull(),
  confidence: integer("confidence").default(0).notNull(), // 0-100
  timestampedSegments: text("timestamped_segments"), // JSON array of {start, end, text}
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PodcastTranscription = typeof podcastTranscriptions.$inferSelect;
export type InsertPodcastTranscription = typeof podcastTranscriptions.$inferInsert;

// ========== PODCAST SUBSCRIPTIONS ==========
export const podcastSubscriptions = pgTable("podcast_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  podcastId: integer("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  notifyOnNewEpisode: boolean("notify_on_new_episode").default(true).notNull(),
  autoDownload: boolean("auto_download").default(false).notNull(),
  subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
});

export type PodcastSubscription = typeof podcastSubscriptions.$inferSelect;
export type InsertPodcastSubscription = typeof podcastSubscriptions.$inferInsert;

// ========== COLLABORATIVE MUSIC QUEUE ==========
export const collaborativeMusicQueues = pgTable("collaborative_music_queues", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  hostId: integer("host_id").notNull(),
  isDJMode: boolean("is_dj_mode").default(false).notNull(),
  djSettings: json("dj_settings"),
  currentVolume: integer("current_volume").default(80),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type CollaborativeMusicQueue = typeof collaborativeMusicQueues.$inferSelect;
export type InsertCollaborativeMusicQueue = typeof collaborativeMusicQueues.$inferInsert;

export const queueTracks = pgTable("queue_tracks", {
  id: varchar("id", { length: 36 }).primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  trackId: varchar("track_id", { length: 100 }).notNull(),
  trackTitle: varchar("track_title", { length: 300 }).notNull(),
  trackArtist: varchar("track_artist", { length: 300 }),
  trackDuration: integer("track_duration"), // seconds
  addedBy: integer("added_by").notNull(),
  position: integer("position").notNull(),
  votes: integer("votes").default(0).notNull(),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, playing, played, skipped, removed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type QueueTrack = typeof queueTracks.$inferSelect;
export type InsertQueueTrack = typeof queueTracks.$inferInsert;

export const queueParticipants = pgTable("queue_participants", {
  id: serial("id").primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  userId: integer("user_id").notNull(),
  role: varchar("role", { length: 20 }).default("guest").notNull(), // host, dj, guest
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export type QueueParticipant = typeof queueParticipants.$inferSelect;
export type InsertQueueParticipant = typeof queueParticipants.$inferInsert;

/** A participant can cast at most one vote for a specific track in a queue. */
export const queueTrackVotes = pgTable("queue_track_votes", {
  id: serial("id").primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  trackId: varchar("track_id", { length: 36 }).notNull(),
  userId: integer("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => [
  uniqueIndex("uq_qtv_queue_track_user").on(table.queueId, table.trackId, table.userId),
]);

export type QueueTrackVote = typeof queueTrackVotes.$inferSelect;
export type InsertQueueTrackVote = typeof queueTrackVotes.$inferInsert;


// ========== COLLABORATIVE PLAYLISTS ENHANCEMENT ==========
export const playlistContributions = pgTable("playlist_contributions", {
  id: serial("id").primaryKey(),
  playlistId: integer("playlist_id").notNull(),
  userId: integer("user_id").notNull(),
  action: varchar("action", { length: 50 }).notNull(), // added_track, removed_track, reordered, updated_info
  trackId: varchar("track_id", { length: 255 }),
  trackTitle: varchar("track_title", { length: 255 }),
  trackArtist: varchar("track_artist", { length: 255 }),
  details: text("details"), // JSON string with additional details
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlaylistContribution = typeof playlistContributions.$inferSelect;
export type InsertPlaylistContribution = typeof playlistContributions.$inferInsert;

export const playlistVersionHistory = pgTable("playlist_version_history", {
  id: serial("id").primaryKey(),
  playlistId: integer("playlist_id").notNull(),
  versionNumber: integer("version_number").notNull(),
  snapshot: text("snapshot").notNull(), // JSON snapshot of playlist state
  changedBy: integer("changed_by").notNull(),
  changeDescription: varchar("change_description", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlaylistVersionHistory = typeof playlistVersionHistory.$inferSelect;
export type InsertPlaylistVersionHistory = typeof playlistVersionHistory.$inferInsert;

export const playlistRealTimeSync = pgTable("playlist_realtime_sync", {
  id: serial("id").primaryKey(),
  playlistId: integer("playlist_id").notNull(),
  userId: integer("user_id").notNull(),
  connectionId: varchar("connection_id", { length: 100 }).notNull(),
  lastSyncAt: timestamp("last_sync_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export type PlaylistRealTimeSync = typeof playlistRealTimeSync.$inferSelect;
export type InsertPlaylistRealTimeSync = typeof playlistRealTimeSync.$inferInsert;

// ========== LICENSE KEY SYSTEM ==========
export const licenseKeys = pgTable("license_keys", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  userId: integer("user_id").notNull(),
  status: statusEnum_42("status").default("active").notNull(),
  licenseType: license_typeEnum_43("license_type").default("personal").notNull(),
  maxInstances: integer("max_instances").default(1).notNull(),
  activeInstances: integer("active_instances").default(0).notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  revokedAt: timestamp("revoked_at"),
  revokedReason: text("revoked_reason"),
});

export type LicenseKey = typeof licenseKeys.$inferSelect;
export type InsertLicenseKey = typeof licenseKeys.$inferInsert;

export const licenseActivations = pgTable("license_activations", {
  id: serial("id").primaryKey(),
  licenseKeyId: integer("license_key_id").notNull(),
  deviceId: varchar("device_id", { length: 255 }).notNull(),
  deviceName: varchar("device_name", { length: 255 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  activatedAt: timestamp("activated_at").defaultNow().notNull(),
  lastValidatedAt: timestamp("last_validated_at").defaultNow().notNull(),
  deactivatedAt: timestamp("deactivated_at"),
});

export type LicenseActivation = typeof licenseActivations.$inferSelect;
export type InsertLicenseActivation = typeof licenseActivations.$inferInsert;

export const licenseValidationLogs = pgTable("license_validation_logs", {
  id: serial("id").primaryKey(),
  licenseKeyId: integer("license_key_id").notNull(),
  validationType: varchar("validation_type", { length: 50 }).notNull(), // activation, validation, deactivation
  status: varchar("status", { length: 50 }).notNull(), // success, failed
  reason: text("reason"),
  ipAddress: varchar("ip_address", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type LicenseValidationLog = typeof licenseValidationLogs.$inferSelect;
export type InsertLicenseValidationLog = typeof licenseValidationLogs.$inferInsert;

// ========== CONSENT-FIRST COMPANION MULTIPLAYER ==========
// These records intentionally store opaque coarse cells instead of raw coordinates,
// and all battle/breeding participation remains explicit and user-controlled.
export const companionNearbyPresence = pgTable("companion_nearby_presence", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  proximityCell: varchar("proximity_cell", { length: 96 }).notNull(),
  rangePreset: range_presetEnum_44("range_preset").default("same_cell").notNull(),
  activityStatus: activity_statusEnum_45("activity_status").default("available").notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
export type CompanionNearbyPresence = typeof companionNearbyPresence.$inferSelect;
export type InsertCompanionNearbyPresence = typeof companionNearbyPresence.$inferInsert;

export const companionInvitations = pgTable("companion_invitations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  invitationType: invitation_typeEnum_46("invitation_type").notNull(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  inviterUserId: integer("inviter_user_id").notNull(),
  recipientUserId: integer("recipient_user_id").notNull(),
  status: statusEnum_47("status").default("pending").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionInvitation = typeof companionInvitations.$inferSelect;
export type InsertCompanionInvitation = typeof companionInvitations.$inferInsert;

export const companionBattles = pgTable("companion_battles", {
  id: varchar("id", { length: 36 }).primaryKey(),
  initiatorUserId: integer("initiator_user_id").notNull(),
  opponentUserId: integer("opponent_user_id").notNull(),
  status: statusEnum_48("status").default("pending").notNull(),
  resolutionSeed: varchar("resolution_seed", { length: 96 }).notNull(),
  winnerUserId: integer("winner_user_id"),
  summary: text("summary"),
  expiresAt: timestamp("expires_at").notNull(),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBattle = typeof companionBattles.$inferSelect;
export type InsertCompanionBattle = typeof companionBattles.$inferInsert;

export const companionBreedingSessions = pgTable("companion_breeding_sessions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  initiatorUserId: integer("initiator_user_id").notNull(),
  status: statusEnum_49("status").default("pending").notNull(),
  maximumParents: integer("maximum_parents").default(3).notNull(),
  resolutionSeed: varchar("resolution_seed", { length: 96 }).notNull(),
  lineageId: varchar("lineage_id", { length: 36 }),
  expiresAt: timestamp("expires_at").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBreedingSession = typeof companionBreedingSessions.$inferSelect;
export type InsertCompanionBreedingSession = typeof companionBreedingSessions.$inferInsert;

export const companionBreedingParticipants = pgTable("companion_breeding_participants", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  userId: integer("user_id").notNull(),
  parentCompanionId: integer("parent_companion_id").notNull(),
  status: statusEnum_50("status").default("invited").notNull(),
  joinedAt: timestamp("joined_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBreedingParticipant = typeof companionBreedingParticipants.$inferSelect;
export type InsertCompanionBreedingParticipant = typeof companionBreedingParticipants.$inferInsert;

export const companionLineages = pgTable("companion_lineages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  parentSignature: varchar("parent_signature", { length: 255 }).notNull(),
  inheritedSkills: text("inherited_skills").notNull(),
  traitProfile: text("trait_profile").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionLineage = typeof companionLineages.$inferSelect;
export type InsertCompanionLineage = typeof companionLineages.$inferInsert;

export const companionOffspring = pgTable("companion_offspring", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerUserId: integer("owner_user_id").notNull(),
  lineageId: varchar("lineage_id", { length: 36 }).notNull(),
  displayName: varchar("display_name", { length: 64 }).notNull(),
  petType: pet_typeEnum_51("pet_type").default("hybrid").notNull(),
  primarySkill: varchar("primary_skill", { length: 64 }).notNull(),
  supportingSkills: text("supporting_skills").notNull(),
  traitProfile: text("trait_profile").notNull(),
  level: integer("level").default(1).notNull(),
  experience: integer("experience").default(0).notNull(),
  active: boolean("active").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
export type CompanionOffspring = typeof companionOffspring.$inferSelect;
export type InsertCompanionOffspring = typeof companionOffspring.$inferInsert;

/**
 * Pet MemeCards are companion-derived, owner-consented collectible records. They
 * are not blockchain assets and do not imply a live sale, payout, or print
 * entitlement unless the separately provider-verified workflow confirms it.
 */
export const petMemeCards = pgTable("pet_meme_cards", {
  id: varchar("id", { length: 36 }).primaryKey(),
  companionId: integer("companion_id").notNull().unique(),
  ownerId: integer("owner_id").notNull(),
  serialNumber: varchar("serial_number", { length: 80 }).notNull().unique(),
  status: statusEnum_52("status").default("draft").notNull(),
  rarity: rarityEnum_53("rarity").notNull(),
  rarityScore: integer("rarity_score").notNull(),
  condition: conditionEnum_54("condition").default("mint").notNull(),
  generation: integer("generation").default(1).notNull(),
  cardSetId: varchar("card_set_id", { length: 36 }),
  selectedCaptionId: varchar("selected_caption_id", { length: 36 }),
  cardArtMode: card_art_modeEnum_55("card_art_mode").default("holograph").notNull(),
  metadataSnapshot: text("metadata_snapshot").notNull(),
  metadataFingerprint: varchar("metadata_fingerprint", { length: 128 }).notNull(),
  qrNonce: varchar("qr_nonce", { length: 96 }).notNull(),
  provenanceCid: varchar("provenance_cid", { length: 128 }),
  provenanceStatus: provenance_statusEnum_56("provenance_status").default("pending").notNull(),
  mintedAt: timestamp("minted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  ownerStatusIndex: index("pet_card_owner_status_idx").on(table.ownerId, table.status),
  setIndex: index("pet_card_set_idx").on(table.cardSetId),
}));
export type PetMemeCard = typeof petMemeCards.$inferSelect;

export const petCardListings = pgTable("pet_card_listings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  sellerId: integer("seller_id").notNull(),
  listingType: listing_typeEnum_57("listing_type").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  askingAmountCents: integer("asking_amount_cents").notNull(),
  status: statusEnum_58("status").default("draft").notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  cardStatusIndex: index("pet_card_listing_card_status_idx").on(table.cardId, table.status),
  sellerStatusIndex: index("pet_card_listing_seller_status_idx").on(table.sellerId, table.status),
}));
export type PetCardListing = typeof petCardListings.$inferSelect;

export const petCardTrades = pgTable("pet_card_trades", {
  id: varchar("id", { length: 36 }).primaryKey(),
  proposerId: integer("proposer_id").notNull(),
  recipientId: integer("recipient_id").notNull(),
  status: statusEnum_59("status").default("draft").notNull(),
  expiresAt: timestamp("expires_at"),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  recipientStatusIndex: index("pet_card_trade_recipient_status_idx").on(table.recipientId, table.status),
  proposerStatusIndex: index("pet_card_trade_proposer_status_idx").on(table.proposerId, table.status),
}));
export type PetCardTrade = typeof petCardTrades.$inferSelect;

export const petCardTradeItems = pgTable("pet_card_trade_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  tradeId: varchar("trade_id", { length: 36 }).notNull(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  offeredByUserId: integer("offered_by_user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  tradeIndex: index("pet_card_trade_item_trade_idx").on(table.tradeId),
  uniqueTradeCard: uniqueIndex("pet_card_trade_item_uq").on(table.tradeId, table.cardId),
}));

export const petCardTransactions = pgTable("pet_card_transactions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  listingId: varchar("listing_id", { length: 36 }),
  buyerId: integer("buyer_id").notNull(),
  sellerId: integer("seller_id").notNull(),
  grossAmountCents: integer("gross_amount_cents").notNull(),
  sellerAmountCents: integer("seller_amount_cents").notNull(),
  platformAmountCents: integer("platform_amount_cents").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  provider: providerEnum_60("provider").default("unavailable").notNull(),
  providerReference: varchar("provider_reference", { length: 255 }),
  status: statusEnum_61("status").default("unavailable").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_transaction_card_idx").on(table.cardId),
  sellerIndex: index("pet_card_transaction_seller_idx").on(table.sellerId),
}));

export const petCardProvenance = pgTable("pet_card_provenance", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  eventType: event_typeEnum_62("event_type").notNull(),
  actorId: integer("actor_id").notNull(),
  payloadFingerprint: varchar("payload_fingerprint", { length: 128 }).notNull(),
  ipfsCid: varchar("ipfs_cid", { length: 128 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  cardCreatedIndex: index("pet_card_provenance_card_created_idx").on(table.cardId, table.createdAt),
}));

export const petCardPrintJobs = pgTable("pet_card_print_jobs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  ownerId: integer("owner_id").notNull(),
  finish: finishEnum_63("finish").notNull(),
  status: statusEnum_64("status").default("draft").notNull(),
  provider: varchar("provider", { length: 80 }),
  providerReference: varchar("provider_reference", { length: 255 }),
  verificationToken: varchar("verification_token", { length: 128 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  ownerStatusIndex: index("pet_card_print_owner_status_idx").on(table.ownerId, table.status),
}));

export const petCardMemeCaptions = pgTable("pet_card_meme_captions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  tone: toneEnum_65("tone").notNull(),
  caption: varchar("caption", { length: 280 }).notNull(),
  source: sourceEnum_66("source").notNull(),
  selected: boolean("selected").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_caption_card_idx").on(table.cardId),
}));

export const petCardSets = pgTable("pet_card_sets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: varchar("description", { length: 500 }),
  status: statusEnum_67("status").default("draft").notNull(),
  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const petCardGrading = pgTable("pet_card_grading", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  ownerId: integer("owner_id").notNull(),
  status: statusEnum_68("status").default("draft").notNull(),
  provider: varchar("provider", { length: 80 }),
  providerReference: varchar("provider_reference", { length: 255 }),
  grade: varchar("grade", { length: 40 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_grading_card_idx").on(table.cardId),
}));

/** Versioned acknowledgement of the legal documents shown after authenticated sign-up. */
export const userLegalAcceptances = pgTable("user_legal_acceptances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  termsVersion: varchar("terms_version", { length: 64 }).notNull(),
  privacyVersion: varchar("privacy_version", { length: 64 }).notNull(),
  termsAcceptedAt: timestamp("terms_accepted_at").notNull(),
  privacyAcceptedAt: timestamp("privacy_accepted_at").notNull(),
  acceptanceSource: acceptance_sourceEnum_69("acceptance_source").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
export type UserLegalAcceptance = typeof userLegalAcceptances.$inferSelect;
export * from "./storiliSchema";
export * from "./storiliVaultExportSchema";


// --- Streama Public Presence, Invite-Only Content Pages & Economy ---
export const profilePageInvites = pgTable("profile_page_invites", {
  id: serial("id").primaryKey(),
  ownerUserId: varchar("owner_user_id", { length: 128 }).notNull(),
  invitedUserId: varchar("invited_user_id", { length: 128 }).notNull(),
  status: varchar("status", { length: 32 }).default("invited").notNull(),
  canRepostFromOwner: boolean("can_repost_from_owner").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userContentPageItems = pgTable("user_content_page_items", {
  id: serial("id").primaryKey(),
  pageOwnerId: varchar("page_owner_id", { length: 128 }).notNull(),
  originalCreatorId: varchar("original_creator_id", { length: 128 }).notNull(),
  itemType: varchar("item_type", { length: 40 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  mediaUrl: text("media_url"),
  priceCents: integer("price_cents").default(0).notNull(),
  isRepostedDisplay: boolean("is_reposted_display").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Cost-control ledger for bounded, cross-instance Sidecar video generations. */
export const sidecarVideoGenerationJobs = pgTable("sidecar_video_generation_jobs", {
  id: uuid("id").primaryKey(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 16 }).default("running").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
}, table => ({
  ownerStartedIndex: index("sidecar_video_jobs_owner_started_idx").on(table.userId, table.startedAt),
  statusStartedIndex: index("sidecar_video_jobs_status_started_idx").on(table.status, table.startedAt),
  statusExpiresIndex: index("sidecar_video_jobs_status_expires_idx").on(table.status, table.expiresAt),
  startedAtIndex: index("sidecar_video_jobs_started_idx").on(table.startedAt),
}));
