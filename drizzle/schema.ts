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

import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json, uniqueIndex, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  points: int("points").default(0).notNull(),
  subscriptionTier: mysqlEnum("subscriptionTier", ["free", "premium_monthly", "premium_yearly", "student", "family"]).default("free").notNull(),
  subscriptionStatus: mysqlEnum("subscriptionStatus", ["active", "cancelled", "expired", "trial"]).default("active").notNull(),
  subscriptionExpiresAt: timestamp("subscriptionExpiresAt"),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  /** Managed-storage metadata for the authenticated account's optional avatar image. */
  avatarUrl: varchar("avatarUrl", { length: 500 }),
  avatarStorageKey: varchar("avatarStorageKey", { length: 512 }),
  /** Managed-storage metadata for the authenticated account's optional profile cover image. */
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  coverImageStorageKey: varchar("coverImageStorageKey", { length: 512 }),
  /** Presence begins hidden and can only be shared with accepted friends after explicit consent. */
  presenceVisibility: mysqlEnum("presenceVisibility", ["hidden", "friends"]).default("hidden").notNull(),
  /** Latest authenticated foreground heartbeat; cleared when presence visibility is withdrawn. */
  lastPresenceAt: timestamp("lastPresenceAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Private creator-submitted catalog metadata. Media files remain in managed
 * storage; records cannot be public until an administrator approves the
 * submitter's rights attestation and publication request.
 */
export const creatorCatalogItems = mysqlTable("creator_catalog_items", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  mediaType: mysqlEnum("mediaType", ["track", "video", "podcast"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  creatorName: varchar("creatorName", { length: 255 }).notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull(),
  artworkUrl: varchar("artworkUrl", { length: 500 }),
  rightsAttested: boolean("rightsAttested").default(false).notNull(),
  rightsStatement: text("rightsStatement"),
  moderationStatus: mysqlEnum("moderationStatus", ["draft", "submitted", "approved", "rejected", "revoked"]).default("draft").notNull(),
  moderationNote: text("moderationNote"),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CreatorCatalogItem = typeof creatorCatalogItems.$inferSelect;
export type InsertCreatorCatalogItem = typeof creatorCatalogItems.$inferInsert;

/**
 * Account preferences that are safe to sync across a signed-in user's devices.
 * Sensitive privacy, security, and provider authorization controls remain in
 * their dedicated consent-aware services.
 */
export const accountPreferences = mysqlTable("account_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  theme: mysqlEnum("theme", ["system", "dark", "light"]).default("system").notNull(),
  compactMode: boolean("compactMode").default(false).notNull(),
  autoplay: boolean("autoplay").default(true).notNull(),
  shareListeningActivity: boolean("shareListeningActivity").default(false).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccountPreference = typeof accountPreferences.$inferSelect;

/**
 * Opt-in, account-owned controls for the separate project-wide Streama
 * Assistant. This table contains explicit settings only; raw conversations,
 * private media history, and model responses are deliberately not retained.
 */
export const streamaAssistantProfiles = mysqlTable("streama_assistant_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  enabled: boolean("enabled").default(false).notNull(),
  learningEnabled: boolean("learningEnabled").default(false).notNull(),
  responseStyle: mysqlEnum("responseStyle", ["concise", "balanced", "detailed"]).default("balanced").notNull(),
  enabledAt: timestamp("enabledAt"),
  disabledAt: timestamp("disabledAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StreamaAssistantProfile = typeof streamaAssistantProfiles.$inferSelect;

/**
 * Bounded, explicit feedback signals. The message that led to a response and
 * the response text are never stored in this learning ledger.
 */
export const streamaAssistantFeedback = mysqlTable("streama_assistant_feedback", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  signal: mysqlEnum("signal", ["helpful", "not_helpful"]).notNull(),
  routeCategory: mysqlEnum("routeCategory", ["discover", "music", "video", "podcast", "social", "library", "settings", "general"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  ownerCreatedIndex: index("assistant_feedback_owner_created_idx").on(table.userId, table.createdAt),
}));

export type StreamaAssistantFeedback = typeof streamaAssistantFeedback.$inferSelect;

/**
 * Subscription plans table
 */
export const subscriptionPlans = mysqlTable("subscription_plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  tier: mysqlEnum("tier", ["free", "premium_monthly", "premium_yearly", "student", "family"]).notNull().unique(),
  price: int("price").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  billingPeriod: mysqlEnum("billingPeriod", ["monthly", "yearly", "one_time"]).notNull(),
  features: text("features").notNull(),
  maxUsers: int("maxUsers").default(1).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

/**
 * Payment transactions table
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }).notNull(),
  subscriptionTier: mysqlEnum("subscriptionTier", ["free", "premium_monthly", "premium_yearly", "student", "family"]),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Points redemption table
 */
export const pointsRedemptions = mysqlTable("points_redemptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  pointsSpent: int("pointsSpent").notNull(),
  rewardType: varchar("rewardType", { length: 100 }).notNull(),
  rewardDuration: int("rewardDuration").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "expired"]).default("completed").notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PointsRedemption = typeof pointsRedemptions.$inferSelect;
export type InsertPointsRedemption = typeof pointsRedemptions.$inferInsert;

/**
 * Points transactions table
 */
export const pointsTransactions = mysqlTable("points_transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(),
  type: mysqlEnum("type", ["earned", "spent", "bonus", "refund"]).notNull(),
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
export const userTasks = mysqlTable("user_tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  taskType: varchar("taskType", { length: 100 }).notNull(),
  taskName: varchar("taskName", { length: 255 }).notNull(),
  description: text("description"),
  pointsReward: int("pointsReward").notNull(),
  targetCount: int("targetCount").notNull(),
  currentCount: int("currentCount").default(0).notNull(),
  status: mysqlEnum("status", ["active", "completed", "expired"]).default("active").notNull(),
  completedAt: timestamp("completedAt"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserTask = typeof userTasks.$inferSelect;
export type InsertUserTask = typeof userTasks.$inferInsert;

/**
 * Playlists table
 */
export const playlists = mysqlTable("playlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  songs: text("songs"),
  isPublic: boolean("isPublic").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylist = typeof playlists.$inferInsert;

/**
 * Liked songs table
 */
export const likedSongs = mysqlTable("liked_songs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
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
export const listeningHistory = mysqlTable("listening_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  songId: varchar("songId", { length: 255 }).notNull(),
  songTitle: varchar("songTitle", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  album: varchar("album", { length: 255 }),
  duration: int("duration"),
  playedAt: timestamp("playedAt").defaultNow().notNull(),
});

export type ListeningHistory = typeof listeningHistory.$inferSelect;
export type InsertListeningHistory = typeof listeningHistory.$inferInsert;

/**
 * Videos table
 */
export const videos = mysqlTable("videos", {
  id: int("id").autoincrement().primaryKey(),
  videoId: varchar("videoId", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  thumbnail: varchar("thumbnail", { length: 500 }),
  duration: int("duration"),
  views: int("views").default(0).notNull(),
  uploadedBy: int("uploadedBy"),
  isPublic: boolean("isPublic").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Video = typeof videos.$inferSelect;
export type InsertVideo = typeof videos.$inferInsert;

/**
 * Collaborative playlists table
 */
export const collaborativePlaylists = mysqlTable("collaborative_playlists", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlistId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["owner", "editor", "viewer"]).default("viewer").notNull(),
  invitedAt: timestamp("invitedAt").defaultNow().notNull(),
});

export type CollaborativePlaylist = typeof collaborativePlaylists.$inferSelect;
export type InsertCollaborativePlaylist = typeof collaborativePlaylists.$inferInsert;

/**
 * Append-only activity history for authorized collaborative playlist changes.
 * Metadata stores non-sensitive operation context such as a collaborator role or track count.
 */
export const collaborativePlaylistActivities = mysqlTable("collaborative_playlist_activities", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlistId").notNull(),
  actorId: int("actorId").notNull(),
  action: mysqlEnum("action", ["collaborator_invited", "collaborator_removed", "collaborator_role_changed", "tracks_updated"]).notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CollaborativePlaylistActivity = typeof collaborativePlaylistActivities.$inferSelect;
export type InsertCollaborativePlaylistActivity = typeof collaborativePlaylistActivities.$inferInsert;

/**
 * One explicitly selected companion per user. Companion state is server-owned so
 * progression cannot be manipulated from the client.
 */
export const userCompanions = mysqlTable("user_companions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  petType: mysqlEnum("petType", ["lumina", "rhythmix", "sonicwing", "harmonia", "echoform"]).notNull(),
  displayName: varchar("displayName", { length: 64 }).notNull(),
  level: int("level").default(1).notNull(),
  experience: int("experience").default(0).notNull(),
  affinity: int("affinity").default(50).notNull(),
  energy: int("energy").default(100).notNull(),
  mood: mysqlEnum("mood", ["curious", "happy", "focused", "social", "resting"]).default("curious").notNull(),
  roamingEnabled: boolean("roamingEnabled").default(true).notNull(),
  appearance: text("appearance"),
  selectedAt: timestamp("selectedAt").defaultNow().notNull(),
  lastInteractionAt: timestamp("lastInteractionAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCompanion = typeof userCompanions.$inferSelect;
export type InsertUserCompanion = typeof userCompanions.$inferInsert;

/**
 * Per-companion skill tracks. Each skill is unlocked and progressed through
 * validated Streama activity, not client-local counters.
 */
export const companionSkillProgress = mysqlTable("companion_skill_progress", {
  id: int("id").autoincrement().primaryKey(),
  companionId: int("companionId").notNull(),
  skill: mysqlEnum("skill", ["discovery_sense", "queue_flow", "party_pulse", "social_harmony", "echo_memory"]).notNull(),
  level: int("level").default(1).notNull(),
  experience: int("experience").default(0).notNull(),
  unlocked: boolean("unlocked").default(true).notNull(),
  lastUsedAt: timestamp("lastUsedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CompanionSkillProgress = typeof companionSkillProgress.$inferSelect;
export type InsertCompanionSkillProgress = typeof companionSkillProgress.$inferInsert;

/**
 * Append-only, non-sensitive companion interaction ledger used for progression
 * and display-safe activity history. Source keys make high-frequency events
 * idempotent in the service layer.
 */
export const companionInteractions = mysqlTable("companion_interactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  companionId: int("companionId").notNull(),
  interactionType: mysqlEnum("interactionType", ["selected", "pet", "discovery", "liked_song", "playlist_updated", "watch_party", "group_activity", "reward_claimed", "reflection_requested"]).notNull(),
  experienceEarned: int("experienceEarned").default(0).notNull(),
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
export const companionCollectibles = mysqlTable("companion_collectibles", {
  id: int("id").autoincrement().primaryKey(),
  companionId: int("companionId").notNull().unique(),
  ownerId: int("ownerId").notNull(),
  status: mysqlEnum("status", ["eligible", "approved"]).default("eligible").notNull(),
  termsVersion: varchar("termsVersion", { length: 64 }),
  ownerConsentAt: timestamp("ownerConsentAt"),
  metadataSnapshot: text("metadataSnapshot"),
  metadataFingerprint: varchar("metadataFingerprint", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CompanionCollectible = typeof companionCollectibles.$inferSelect;
export type InsertCompanionCollectible = typeof companionCollectibles.$inferInsert;

/**
 * Video mix playlists table
 */
export const videoMixPlaylists = mysqlTable("video_mix_playlists", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: int("createdBy").notNull(),
  videos: text("videos"),
  isPublic: boolean("isPublic").default(true).notNull(),
  views: int("views").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoMixPlaylist = typeof videoMixPlaylists.$inferSelect;
export type InsertVideoMixPlaylist = typeof videoMixPlaylists.$inferInsert;


/**
 * Audio profiles table - personalized sound settings per device
 */
export const audioProfiles = mysqlTable("audio_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  profileName: varchar("profileName", { length: 100 }).notNull(),
  deviceType: mysqlEnum("deviceType", ["headphones", "speakers", "earbuds", "car", "custom"]).notNull(),
  hearingTestId: int("hearingTestId"),
  eqSettings: text("eqSettings"), // JSON: bass, mid, treble, custom frequencies
  preset: varchar("preset", { length: 50 }), // bass_boost, vocal_clarity, balanced, etc.
  isActive: boolean("isActive").default(false).notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AudioProfile = typeof audioProfiles.$inferSelect;
export type InsertAudioProfile = typeof audioProfiles.$inferInsert;

/**
 * Hearing tests table - stores user hearing test results
 */
export const hearingTests = mysqlTable("hearing_tests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  testDate: timestamp("testDate").defaultNow().notNull(),
  frequencyResults: text("frequencyResults").notNull(), // JSON: frequency response data
  leftEarResults: text("leftEarResults"), // JSON: detailed left ear data
  rightEarResults: text("rightEarResults"), // JSON: detailed right ear data
  overallScore: int("overallScore"), // 0-100 score
  hearingAge: int("hearingAge"), // estimated hearing age
  recommendations: text("recommendations"), // AI-generated recommendations
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HearingTest = typeof hearingTests.$inferSelect;
export type InsertHearingTest = typeof hearingTests.$inferInsert;




/**
 * Connected devices for casting and multi-device playback
 */
export const connectedDevices = mysqlTable("connected_devices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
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
export const streamingGroups = mysqlTable("streaming_groups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  ownerId: int("ownerId").notNull(),
  description: text("description"),
  isPublic: boolean("isPublic").default(false).notNull(),
  currentTrackId: varchar("currentTrackId", { length: 255 }),
  currentPlaybackTime: int("currentPlaybackTime").default(0).notNull(),
  isPlaying: boolean("isPlaying").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StreamingGroup = typeof streamingGroups.$inferSelect;
export type InsertStreamingGroup = typeof streamingGroups.$inferInsert;

/**
 * Group members - Enhanced with platform tracking and moderation
 */
export const groupMembers = mysqlTable("group_members", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["owner", "admin", "moderator", "member"]).default("member").notNull(),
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
export const externalAppIntegrations = mysqlTable("external_app_integrations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  appName: varchar("appName", { length: 100 }).notNull(),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  expiresAt: timestamp("expiresAt"),
  isConnected: boolean("isConnected").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ExternalAppIntegration = typeof externalAppIntegrations.$inferSelect;
export type InsertExternalAppIntegration = typeof externalAppIntegrations.$inferInsert;

/**
 * Social feed posts
 */
export const feedPosts = mysqlTable("feed_posts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  contentType: mysqlEnum("contentType", ["song", "video", "playlist", "mix", "group_activity"]).notNull(),
  contentId: varchar("contentId", { length: 255 }).notNull(),
  contentSource: varchar("contentSource", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  thumbnail: varchar("thumbnail", { length: 500 }),
  likes: int("likes").default(0).notNull(),
  shares: int("shares").default(0).notNull(),
  comments: int("comments").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FeedPost = typeof feedPosts.$inferSelect;
export type InsertFeedPost = typeof feedPosts.$inferInsert;

/** One authenticated reaction per user and social-feed post. */
export const feedPostLikes = mysqlTable("feed_post_likes", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniquePostUser: uniqueIndex("feed_like_post_user_uq").on(table.postId, table.userId),
}));

export type FeedPostLike = typeof feedPostLikes.$inferSelect;

/** Authenticated social-feed comments. Content is never generated by the client or server. */
export const feedPostComments = mysqlTable("feed_post_comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  body: varchar("body", { length: 1_000 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  postCreatedIndex: index("feed_comment_post_created_idx").on(table.postId, table.createdAt),
  ownerIndex: index("feed_comment_owner_idx").on(table.userId),
}));

export type FeedPostComment = typeof feedPostComments.$inferSelect;

/**
 * A synchronized, server-owned Watch Party room. Content references are display
 * metadata only; Streama does not proxy or redistribute third-party media.
 */
export const watchParties = mysqlTable("watch_parties", {
  id: int("id").autoincrement().primaryKey(),
  hostId: int("hostId").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  contentType: mysqlEnum("contentType", ["video", "stream"]).notNull(),
  contentId: varchar("contentId", { length: 255 }).notNull(),
  contentTitle: varchar("contentTitle", { length: 255 }).notNull(),
  contentThumbnail: varchar("contentThumbnail", { length: 500 }),
  isPublic: boolean("isPublic").default(true).notNull(),
  isPlaying: boolean("isPlaying").default(false).notNull(),
  positionSeconds: int("positionSeconds").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const watchPartyMembers = mysqlTable("watch_party_members", {
  id: int("id").autoincrement().primaryKey(),
  partyId: int("partyId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["host", "participant"]).default("participant").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
}, table => ({
  uniquePartyUser: uniqueIndex("watch_party_member_uq").on(table.partyId, table.userId),
}));

export type WatchParty = typeof watchParties.$inferSelect;
export type WatchPartyMember = typeof watchPartyMembers.$inferSelect;

/** Explicit person-to-person social consent. A request is private until accepted. */
export const userFriendships = mysqlTable("user_friendships", {
  id: int("id").autoincrement().primaryKey(),
  requesterId: int("requesterId").notNull(),
  recipientId: int("recipientId").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "declined", "blocked"]).default("pending").notNull(),
  blockedByUserId: int("blockedByUserId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
}, table => ({
  uniqueDirection: uniqueIndex("friendship_direction_uq").on(table.requesterId, table.recipientId),
}));

/** One directional, authenticated follow relationship. Blocking removes related follows. */
export const userFollows = mysqlTable("user_follows", {
  id: int("id").autoincrement().primaryKey(),
  followerId: int("followerId").notNull(),
  followingId: int("followingId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniqueFollowerFollowing: uniqueIndex("user_follow_unique_uq").on(table.followerId, table.followingId),
}));

/** Account-owned reports. No moderation outcome is generated until a reviewed workflow exists. */
export const userReports = mysqlTable("user_reports", {
  id: int("id").autoincrement().primaryKey(),
  reporterId: int("reporterId").notNull(),
  reportedUserId: int("reportedUserId").notNull(),
  reason: mysqlEnum("reason", ["harassment", "spam", "impersonation", "safety", "other"]).notNull(),
  details: varchar("details", { length: 1000 }),
  status: mysqlEnum("status", ["pending"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  uniqueReport: uniqueIndex("user_report_unique_uq").on(table.reporterId, table.reportedUserId, table.reason),
  reporterIndex: index("user_report_reporter_idx").on(table.reporterId),
}));

/** An activity a user explicitly chose to share with accepted friends. */
export const friendActivities = mysqlTable("friend_activities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  activityType: mysqlEnum("activityType", ["song", "video", "playlist", "session"]).notNull(),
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
export const videoCallRooms = mysqlTable("video_call_rooms", {
  id: int("id").autoincrement().primaryKey(),
  hostId: int("hostId").notNull(),
  roomName: varchar("roomName", { length: 180 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  status: mysqlEnum("status", ["waiting", "active", "ended"]).default("waiting").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  startedAt: timestamp("startedAt"),
  endedAt: timestamp("endedAt"),
}, table => ({
  uniqueRoomName: uniqueIndex("video_call_room_name_uq").on(table.roomName),
}));

/** Explicit invite acceptance is required before Streama may issue a room token. */
export const videoCallParticipants = mysqlTable("video_call_participants", {
  id: int("id").autoincrement().primaryKey(),
  callId: int("callId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "declined", "left"]).default("pending").notNull(),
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
export const crossAppPlaylists = mysqlTable("cross_app_playlists", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: int("createdBy").notNull(),
  content: text("content"),
  isPublic: boolean("isPublic").default(false).notNull(),
  collaborators: text("collaborators"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CrossAppPlaylist = typeof crossAppPlaylists.$inferSelect;
export type InsertCrossAppPlaylist = typeof crossAppPlaylists.$inferInsert;


/**
 * Active users tracking for real-time online status
 */
export const activeUsers = mysqlTable("active_users", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  status: mysqlEnum("status", ["online", "away", "offline"]).default("online").notNull(),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ActiveUser = typeof activeUsers.$inferSelect;
export type InsertActiveUser = typeof activeUsers.$inferInsert;

/**
 * Chat messages between users
 */
export const chatMessages = mysqlTable("chat_messages", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  recipientId: int("recipientId").notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * Video invite requests with payment tracking
 */
export const videoInvites = mysqlTable("video_invites", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  recipientId: int("recipientId").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "declined", "expired"]).default("pending").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["card", "points"]).notNull(),
  paymentId: int("paymentId"),
  pointsSpent: int("pointsSpent"),
  cost: int("cost").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoInvite = typeof videoInvites.$inferSelect;
export type InsertVideoInvite = typeof videoInvites.$inferInsert;

/**
 * Video invite pricing configuration
 */
export const videoInvitePricing = mysqlTable("video_invite_pricing", {
  id: int("id").autoincrement().primaryKey(),
  durationMinutes: int("durationMinutes").notNull().unique(),
  priceUSD: int("priceUSD").notNull(),
  pointsCost: int("pointsCost").notNull(),
  description: varchar("description", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VideoInvitePricing = typeof videoInvitePricing.$inferSelect;
export type InsertVideoInvitePricing = typeof videoInvitePricing.$inferInsert;


// ========== POINTS PROGRAM ==========
export const pointsTiers = mysqlTable('points_tiers', {
  id: int('id').primaryKey().autoincrement(),
  tierName: text('tier_name').notNull(), // Bronze, Silver, Gold, Platinum, Diamond
  minPoints: int('min_points').notNull(),
  maxPoints: int('max_points'),
  badge: text('badge_url'),
  benefits: text('benefits'), // JSON array of benefits
  createdAt: timestamp('created_at').defaultNow(),
});

export const userPointsBalance = mysqlTable('user_points_balance', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull().references(() => users.id),
  totalPoints: int('total_points').default(0),
  currentTier: text('current_tier'), // Bronze, Silver, Gold, etc.
  lastUpdated: timestamp('last_updated').defaultNow(),
});


export const pointsLeaderboard = mysqlTable("points_leaderboard", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  rank: int("rank"),
  totalPoints: int("total_points"),
  currentTier: varchar("current_tier", { length: 50 }),
  weeklyPoints: int("weekly_points").default(0),
  monthlyPoints: int("monthly_points").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// ========== PODCAST STREAMING ==========
export const podcasts = mysqlTable("podcasts", {
  id: int("id").primaryKey().autoincrement(),
  creatorId: int("creator_id")
    .notNull()
    .references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coverArtUrl: varchar("cover_art_url", { length: 500 }),
  category: varchar("category", { length: 100 }),
  isPublished: boolean("is_published").default(false),
  totalEpisodes: int("total_episodes").default(0),
  totalListeners: int("total_listeners").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const podcastEpisodes = mysqlTable("podcast_episodes", {
  id: int("id").primaryKey().autoincrement(),
  podcastId: int("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  episodeNumber: int("episode_number").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  audioFileUrl: varchar("audio_file_url", { length: 500 }).notNull(),
  durationSeconds: int("duration_seconds"),
  isPublished: boolean("is_published").default(false),
  totalListens: int("total_listens").default(0),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const podcastListeners = mysqlTable("podcast_listeners", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  episodeId: int("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  listenDurationSeconds: int("listen_duration_seconds"),
  isCompleted: boolean("is_completed").default(false),
  rating: int("rating"),
  review: text("review"),
  listeningStartedAt: timestamp("listening_started_at"),
  listeningCompletedAt: timestamp("listening_completed_at"),
});

// ========== PLATFORM INTEGRATIONS ==========
export const platformIntegrations = mysqlTable("platform_integrations", {
  id: int("id").primaryKey().autoincrement(),
  platformName: varchar("platform_name", { length: 100 }).notNull().unique(),
  oauthClientId: varchar("oauth_client_id", { length: 500 }),
  oauthClientSecret: varchar("oauth_client_secret", { length: 500 }),
  apiKey: text("apiKey"),
  apiSecret: text("apiSecret"),
  redirectUri: varchar("redirect_uri", { length: 500 }),
  scopes: text("scopes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPlatformConnections = mysqlTable("user_platform_connections", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  platformName: varchar("platform_name", { length: 100 }).notNull(),
  platformUserId: varchar("platform_user_id", { length: 255 }).notNull(),
  platformUsername: varchar("platform_username", { length: 255 }),
  accessToken: text("accessToken"),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  isActive: boolean("is_active").default(true),
  connectedAt: timestamp("connected_at").defaultNow(),
  disconnectedAt: timestamp("disconnected_at"),
});

// ========== CROSS-PLATFORM GROUP CHATS ==========
export const crossPlatformGroups = mysqlTable("cross_platform_groups", {
  id: int("id").primaryKey().autoincrement(),
  groupName: varchar("group_name", { length: 255 }).notNull(),
  groupDescription: text("group_description"),
  createdBy: int("created_by")
    .notNull()
    .references(() => users.id),
  platforms: text("platforms"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

/** Explicit consented membership for cross-platform group conversations. */
export const crossPlatformGroupMembers = mysqlTable(
  "cross_platform_group_members",
  {
    id: int("id").primaryKey().autoincrement(),
    groupId: int("group_id").notNull().references(() => crossPlatformGroups.id),
    userId: int("user_id").notNull().references(() => users.id),
    role: mysqlEnum("role", ["owner", "member"]).notNull().default("member"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  table => ({ groupUserUnique: uniqueIndex("cross_platform_group_members_group_user_unique").on(table.groupId, table.userId) }),
);

export const groupChatMessages = mysqlTable("group_chat_messages", {
  id: int("id").primaryKey().autoincrement(),
  groupId: int("group_id")
    .notNull()
    .references(() => crossPlatformGroups.id),
  senderUserId: int("sender_user_id")
    .notNull()
    .references(() => users.id),
  messageContent: text("message_content").notNull(),
  platformSource: varchar("platform_source", { length: 100 }),
  mediaUrls: text("media_urls"),
  syncedToPlatforms: text("synced_to_platforms"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groupInvites = mysqlTable("group_invites", {
  id: int("id").primaryKey().autoincrement(),
  groupId: int("group_id")
    .notNull()
    .references(() => crossPlatformGroups.id),
  fromUserId: int("from_user_id")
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
export const notifications = mysqlTable("notifications", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  type: mysqlEnum("type", [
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
  ]).notNull(),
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
export const referralCodes = mysqlTable("referral_codes", {
  id: int("id").primaryKey().autoincrement(),
  ownerId: int("owner_id")
    .notNull()
    .references(() => users.id)
    .unique(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

export type ReferralCode = typeof referralCodes.$inferSelect;

export const referrals = mysqlTable("referrals", {
  id: int("id").primaryKey().autoincrement(),
  referrerId: int("referrer_id")
    .notNull()
    .references(() => users.id),
  referredUserId: int("referred_user_id")
    .notNull()
    .references(() => users.id),
  referralCode: varchar("referral_code", { length: 50 }).notNull(),
  bonusPointsAwarded: int("bonus_points_awarded").default(0).notNull(),
  referrerBonusPoints: int("referrer_bonus_points").default(100).notNull(),
  referredUserBonusPoints: int("referred_user_bonus_points").default(50).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "expired"]).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"),
}, table => ({
  uniqueReferredUser: uniqueIndex("referrals_referred_user_uq").on(table.referredUserId),
}));

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ========== ANALYTICS & ENGAGEMENT TRACKING ==========
export const userAnalytics = mysqlTable("user_analytics", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  totalSongsStreamed: int("total_songs_streamed").default(0).notNull(),
  totalVideosWatched: int("total_videos_watched").default(0).notNull(),
  totalPodcastsListened: int("total_podcasts_listened").default(0).notNull(),
  totalGroupsJoined: int("total_groups_joined").default(0).notNull(),
  totalGroupsCreated: int("total_groups_created").default(0).notNull(),
  totalPlatformsConnected: int("total_platforms_connected").default(0).notNull(),
  totalPointsEarned: int("total_points_earned").default(0).notNull(),
  totalPointsSpent: int("total_points_spent").default(0).notNull(),
  totalInvitesSent: int("total_invites_sent").default(0).notNull(),
  totalInvitesReceived: int("total_invites_received").default(0).notNull(),
  averageSessionDuration: int("average_session_duration").default(0).notNull(), // in seconds
  lastActiveAt: timestamp("last_active_at"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserAnalytics = typeof userAnalytics.$inferSelect;
export type InsertUserAnalytics = typeof userAnalytics.$inferInsert;

// ========== DAILY ENGAGEMENT METRICS ==========
export const dailyEngagementMetrics = mysqlTable("daily_engagement_metrics", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  songsStreamed: int("songs_streamed").default(0).notNull(),
  videosWatched: int("videos_watched").default(0).notNull(),
  podcastsListened: int("podcasts_listened").default(0).notNull(),
  pointsEarned: int("points_earned").default(0).notNull(),
  sessionCount: int("session_count").default(0).notNull(),
  totalSessionDuration: int("total_session_duration").default(0).notNull(), // in seconds
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DailyEngagementMetrics = typeof dailyEngagementMetrics.$inferSelect;
export type InsertDailyEngagementMetrics = typeof dailyEngagementMetrics.$inferInsert;

// ========== ACHIEVEMENTS & MILESTONES ==========
export const achievements = mysqlTable("achievements", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 500 }),
  category: varchar("category", { length: 50 }).notNull(), // streaming, social, points, etc.
  requirement: int("requirement").notNull(), // e.g., 100 songs for "Century Listener"
  requirementType: varchar("requirement_type", { length: 50 }).notNull(), // songs_streamed, points_earned, etc.
  rewardPoints: int("reward_points").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

export const userAchievements = mysqlTable("user_achievements", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  achievementId: int("achievement_id")
    .notNull()
    .references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = typeof userAchievements.$inferInsert;

// ========== PODCAST SERIES ==========
export const podcastSeries = mysqlTable("podcast_series", {
  id: int("id").primaryKey().autoincrement(),
  podcastId: int("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  seasonNumber: int("season_number"),
  episodeCount: int("episode_count").default(0).notNull(),
  coverArtUrl: varchar("cover_art_url", { length: 500 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PodcastSeries = typeof podcastSeries.$inferSelect;
export type InsertPodcastSeries = typeof podcastSeries.$inferInsert;

// Link episodes to series
export const episodeSeries = mysqlTable("episode_series", {
  id: int("id").primaryKey().autoincrement(),
  episodeId: int("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  seriesId: int("series_id")
    .notNull()
    .references(() => podcastSeries.id),
  episodeOrderInSeries: int("episode_order_in_series").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type EpisodeSeries = typeof episodeSeries.$inferSelect;
export type InsertEpisodeSeries = typeof episodeSeries.$inferInsert;

// ========== PODCAST RATINGS & REVIEWS ==========
export const podcastRatings = mysqlTable("podcast_ratings", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  podcastId: int("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  rating: int("rating").notNull(), // 1-5 stars
  review: text("review"),
  isVerifiedListener: boolean("is_verified_listener").default(false).notNull(),
  helpfulCount: int("helpful_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PodcastRating = typeof podcastRatings.$inferSelect;
export type InsertPodcastRating = typeof podcastRatings.$inferInsert;

export const episodeRatings = mysqlTable("episode_ratings", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  episodeId: int("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id),
  rating: int("rating").notNull(), // 1-5 stars
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EpisodeRating = typeof episodeRatings.$inferSelect;
export type InsertEpisodeRating = typeof episodeRatings.$inferInsert;

// ========== PODCAST TRANSCRIPTIONS ==========
export const podcastTranscriptions = mysqlTable("podcast_transcriptions", {
  id: int("id").primaryKey().autoincrement(),
  episodeId: int("episode_id")
    .notNull()
    .references(() => podcastEpisodes.id)
    .unique(),
  transcriptionText: text("transcription_text").notNull(),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  isAutoGenerated: boolean("is_auto_generated").default(true).notNull(),
  confidence: int("confidence").default(0).notNull(), // 0-100
  timestampedSegments: text("timestamped_segments"), // JSON array of {start, end, text}
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PodcastTranscription = typeof podcastTranscriptions.$inferSelect;
export type InsertPodcastTranscription = typeof podcastTranscriptions.$inferInsert;

// ========== PODCAST SUBSCRIPTIONS ==========
export const podcastSubscriptions = mysqlTable("podcast_subscriptions", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  podcastId: int("podcast_id")
    .notNull()
    .references(() => podcasts.id),
  notifyOnNewEpisode: boolean("notify_on_new_episode").default(true).notNull(),
  autoDownload: boolean("auto_download").default(false).notNull(),
  subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
});

export type PodcastSubscription = typeof podcastSubscriptions.$inferSelect;
export type InsertPodcastSubscription = typeof podcastSubscriptions.$inferInsert;

// ========== COLLABORATIVE MUSIC QUEUE ==========
export const collaborativeMusicQueues = mysqlTable("collaborative_music_queues", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  hostId: int("host_id").notNull(),
  isDJMode: boolean("is_dj_mode").default(false).notNull(),
  djSettings: json("dj_settings"),
  currentVolume: int("current_volume").default(80),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CollaborativeMusicQueue = typeof collaborativeMusicQueues.$inferSelect;
export type InsertCollaborativeMusicQueue = typeof collaborativeMusicQueues.$inferInsert;

export const queueTracks = mysqlTable("queue_tracks", {
  id: varchar("id", { length: 36 }).primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  trackId: varchar("track_id", { length: 100 }).notNull(),
  trackTitle: varchar("track_title", { length: 300 }).notNull(),
  trackArtist: varchar("track_artist", { length: 300 }),
  trackDuration: int("track_duration"), // seconds
  addedBy: int("added_by").notNull(),
  position: int("position").notNull(),
  votes: int("votes").default(0).notNull(),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, playing, played, skipped, removed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type QueueTrack = typeof queueTracks.$inferSelect;
export type InsertQueueTrack = typeof queueTracks.$inferInsert;

export const queueParticipants = mysqlTable("queue_participants", {
  id: int("id").autoincrement().primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  userId: int("user_id").notNull(),
  role: varchar("role", { length: 20 }).default("guest").notNull(), // host, dj, guest
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export type QueueParticipant = typeof queueParticipants.$inferSelect;
export type InsertQueueParticipant = typeof queueParticipants.$inferInsert;

/** A participant can cast at most one vote for a specific track in a queue. */
export const queueTrackVotes = mysqlTable("queue_track_votes", {
  id: int("id").autoincrement().primaryKey(),
  queueId: varchar("queue_id", { length: 36 }).notNull(),
  trackId: varchar("track_id", { length: 36 }).notNull(),
  userId: int("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => [
  uniqueIndex("uq_qtv_queue_track_user").on(table.queueId, table.trackId, table.userId),
]);

export type QueueTrackVote = typeof queueTrackVotes.$inferSelect;
export type InsertQueueTrackVote = typeof queueTrackVotes.$inferInsert;


// ========== COLLABORATIVE PLAYLISTS ENHANCEMENT ==========
export const playlistContributions = mysqlTable("playlist_contributions", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlist_id").notNull(),
  userId: int("user_id").notNull(),
  action: varchar("action", { length: 50 }).notNull(), // added_track, removed_track, reordered, updated_info
  trackId: varchar("track_id", { length: 255 }),
  trackTitle: varchar("track_title", { length: 255 }),
  trackArtist: varchar("track_artist", { length: 255 }),
  details: text("details"), // JSON string with additional details
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlaylistContribution = typeof playlistContributions.$inferSelect;
export type InsertPlaylistContribution = typeof playlistContributions.$inferInsert;

export const playlistVersionHistory = mysqlTable("playlist_version_history", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlist_id").notNull(),
  versionNumber: int("version_number").notNull(),
  snapshot: text("snapshot").notNull(), // JSON snapshot of playlist state
  changedBy: int("changed_by").notNull(),
  changeDescription: varchar("change_description", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlaylistVersionHistory = typeof playlistVersionHistory.$inferSelect;
export type InsertPlaylistVersionHistory = typeof playlistVersionHistory.$inferInsert;

export const playlistRealTimeSync = mysqlTable("playlist_realtime_sync", {
  id: int("id").autoincrement().primaryKey(),
  playlistId: int("playlist_id").notNull(),
  userId: int("user_id").notNull(),
  connectionId: varchar("connection_id", { length: 100 }).notNull(),
  lastSyncAt: timestamp("last_sync_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export type PlaylistRealTimeSync = typeof playlistRealTimeSync.$inferSelect;
export type InsertPlaylistRealTimeSync = typeof playlistRealTimeSync.$inferInsert;

// ========== LICENSE KEY SYSTEM ==========
export const licenseKeys = mysqlTable("license_keys", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  userId: int("user_id").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "revoked", "expired"]).default("active").notNull(),
  licenseType: mysqlEnum("license_type", ["personal", "commercial", "enterprise", "developer"]).default("personal").notNull(),
  maxInstances: int("max_instances").default(1).notNull(),
  activeInstances: int("active_instances").default(0).notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  revokedAt: timestamp("revoked_at"),
  revokedReason: text("revoked_reason"),
});

export type LicenseKey = typeof licenseKeys.$inferSelect;
export type InsertLicenseKey = typeof licenseKeys.$inferInsert;

export const licenseActivations = mysqlTable("license_activations", {
  id: int("id").autoincrement().primaryKey(),
  licenseKeyId: int("license_key_id").notNull(),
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

export const licenseValidationLogs = mysqlTable("license_validation_logs", {
  id: int("id").autoincrement().primaryKey(),
  licenseKeyId: int("license_key_id").notNull(),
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
export const companionNearbyPresence = mysqlTable("companion_nearby_presence", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  proximityCell: varchar("proximity_cell", { length: 96 }).notNull(),
  rangePreset: mysqlEnum("range_preset", ["same_cell", "nearby_community", "friends_only"]).default("same_cell").notNull(),
  activityStatus: mysqlEnum("activity_status", ["available", "busy"]).default("available").notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type CompanionNearbyPresence = typeof companionNearbyPresence.$inferSelect;
export type InsertCompanionNearbyPresence = typeof companionNearbyPresence.$inferInsert;

export const companionInvitations = mysqlTable("companion_invitations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  invitationType: mysqlEnum("invitation_type", ["battle", "breed"]).notNull(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  inviterUserId: int("inviter_user_id").notNull(),
  recipientUserId: int("recipient_user_id").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "declined", "cancelled", "expired"]).default("pending").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionInvitation = typeof companionInvitations.$inferSelect;
export type InsertCompanionInvitation = typeof companionInvitations.$inferInsert;

export const companionBattles = mysqlTable("companion_battles", {
  id: varchar("id", { length: 36 }).primaryKey(),
  initiatorUserId: int("initiator_user_id").notNull(),
  opponentUserId: int("opponent_user_id").notNull(),
  status: mysqlEnum("status", ["pending", "ready", "resolved", "cancelled", "expired"]).default("pending").notNull(),
  resolutionSeed: varchar("resolution_seed", { length: 96 }).notNull(),
  winnerUserId: int("winner_user_id"),
  summary: text("summary"),
  expiresAt: timestamp("expires_at").notNull(),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBattle = typeof companionBattles.$inferSelect;
export type InsertCompanionBattle = typeof companionBattles.$inferInsert;

export const companionBreedingSessions = mysqlTable("companion_breeding_sessions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  initiatorUserId: int("initiator_user_id").notNull(),
  status: mysqlEnum("status", ["pending", "ready", "completed", "cancelled", "expired"]).default("pending").notNull(),
  maximumParents: int("maximum_parents").default(3).notNull(),
  resolutionSeed: varchar("resolution_seed", { length: 96 }).notNull(),
  lineageId: varchar("lineage_id", { length: 36 }),
  expiresAt: timestamp("expires_at").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBreedingSession = typeof companionBreedingSessions.$inferSelect;
export type InsertCompanionBreedingSession = typeof companionBreedingSessions.$inferInsert;

export const companionBreedingParticipants = mysqlTable("companion_breeding_participants", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("session_id", { length: 36 }).notNull(),
  userId: int("user_id").notNull(),
  parentCompanionId: int("parent_companion_id").notNull(),
  status: mysqlEnum("status", ["invited", "accepted", "withdrawn"]).default("invited").notNull(),
  joinedAt: timestamp("joined_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionBreedingParticipant = typeof companionBreedingParticipants.$inferSelect;
export type InsertCompanionBreedingParticipant = typeof companionBreedingParticipants.$inferInsert;

export const companionLineages = mysqlTable("companion_lineages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  parentSignature: varchar("parent_signature", { length: 255 }).notNull(),
  inheritedSkills: text("inherited_skills").notNull(),
  traitProfile: text("trait_profile").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type CompanionLineage = typeof companionLineages.$inferSelect;
export type InsertCompanionLineage = typeof companionLineages.$inferInsert;

export const companionOffspring = mysqlTable("companion_offspring", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerUserId: int("owner_user_id").notNull(),
  lineageId: varchar("lineage_id", { length: 36 }).notNull(),
  displayName: varchar("display_name", { length: 64 }).notNull(),
  petType: mysqlEnum("pet_type", ["lumina", "rhythmix", "sonicwing", "harmonia", "echoform", "hybrid"]).default("hybrid").notNull(),
  primarySkill: varchar("primary_skill", { length: 64 }).notNull(),
  supportingSkills: text("supporting_skills").notNull(),
  traitProfile: text("trait_profile").notNull(),
  level: int("level").default(1).notNull(),
  experience: int("experience").default(0).notNull(),
  active: boolean("active").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type CompanionOffspring = typeof companionOffspring.$inferSelect;
export type InsertCompanionOffspring = typeof companionOffspring.$inferInsert;

/**
 * Pet MemeCards are companion-derived, owner-consented collectible records. They
 * are not blockchain assets and do not imply a live sale, payout, or print
 * entitlement unless the separately provider-verified workflow confirms it.
 */
export const petMemeCards = mysqlTable("pet_meme_cards", {
  id: varchar("id", { length: 36 }).primaryKey(),
  companionId: int("companion_id").notNull().unique(),
  ownerId: int("owner_id").notNull(),
  serialNumber: varchar("serial_number", { length: 80 }).notNull().unique(),
  status: mysqlEnum("status", ["draft", "minted", "listed", "locked", "retired"]).default("draft").notNull(),
  rarity: mysqlEnum("rarity", ["common", "uncommon", "rare", "epic", "mythic"]).notNull(),
  rarityScore: int("rarity_score").notNull(),
  condition: mysqlEnum("condition", ["mint", "played", "preserved"]).default("mint").notNull(),
  generation: int("generation").default(1).notNull(),
  cardSetId: varchar("card_set_id", { length: 36 }),
  selectedCaptionId: varchar("selected_caption_id", { length: 36 }),
  cardArtMode: mysqlEnum("card_art_mode", ["standard", "holograph"]).default("holograph").notNull(),
  metadataSnapshot: text("metadata_snapshot").notNull(),
  metadataFingerprint: varchar("metadata_fingerprint", { length: 128 }).notNull(),
  qrNonce: varchar("qr_nonce", { length: 96 }).notNull(),
  provenanceCid: varchar("provenance_cid", { length: 128 }),
  provenanceStatus: mysqlEnum("provenance_status", ["pending", "pinned", "unavailable"]).default("pending").notNull(),
  mintedAt: timestamp("minted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  ownerStatusIndex: index("pet_card_owner_status_idx").on(table.ownerId, table.status),
  setIndex: index("pet_card_set_idx").on(table.cardSetId),
}));
export type PetMemeCard = typeof petMemeCards.$inferSelect;

export const petCardListings = mysqlTable("pet_card_listings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  sellerId: int("seller_id").notNull(),
  listingType: mysqlEnum("listing_type", ["fixed", "auction", "bid_request"]).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  askingAmountCents: int("asking_amount_cents").notNull(),
  status: mysqlEnum("status", ["draft", "active", "reserved", "sold", "cancelled", "expired", "unavailable"]).default("draft").notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  cardStatusIndex: index("pet_card_listing_card_status_idx").on(table.cardId, table.status),
  sellerStatusIndex: index("pet_card_listing_seller_status_idx").on(table.sellerId, table.status),
}));
export type PetCardListing = typeof petCardListings.$inferSelect;

export const petCardTrades = mysqlTable("pet_card_trades", {
  id: varchar("id", { length: 36 }).primaryKey(),
  proposerId: int("proposer_id").notNull(),
  recipientId: int("recipient_id").notNull(),
  status: mysqlEnum("status", ["draft", "pending", "accepted", "declined", "cancelled", "expired", "unavailable"]).default("draft").notNull(),
  expiresAt: timestamp("expires_at"),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  recipientStatusIndex: index("pet_card_trade_recipient_status_idx").on(table.recipientId, table.status),
  proposerStatusIndex: index("pet_card_trade_proposer_status_idx").on(table.proposerId, table.status),
}));
export type PetCardTrade = typeof petCardTrades.$inferSelect;

export const petCardTradeItems = mysqlTable("pet_card_trade_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  tradeId: varchar("trade_id", { length: 36 }).notNull(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  offeredByUserId: int("offered_by_user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  tradeIndex: index("pet_card_trade_item_trade_idx").on(table.tradeId),
  uniqueTradeCard: uniqueIndex("pet_card_trade_item_uq").on(table.tradeId, table.cardId),
}));

export const petCardTransactions = mysqlTable("pet_card_transactions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  listingId: varchar("listing_id", { length: 36 }),
  buyerId: int("buyer_id").notNull(),
  sellerId: int("seller_id").notNull(),
  grossAmountCents: int("gross_amount_cents").notNull(),
  sellerAmountCents: int("seller_amount_cents").notNull(),
  platformAmountCents: int("platform_amount_cents").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  provider: mysqlEnum("provider", ["stripe_connect", "paypal_marketplace", "unavailable"]).default("unavailable").notNull(),
  providerReference: varchar("provider_reference", { length: 255 }),
  status: mysqlEnum("status", ["pending", "provider_confirmed", "fulfilled", "refunded", "failed", "unavailable"]).default("unavailable").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_transaction_card_idx").on(table.cardId),
  sellerIndex: index("pet_card_transaction_seller_idx").on(table.sellerId),
}));

export const petCardProvenance = mysqlTable("pet_card_provenance", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  eventType: mysqlEnum("event_type", ["minted", "caption_locked", "listed", "listing_cancelled", "trade_proposed", "trade_completed", "print_requested", "condition_preserved"]).notNull(),
  actorId: int("actor_id").notNull(),
  payloadFingerprint: varchar("payload_fingerprint", { length: 128 }).notNull(),
  ipfsCid: varchar("ipfs_cid", { length: 128 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  cardCreatedIndex: index("pet_card_provenance_card_created_idx").on(table.cardId, table.createdAt),
}));

export const petCardPrintJobs = mysqlTable("pet_card_print_jobs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  ownerId: int("owner_id").notNull(),
  finish: mysqlEnum("finish", ["matte", "glossy", "holofoil", "embossed"]).notNull(),
  status: mysqlEnum("status", ["draft", "requested", "provider_confirmed", "fulfilled", "cancelled", "unavailable"]).default("draft").notNull(),
  provider: varchar("provider", { length: 80 }),
  providerReference: varchar("provider_reference", { length: 255 }),
  verificationToken: varchar("verification_token", { length: 128 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  ownerStatusIndex: index("pet_card_print_owner_status_idx").on(table.ownerId, table.status),
}));

export const petCardMemeCaptions = mysqlTable("pet_card_meme_captions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  tone: mysqlEnum("tone", ["wholesome", "playful", "lore"]).notNull(),
  caption: varchar("caption", { length: 280 }).notNull(),
  source: mysqlEnum("source", ["owner", "assistant"]).notNull(),
  selected: boolean("selected").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_caption_card_idx").on(table.cardId),
}));

export const petCardSets = mysqlTable("pet_card_sets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: varchar("description", { length: 500 }),
  status: mysqlEnum("status", ["draft", "active", "retired"]).default("draft").notNull(),
  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const petCardGrading = mysqlTable("pet_card_grading", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cardId: varchar("card_id", { length: 36 }).notNull(),
  ownerId: int("owner_id").notNull(),
  status: mysqlEnum("status", ["draft", "requested", "provider_confirmed", "graded", "cancelled", "unavailable"]).default("draft").notNull(),
  provider: varchar("provider", { length: 80 }),
  providerReference: varchar("provider_reference", { length: 255 }),
  grade: varchar("grade", { length: 40 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  cardIndex: index("pet_card_grading_card_idx").on(table.cardId),
}));

/** Versioned acknowledgement of the legal documents shown after authenticated sign-up. */
export const userLegalAcceptances = mysqlTable("user_legal_acceptances", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  termsVersion: varchar("terms_version", { length: 64 }).notNull(),
  privacyVersion: varchar("privacy_version", { length: 64 }).notNull(),
  termsAcceptedAt: timestamp("terms_accepted_at").notNull(),
  privacyAcceptedAt: timestamp("privacy_accepted_at").notNull(),
  acceptanceSource: mysqlEnum("acceptance_source", ["sign_up", "material_update"]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type UserLegalAcceptance = typeof userLegalAcceptances.$inferSelect;

/**
 * Live audio/DJ sets, video broadcasts, and real-time AI media drops.
 */
export const streams = mysqlTable("streams", {
  id: varchar("id", { length: 36 }).primaryKey(),
  creatorId: int("creator_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  streamType: mysqlEnum("stream_type", ["video", "audio_dj", "ai_drop"]).default("video").notNull(),
  playbackUrl: text("playback_url").notNull(),
  protocol: mysqlEnum("protocol", ["hls", "webrtc", "direct"]).default("hls").notNull(),
  coverArtUrl: text("cover_art_url"),
  isLive: boolean("is_live").default(false).notNull(),
  metadata: text("metadata").notNull(), // JSON string storing current_track, prompt, bpm, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  liveStatusIdx: index("streams_is_live_idx").on(table.isLive, table.createdAt),
  creatorIdx: index("streams_creator_idx").on(table.creatorId),
}));

export type Stream = typeof streams.$inferSelect;
export type InsertStream = typeof streams.$inferInsert;
