import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  serial
} from "drizzle-orm/pg-core";

export const statusEnum_1 = pgEnum("status_enum_1", ["reading", "completed", "archived"]);
export const isCompletedEnum_2 = pgEnum("isCompleted_enum_2", ["true", "false"]);
export const isPublicEnum_3 = pgEnum("isPublic_enum_3", ["true", "false"]);
export const contentTypeEnum_4 = pgEnum("contentType_enum_4", [
    "article",
    "biography",
    "timeline",
    "document",
    "speech",
    "historical_fiction",
  ]);
export const visualTypeEnum_5 = pgEnum("visualType_enum_5", [
    "period_artwork",
    "historical_photo",
    "map",
    "portrait",
    "document",
    "reconstruction",
  ]);
export const planEnum_6 = pgEnum("plan_enum_6", ["free", "premium"]);
export const eventTypeEnum_7 = pgEnum("eventType_enum_7", ["cache_hit", "cache_miss", "generation_error"]);
export const sourceEnum_8 = pgEnum("source_enum_8", ["foreground", "prefetch"]);
export const streamTypeEnum_9 = pgEnum("streamType_enum_9", ["video", "audio_dj", "ai_drop"]);
export const protocolEnum_10 = pgEnum("protocol_enum_10", ["hls", "webrtc", "direct"]);
import { users } from "./schema";

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  author: varchar("author", { length: 255 }),
  description: text("description"),
  content: text("content"), // Full text content of the book
  source: varchar("source", { length: 100 }).notNull(), // e.g., 'gutenberg', 'openlibrary'
  sourceId: varchar("sourceId", { length: 255 }), // External ID from source
  sourceUrl: varchar("sourceUrl", { length: 500 }), // URL to original source
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  language: varchar("language", { length: 10 }).default("en"),
  publicationYear: integer("publicationYear"),
  wordCount: integer("wordCount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

export const audioFiles = pgTable("audioFiles", {
  id: serial("id").primaryKey(),
  bookId: integer("bookId").notNull().references(() => books.id),
  chapterNumber: integer("chapterNumber").default(0), // 0 for full book, >0 for chapters
  chapterTitle: varchar("chapterTitle", { length: 500 }),
  audioUrl: varchar("audioUrl", { length: 500 }).notNull(), // S3 URL to audio file
  audioKey: varchar("audioKey", { length: 255 }).notNull(), // S3 key for reference
  durationSeconds: integer("durationSeconds"),
  narratorVoice: varchar("narratorVoice", { length: 100 }).default("default"), // Voice ID/name
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AudioFile = typeof audioFiles.$inferSelect;
export type InsertAudioFile = typeof audioFiles.$inferInsert;

export const userLibrary = pgTable("userLibrary", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  bookId: integer("bookId").notNull().references(() => books.id),
  status: statusEnum_1("status").default("reading"),
  currentChapter: integer("currentChapter").default(0),
  currentPosition: integer("currentPosition").default(0), // Seconds into audio
  readingProgress: integer("readingProgress").default(0), // Percentage 0-100
  notes: text("notes"),
  addedAt: timestamp("addedAt").defaultNow().notNull(),
  lastReadAt: timestamp("lastReadAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserLibraryEntry = typeof userLibrary.$inferSelect;
export type InsertUserLibraryEntry = typeof userLibrary.$inferInsert;

export const audioSessions = pgTable("audioSessions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  audioFileId: integer("audioFileId").notNull().references(() => audioFiles.id),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endedAt: timestamp("endedAt"),
  positionSeconds: integer("positionSeconds").default(0),
  isCompleted: isCompletedEnum_2("isCompleted").default("false"),
  narratorFeedback: varchar("narratorFeedback", { length: 500 }), // User feedback on narration
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AudioSession = typeof audioSessions.$inferSelect;
export type InsertAudioSession = typeof audioSessions.$inferInsert;

export const userCreations = pgTable("userCreations", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  voiceTranscription: text("voiceTranscription"), // Transcribed text from voice input
  visualPrompt: text("visualPrompt"), // Generated prompt for image generation
  imageUrl: varchar("imageUrl", { length: 500 }), // S3 URL to generated image
  imageKey: varchar("imageKey", { length: 255 }), // S3 key for reference
  visualStyle: varchar("visualStyle", { length: 100 }).default("cinematic"), // User's chosen style
  emotionalTone: varchar("emotionalTone", { length: 255 }), // Detected emotion from voice
  confidenceScore: integer("confidenceScore"), // 0-100 confidence in emotion detection
  title: varchar("title", { length: 500 }), // User-given title
  description: text("description"), // User-given description
  isPublic: isPublicEnum_3("isPublic").default("false"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserCreation = typeof userCreations.$inferSelect;
export type InsertUserCreation = typeof userCreations.$inferInsert;

export const voiceAnalysis = pgTable("voiceAnalysis", {
  id: serial("id").primaryKey(),
  creationId: integer("creationId").notNull().references(() => userCreations.id),
  audioUrl: varchar("audioUrl", { length: 500 }), // S3 URL to original voice recording
  audioKey: varchar("audioKey", { length: 255 }), // S3 key for reference
  durationSeconds: integer("durationSeconds"),
  primaryEmotion: varchar("primaryEmotion", { length: 100 }), // e.g., 'joy', 'sadness', 'anger'
  emotionScores: text("emotionScores"), // JSON with emotion probabilities
  tone: varchar("tone", { length: 100 }), // e.g., 'energetic', 'calm', 'dramatic'
  pace: varchar("pace", { length: 100 }), // e.g., 'fast', 'moderate', 'slow'
  intensity: integer("intensity"), // 0-100 intensity level
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VoiceAnalysis = typeof voiceAnalysis.$inferSelect;
export type InsertVoiceAnalysis = typeof voiceAnalysis.$inferInsert;
export const historicalContent = pgTable("historicalContent", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  author: varchar("author", { length: 255 }),
  description: text("description"),
  content: text("content"),
  contentType: contentTypeEnum_4("contentType").notNull(),
  period: varchar("period", { length: 255 }),
  startYear: integer("startYear"),
  endYear: integer("endYear"),
  location: varchar("location", { length: 255 }),
  historicalFigures: text("historicalFigures"),
  tags: text("tags"),
  source: varchar("source", { length: 100 }).notNull(),
  sourceId: varchar("sourceId", { length: 255 }),
  sourceUrl: varchar("sourceUrl", { length: 500 }),
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  language: varchar("language", { length: 10 }).default("en"),
  wordCount: integer("wordCount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type HistoricalContent = typeof historicalContent.$inferSelect;
export type InsertHistoricalContent = typeof historicalContent.$inferInsert;

export const historicalVisuals = pgTable("historicalVisuals", {
  id: serial("id").primaryKey(),
  historicalContentId: integer("historicalContentId")
    .notNull()
    .references(() => historicalContent.id),
  timestamp: integer("timestamp"),
  imageUrl: varchar("imageUrl", { length: 500 }).notNull(),
  imageKey: varchar("imageKey", { length: 255 }).notNull(),
  visualType: visualTypeEnum_5("visualType").notNull(),
  caption: text("caption"),
  historicalContext: text("historicalContext"),
  period: varchar("period", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricalVisual = typeof historicalVisuals.$inferSelect;
export type InsertHistoricalVisual = typeof historicalVisuals.$inferInsert;

export const historicalTimelines = pgTable("historicalTimelines", {
  id: serial("id").primaryKey(),
  historicalContentId: integer("historicalContentId")
    .notNull()
    .references(() => historicalContent.id),
  eventTitle: varchar("eventTitle", { length: 500 }).notNull(),
  eventDate: varchar("eventDate", { length: 100 }),
  year: integer("year"),
  month: integer("month"),
  day: integer("day"),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  location: varchar("location", { length: 255 }),
  significance: varchar("significance", { length: 100 }),
  sequenceOrder: integer("sequenceOrder"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricalTimeline = typeof historicalTimelines.$inferSelect;
export type InsertHistoricalTimeline = typeof historicalTimelines.$inferInsert;

/** User-level playback and language preferences. */
export const userPreferences = pgTable("userPreferences", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id).unique(),
  narratorVoiceId: varchar("narratorVoiceId", { length: 120 }),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  playbackSpeed: varchar("playbackSpeed", { length: 10 }).default("1").notNull(),
  visualStyle: varchar("visualStyle", { length: 100 }).default("cinematic").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;

/** Saved passages, positions, and notes for a user's reading journey. */
export const userBookmarks = pgTable("userBookmarks", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  bookId: integer("bookId").notNull().references(() => books.id),
  positionSeconds: integer("positionSeconds").default(0).notNull(),
  label: varchar("label", { length: 255 }),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserBookmark = typeof userBookmarks.$inferSelect;
export type InsertUserBookmark = typeof userBookmarks.$inferInsert;

/** Essential Stripe references plus the product-level plan decision. */
export const userPlans = pgTable("userPlans", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id).unique(),
  plan: planEnum_6("plan").default("free").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserPlan = typeof userPlans.$inferSelect;
export type InsertUserPlan = typeof userPlans.$inferInsert;

/** Lightweight operational metrics for cache performance and scene generation latency. */
export const visualPrefetchMetrics = pgTable("visualPrefetchMetrics", {
  id: serial("id").primaryKey(),
  userId: integer("userId").references(() => users.id),
  bookId: integer("bookId"),
  eventType: eventTypeEnum_7("eventType").notNull(),
  source: sourceEnum_8("source").notNull(),
  cacheKey: varchar("cacheKey", { length: 64 }).notNull(),
  durationMs: integer("durationMs").default(0).notNull(),
  queueWaitMs: integer("queueWaitMs").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userCreatedAtIdx: index("visual_prefetch_user_created_at_idx").on(table.userId, table.createdAt),
  createdAtIdx: index("visual_prefetch_created_at_idx").on(table.createdAt),
}));

export type VisualPrefetchMetric = typeof visualPrefetchMetrics.$inferSelect;
export type InsertVisualPrefetchMetric = typeof visualPrefetchMetrics.$inferInsert;

export const streams = pgTable("streams", {
  id: varchar("id", { length: 36 }).primaryKey(),
  creatorId: integer("creatorId").notNull().references(() => users.id),
  title: varchar("title", { length: 200 }).notNull(),
  streamType: streamTypeEnum_9("streamType").notNull(),
  playbackUrl: text("playbackUrl").notNull(),
  protocol: protocolEnum_10("protocol").default("hls").notNull(),
  coverArtUrl: text("coverArtUrl"),
  isLive: boolean("isLive").default(true).notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
