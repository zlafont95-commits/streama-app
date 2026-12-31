import { and, desc, eq, sql } from "drizzle-orm";
import { getDb as getDatabase } from "./db";
import {
  users,
  books,
  audioFiles,
  userLibrary,
  audioSessions,
  userCreations,
  voiceAnalysis,
  historicalContent,
  historicalVisuals,
  historicalTimelines,
  userPreferences,
  userBookmarks,
  userPlans,
  visualPrefetchMetrics,
  InsertBook,
  InsertAudioFile,
  InsertUserLibraryEntry,
  InsertAudioSession,
  InsertUserCreation,
  InsertVoiceAnalysis,
  InsertHistoricalContent,
  InsertHistoricalVisual,
  InsertHistoricalTimeline,
  HistoricalContent,
  HistoricalVisual,
  HistoricalTimeline,
  InsertUserPreferences,
  InsertUserBookmark,
  InsertUserPlan,
  InsertVisualPrefetchMetric,
} from "../drizzle/schema";

export async function searchBooks(query: string, limit: number = 20) {
  const db = await getDatabase();
  if (!db) return [];

  const results = await db
    .select()
    .from(users)
    .where(
      sql`MATCH(${books.title}, ${books.author}, ${books.description}) AGAINST(${query} IN BOOLEAN MODE)`
    )
    .limit(limit);

  return results;
}

export async function getBookById(bookId: number) {
  const db = await getDatabase();
  if (!db) return undefined;

  const result = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBookBySource(source: string, sourceId: string) {
  const db = await getDatabase();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(books)
    .where(and(eq(books.source, source), eq(books.sourceId, sourceId)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBook(book: InsertBook) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(books).values(book);
  return result;
}

// Audio files queries
export async function getAudioFilesByBookId(bookId: number) {
  const db = await getDatabase();
  if (!db) return [];

  const results = await db
    .select()
    .from(audioFiles)
    .where(eq(audioFiles.bookId, bookId));

  return results;
}

export async function createAudioFile(audio: InsertAudioFile) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(audioFiles).values(audio);
  return result;
}

// User library queries
export async function getUserLibrary(userId: number) {
  const db = await getDatabase();
  if (!db) return [];

  const results = await db
    .select()
    .from(userLibrary)
    .where(eq(userLibrary.userId, userId));

  return results;
}

export async function addToUserLibrary(entry: InsertUserLibraryEntry) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(userLibrary).values(entry);
  return result;
}

export async function updateUserLibraryProgress(
  userId: number,
  bookId: number,
  progress: { currentPosition?: number; readingProgress?: number; currentChapter?: number }
) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db
    .update(userLibrary)
    .set({
      currentPosition: progress.currentPosition,
      readingProgress: progress.readingProgress,
      currentChapter: progress.currentChapter,
      lastReadAt: new Date(),
    })
    .where(and(eq(userLibrary.userId, userId), eq(userLibrary.bookId, bookId)));

  return result;
}

// Audio sessions queries
export async function createAudioSession(session: InsertAudioSession) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(audioSessions).values(session);
  return result;
}

export async function updateAudioSession(
  sessionId: number,
  updates: { positionSeconds?: number; endedAt?: Date; isCompleted?: "true" | "false" }
) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.update(audioSessions).set(updates).where(eq(audioSessions.id, sessionId));

  return result;
}

// User creations queries
export async function createUserCreation(creation: InsertUserCreation) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(userCreations).values(creation);
  const insertedId = (result as any).insertId;
  
  if (insertedId) {
    return await getUserCreationById(insertedId);
  }
  return null;
}

export async function getUserCreations(userId: number) {
  const db = await getDatabase();
  if (!db) return [];

  const results = await db
    .select()
    .from(userCreations)
    .where(eq(userCreations.userId, userId))
    .orderBy(sql`${userCreations.createdAt} DESC`);

  return results;
}

export async function getUserCreationById(creationId: number) {
  const db = await getDatabase();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userCreations)
    .where(eq(userCreations.id, creationId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function deleteUserCreation(creationId: number) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.delete(userCreations).where(eq(userCreations.id, creationId));
  return result;
}

// Voice analysis queries
export async function createVoiceAnalysis(analysis: InsertVoiceAnalysis) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(voiceAnalysis).values(analysis);
  return result;
}

export async function getVoiceAnalysisByCreationId(creationId: number) {
  const db = await getDatabase();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(voiceAnalysis)
    .where(eq(voiceAnalysis.creationId, creationId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Historical Content Helpers
export async function createHistoricalContent(
  content: InsertHistoricalContent
): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot create historical content: database not available");
    return;
  }

  try {
    await db.insert(historicalContent).values(content);
  } catch (error) {
    console.error("[Database] Failed to create historical content:", error);
    throw error;
  }
}

export async function getHistoricalContentById(
  id: number
): Promise<HistoricalContent | undefined> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot get historical content: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(historicalContent)
      .where(eq(historicalContent.id, id))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get historical content:", error);
    return undefined;
  }
}

export async function getHistoricalContentByPeriod(
  period: string,
  limit: number = 20
): Promise<HistoricalContent[]> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot get historical content: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(historicalContent)
      .where(eq(historicalContent.period, period))
      .limit(limit);
  } catch (error) {
    console.error("[Database] Failed to get historical content by period:", error);
    return [];
  }
}

export async function createHistoricalVisuals(
  visuals: InsertHistoricalVisual[]
): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot create historical visuals: database not available");
    return;
  }

  try {
    await db.insert(historicalVisuals).values(visuals);
  } catch (error) {
    console.error("[Database] Failed to create historical visuals:", error);
    throw error;
  }
}

export async function getHistoricalVisuals(
  historicalContentId: number
): Promise<HistoricalVisual[]> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot get historical visuals: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(historicalVisuals)
      .where(eq(historicalVisuals.historicalContentId, historicalContentId));
  } catch (error) {
    console.error("[Database] Failed to get historical visuals:", error);
    return [];
  }
}

export async function createHistoricalTimelines(
  timelines: InsertHistoricalTimeline[]
): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot create historical timelines: database not available");
    return;
  }

  try {
    await db.insert(historicalTimelines).values(timelines);
  } catch (error) {
    console.error("[Database] Failed to create historical timelines:", error);
    throw error;
  }
}

export async function getHistoricalTimelines(
  historicalContentId: number
): Promise<HistoricalTimeline[]> {
  const db = await getDatabase();
  if (!db) {
    console.warn("[Database] Cannot get historical timelines: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(historicalTimelines)
      .where(eq(historicalTimelines.historicalContentId, historicalContentId))
      .orderBy(historicalTimelines.sequenceOrder);
  } catch (error) {
    console.error("[Database] Failed to get historical timelines:", error);
    return [];
  }
}


// Playback preferences
export async function getUserPreferences(userId: number) {
  const db = await getDatabase();
  if (!db) return undefined;
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result[0];
}

export async function upsertUserPreferences(userId: number, preferences: Omit<InsertUserPreferences, "userId">) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");
  await (db.insert(userPreferences).values({ userId, ...preferences }) as any).onDuplicateKeyUpdate({ set: preferences });
  return getUserPreferences(userId);
}

// Bookmarks and notes
export async function getUserBookmarks(userId: number, bookId?: number) {
  const db = await getDatabase();
  if (!db) return [];
  const filters = bookId === undefined
    ? eq(userBookmarks.userId, userId)
    : and(eq(userBookmarks.userId, userId), eq(userBookmarks.bookId, bookId));
  return db.select().from(userBookmarks).where(filters).orderBy(sql`${userBookmarks.createdAt} DESC`);
}

export async function createUserBookmark(bookmark: InsertUserBookmark) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(userBookmarks).values(bookmark);
  const insertedId = (result as any).insertId;
  return insertedId ? (await db.select().from(userBookmarks).where(eq(userBookmarks.id, insertedId)).limit(1))[0] : null;
}

export async function updateUserBookmark(userId: number, bookmarkId: number, updates: Pick<InsertUserBookmark, "label" | "note" | "positionSeconds">) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");
  await db.update(userBookmarks).set(updates).where(and(eq(userBookmarks.id, bookmarkId), eq(userBookmarks.userId, userId)));
  return (await db.select().from(userBookmarks).where(and(eq(userBookmarks.id, bookmarkId), eq(userBookmarks.userId, userId))).limit(1))[0];
}

export async function deleteUserBookmark(userId: number, bookmarkId: number) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");
  return db.delete(userBookmarks).where(and(eq(userBookmarks.id, bookmarkId), eq(userBookmarks.userId, userId)));
}

// Freemium plan access. Stripe IDs are persisted; plan status remains the only local business decision.
export async function getUserPlan(userId: number) {
  const db = await getDatabase();
  if (!db) return { plan: "free" as const, stripeCustomerId: null, stripeSubscriptionId: null };
  const result = await db.select().from(userPlans).where(eq(userPlans.userId, userId)).limit(1);
  return result[0] ?? { plan: "free" as const, stripeCustomerId: null, stripeSubscriptionId: null };
}

export async function upsertUserPlan(userId: number, plan: InsertUserPlan["plan"], stripeIds?: Pick<InsertUserPlan, "stripeCustomerId" | "stripeSubscriptionId">) {
  const db = await getDatabase();
  if (!db) throw new Error("Database not available");
  const values = { userId, plan, ...stripeIds };
  await (db.insert(userPlans).values(values) as any).onDuplicateKeyUpdate({ set: { plan, ...stripeIds } });
  return getUserPlan(userId);
}

// Visual prefetch metrics
export async function recordVisualPrefetchMetric(metric: InsertVisualPrefetchMetric) {
  const db = await getDatabase();
  if (!db) return;
  try {
    await db.insert(visualPrefetchMetrics).values(metric);
  } catch (error) {
    // Metrics must never interrupt narration or visual playback.
    console.warn("[Metrics] Failed to record visual prefetch metric:", error);
  }
}

export async function getVisualPrefetchMetrics(hours = 24, userId?: number) {
  const db = await getDatabase();
  if (!db) return { summary: { total: 0, cacheHits: 0, cacheMisses: 0, errors: 0, cacheHitRate: 0, averageGenerationMs: 0, averagePrefetchMs: 0 }, timeline: [], recent: [] };
  const since = new Date(Date.now() - Math.max(1, Math.min(hours, 24 * 30)) * 60 * 60 * 1000);
  const where = userId === undefined
    ? sql`${visualPrefetchMetrics.createdAt} >= ${since}`
    : and(sql`${visualPrefetchMetrics.createdAt} >= ${since}`, eq(visualPrefetchMetrics.userId, userId));
  const [summary] = await db.select({
    total: sql<number>`COUNT(*)`,
    cacheHits: sql<number>`SUM(CASE WHEN ${visualPrefetchMetrics.eventType} = 'cache_hit' THEN 1 ELSE 0 END)`,
    cacheMisses: sql<number>`SUM(CASE WHEN ${visualPrefetchMetrics.eventType} = 'cache_miss' THEN 1 ELSE 0 END)`,
    errors: sql<number>`SUM(CASE WHEN ${visualPrefetchMetrics.eventType} = 'generation_error' THEN 1 ELSE 0 END)`,
    averageGenerationMs: sql<number>`COALESCE(AVG(CASE WHEN ${visualPrefetchMetrics.eventType} <> 'cache_hit' THEN ${visualPrefetchMetrics.durationMs} END), 0)`,
    averagePrefetchMs: sql<number>`COALESCE(AVG(CASE WHEN ${visualPrefetchMetrics.source} = 'prefetch' THEN ${visualPrefetchMetrics.durationMs} END), 0)`,
  }).from(visualPrefetchMetrics).where(where);
  const timelineRows = await db.select({
    day: sql<string>`DATE(${visualPrefetchMetrics.createdAt})`,
    total: sql<number>`COUNT(*)`,
    cacheHits: sql<number>`SUM(CASE WHEN ${visualPrefetchMetrics.eventType} = 'cache_hit' THEN 1 ELSE 0 END)`,
    averageMs: sql<number>`COALESCE(AVG(${visualPrefetchMetrics.durationMs}), 0)`,
  }).from(visualPrefetchMetrics).where(where).groupBy(sql`DATE(${visualPrefetchMetrics.createdAt})`).orderBy(sql`DATE(${visualPrefetchMetrics.createdAt})`);
  const recent = await db.select({
    eventType: visualPrefetchMetrics.eventType,
    source: visualPrefetchMetrics.source,
    durationMs: visualPrefetchMetrics.durationMs,
    queueWaitMs: visualPrefetchMetrics.queueWaitMs,
    createdAt: visualPrefetchMetrics.createdAt,
  }).from(visualPrefetchMetrics).where(where).orderBy(desc(visualPrefetchMetrics.createdAt)).limit(20);
  const total = Number(summary?.total || 0);
  const cacheHits = Number(summary?.cacheHits || 0);
  return {
    summary: {
      total,
      cacheHits,
      cacheMisses: Number(summary?.cacheMisses || 0),
      errors: Number(summary?.errors || 0),
      cacheHitRate: total ? cacheHits / total : 0,
      averageGenerationMs: Math.round(Number(summary?.averageGenerationMs || 0)),
      averagePrefetchMs: Math.round(Number(summary?.averagePrefetchMs || 0)),
    },
    timeline: timelineRows.map((row) => ({ day: row.day, total: Number(row.total || 0), cacheHits: Number(row.cacheHits || 0), averageMs: Math.round(Number(row.averageMs || 0)) })),
    recent,
  };
}

export async function listBooks() {
  const database = await getDatabase();
  if (!database) return [];
  return database.select().from(books);
}

export async function getAllBooks() {
  return listBooks();
}
