import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./schema";

export const books = mysqlTable("books", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  author: varchar("author", { length: 255 }),
  description: text("description"),
  content: text("content"), // Full text content of the book
  source: varchar("source", { length: 100 }).notNull(), // e.g., 'gutenberg', 'openlibrary'
  sourceId: varchar("sourceId", { length: 255 }), // External ID from source
  sourceUrl: varchar("sourceUrl", { length: 500 }), // URL to original source
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  language: varchar("language", { length: 10 }).default("en"),
  publicationYear: int("publicationYear"),
  wordCount: int("wordCount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

export const audioFiles = mysqlTable("audioFiles", {
  id: int("id").autoincrement().primaryKey(),
  bookId: int("bookId").notNull().references(() => books.id),
  chapterNumber: int("chapterNumber").default(0), // 0 for full book, >0 for chapters
  chapterTitle: varchar("chapterTitle", { length: 500 }),
  audioUrl: varchar("audioUrl", { length: 500 }).notNull(), // S3 URL to audio file
  audioKey: varchar("audioKey", { length: 255 }).notNull(), // S3 key for reference
  durationSeconds: int("durationSeconds"),
  narratorVoice: varchar("narratorVoice", { length: 100 }).default("default"), // Voice ID/name
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AudioFile = typeof audioFiles.$inferSelect;
export type InsertAudioFile = typeof audioFiles.$inferInsert;

export const userLibrary = mysqlTable("userLibrary", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  bookId: int("bookId").notNull().references(() => books.id),
  status: mysqlEnum("status", ["reading", "completed", "archived"]).default("reading"),
  currentChapter: int("currentChapter").default(0),
  currentPosition: int("currentPosition").default(0), // Seconds into audio
  readingProgress: int("readingProgress").default(0), // Percentage 0-100
  notes: text("notes"),
  addedAt: timestamp("addedAt").defaultNow().notNull(),
  lastReadAt: timestamp("lastReadAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserLibraryEntry = typeof userLibrary.$inferSelect;
export type InsertUserLibraryEntry = typeof userLibrary.$inferInsert;

export const audioSessions = mysqlTable("audioSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  audioFileId: int("audioFileId").notNull().references(() => audioFiles.id),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endedAt: timestamp("endedAt"),
  positionSeconds: int("positionSeconds").default(0),
  isCompleted: mysqlEnum("isCompleted", ["true", "false"]).default("false"),
  narratorFeedback: varchar("narratorFeedback", { length: 500 }), // User feedback on narration
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AudioSession = typeof audioSessions.$inferSelect;
export type InsertAudioSession = typeof audioSessions.$inferInsert;

export const userCreations = mysqlTable("userCreations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  voiceTranscription: text("voiceTranscription"), // Transcribed text from voice input
  visualPrompt: text("visualPrompt"), // Generated prompt for image generation
  imageUrl: varchar("imageUrl", { length: 500 }), // S3 URL to generated image
  imageKey: varchar("imageKey", { length: 255 }), // S3 key for reference
  visualStyle: varchar("visualStyle", { length: 100 }).default("cinematic"), // User's chosen style
  emotionalTone: varchar("emotionalTone", { length: 255 }), // Detected emotion from voice
  confidenceScore: int("confidenceScore"), // 0-100 confidence in emotion detection
  title: varchar("title", { length: 500 }), // User-given title
  description: text("description"), // User-given description
  isPublic: mysqlEnum("isPublic", ["true", "false"]).default("false"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCreation = typeof userCreations.$inferSelect;
export type InsertUserCreation = typeof userCreations.$inferInsert;

export const voiceAnalysis = mysqlTable("voiceAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  creationId: int("creationId").notNull().references(() => userCreations.id),
  audioUrl: varchar("audioUrl", { length: 500 }), // S3 URL to original voice recording
  audioKey: varchar("audioKey", { length: 255 }), // S3 key for reference
  durationSeconds: int("durationSeconds"),
  primaryEmotion: varchar("primaryEmotion", { length: 100 }), // e.g., 'joy', 'sadness', 'anger'
  emotionScores: text("emotionScores"), // JSON with emotion probabilities
  tone: varchar("tone", { length: 100 }), // e.g., 'energetic', 'calm', 'dramatic'
  pace: varchar("pace", { length: 100 }), // e.g., 'fast', 'moderate', 'slow'
  intensity: int("intensity"), // 0-100 intensity level
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VoiceAnalysis = typeof voiceAnalysis.$inferSelect;
export type InsertVoiceAnalysis = typeof voiceAnalysis.$inferInsert;
export const historicalContent = mysqlTable("historicalContent", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  author: varchar("author", { length: 255 }),
  description: text("description"),
  content: text("content"),
  contentType: mysqlEnum("contentType", [
    "article",
    "biography",
    "timeline",
    "document",
    "speech",
    "historical_fiction",
  ]).notNull(),
  period: varchar("period", { length: 255 }),
  startYear: int("startYear"),
  endYear: int("endYear"),
  location: varchar("location", { length: 255 }),
  historicalFigures: text("historicalFigures"),
  tags: text("tags"),
  source: varchar("source", { length: 100 }).notNull(),
  sourceId: varchar("sourceId", { length: 255 }),
  sourceUrl: varchar("sourceUrl", { length: 500 }),
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  language: varchar("language", { length: 10 }).default("en"),
  wordCount: int("wordCount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HistoricalContent = typeof historicalContent.$inferSelect;
export type InsertHistoricalContent = typeof historicalContent.$inferInsert;

export const historicalVisuals = mysqlTable("historicalVisuals", {
  id: int("id").autoincrement().primaryKey(),
  historicalContentId: int("historicalContentId")
    .notNull()
    .references(() => historicalContent.id),
  timestamp: int("timestamp"),
  imageUrl: varchar("imageUrl", { length: 500 }).notNull(),
  imageKey: varchar("imageKey", { length: 255 }).notNull(),
  visualType: mysqlEnum("visualType", [
    "period_artwork",
    "historical_photo",
    "map",
    "portrait",
    "document",
    "reconstruction",
  ]).notNull(),
  caption: text("caption"),
  historicalContext: text("historicalContext"),
  period: varchar("period", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricalVisual = typeof historicalVisuals.$inferSelect;
export type InsertHistoricalVisual = typeof historicalVisuals.$inferInsert;

export const historicalTimelines = mysqlTable("historicalTimelines", {
  id: int("id").autoincrement().primaryKey(),
  historicalContentId: int("historicalContentId")
    .notNull()
    .references(() => historicalContent.id),
  eventTitle: varchar("eventTitle", { length: 500 }).notNull(),
  eventDate: varchar("eventDate", { length: 100 }),
  year: int("year"),
  month: int("month"),
  day: int("day"),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  location: varchar("location", { length: 255 }),
  significance: varchar("significance", { length: 100 }),
  sequenceOrder: int("sequenceOrder"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricalTimeline = typeof historicalTimelines.$inferSelect;
export type InsertHistoricalTimeline = typeof historicalTimelines.$inferInsert;

/** User-level playback and language preferences. */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id).unique(),
  narratorVoiceId: varchar("narratorVoiceId", { length: 120 }),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  playbackSpeed: varchar("playbackSpeed", { length: 10 }).default("1").notNull(),
  visualStyle: varchar("visualStyle", { length: 100 }).default("cinematic").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;

/** Saved passages, positions, and notes for a user's reading journey. */
export const userBookmarks = mysqlTable("userBookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  bookId: int("bookId").notNull().references(() => books.id),
  positionSeconds: int("positionSeconds").default(0).notNull(),
  label: varchar("label", { length: 255 }),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserBookmark = typeof userBookmarks.$inferSelect;
export type InsertUserBookmark = typeof userBookmarks.$inferInsert;

/** Essential Stripe references plus the product-level plan decision. */
export const userPlans = mysqlTable("userPlans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id).unique(),
  plan: mysqlEnum("plan", ["free", "premium"]).default("free").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPlan = typeof userPlans.$inferSelect;
export type InsertUserPlan = typeof userPlans.$inferInsert;

/** Lightweight operational metrics for cache performance and scene generation latency. */
export const visualPrefetchMetrics = mysqlTable("visualPrefetchMetrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  bookId: int("bookId"),
  eventType: mysqlEnum("eventType", ["cache_hit", "cache_miss", "generation_error"]).notNull(),
  source: mysqlEnum("source", ["foreground", "prefetch"]).notNull(),
  cacheKey: varchar("cacheKey", { length: 64 }).notNull(),
  durationMs: int("durationMs").default(0).notNull(),
  queueWaitMs: int("queueWaitMs").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userCreatedAtIdx: index("visual_prefetch_user_created_at_idx").on(table.userId, table.createdAt),
  createdAtIdx: index("visual_prefetch_created_at_idx").on(table.createdAt),
}));

export type VisualPrefetchMetric = typeof visualPrefetchMetrics.$inferSelect;
export type InsertVisualPrefetchMetric = typeof visualPrefetchMetrics.$inferInsert;

export const streams = mysqlTable("streams", {
  id: varchar("id", { length: 36 }).primaryKey(),
  creatorId: int("creatorId").notNull().references(() => users.id),
  title: varchar("title", { length: 200 }).notNull(),
  streamType: mysqlEnum("streamType", ["video", "audio_dj", "ai_drop"]).notNull(),
  playbackUrl: text("playbackUrl").notNull(),
  protocol: mysqlEnum("protocol", ["hls", "webrtc", "direct"]).default("hls").notNull(),
  coverArtUrl: text("coverArtUrl"),
  isLive: boolean("isLive").default(true).notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
