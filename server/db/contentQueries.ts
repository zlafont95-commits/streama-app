/**
 * PROPRIETARY AND CONFIDENTIAL
 * Content Database Queries
 * 
 * Provides database query helpers for fetching real-time content data
 */

import { getDb } from '../db';
import { and, desc, eq, isNotNull, like, or, sql } from 'drizzle-orm';
import { creatorCatalogItems, friendActivities, likedSongs, listeningHistory, playlists, podcasts, users, videos } from '../../drizzle/schema';

const normaliseLimit = (limitCount: number) => Math.min(Math.max(Math.floor(limitCount), 1), 100);

/**
 * Fetch tracks from database with real data
 */
export async function getTracksFromDb(limitCount: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable while reading published tracks");
  return await db.select({
    id: creatorCatalogItems.id,
    title: creatorCatalogItems.title,
    artist: creatorCatalogItems.creatorName,
    image: creatorCatalogItems.artworkUrl,
    createdAt: creatorCatalogItems.createdAt,
  }).from(creatorCatalogItems)
    .where(and(
      eq(creatorCatalogItems.mediaType, 'track'),
      eq(creatorCatalogItems.moderationStatus, 'approved'),
      isNotNull(creatorCatalogItems.publishedAt),
    ))
    .orderBy(desc(creatorCatalogItems.publishedAt))
    .limit(normaliseLimit(limitCount));
}

/**
 * Fetch videos from database with real data
 */
export async function getVideosFromDb(limitCount: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable while reading published videos");
  const [publishedVideos, creatorVideos] = await Promise.all([
    db.select({ id: videos.videoId, title: videos.title, artist: videos.artist, channel: videos.artist, thumbnail: videos.thumbnail, duration: videos.duration, views: videos.views, createdAt: videos.createdAt })
      .from(videos).where(eq(videos.isPublic, true)).orderBy(desc(videos.createdAt)).limit(normaliseLimit(limitCount)),
    db.select({ id: creatorCatalogItems.id, title: creatorCatalogItems.title, artist: creatorCatalogItems.creatorName, channel: creatorCatalogItems.creatorName, thumbnail: creatorCatalogItems.artworkUrl, views: sql<number>`0`, duration: sql<number | null>`NULL`, createdAt: creatorCatalogItems.createdAt })
      .from(creatorCatalogItems)
      .where(and(eq(creatorCatalogItems.mediaType, 'video'), eq(creatorCatalogItems.moderationStatus, 'approved'), isNotNull(creatorCatalogItems.publishedAt)))
      .orderBy(desc(creatorCatalogItems.publishedAt)).limit(normaliseLimit(limitCount)),
  ]);
  return [...publishedVideos, ...creatorVideos].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, normaliseLimit(limitCount));
}

/**
 * Fetch podcasts from database with real data
 */
export async function getPodcastsFromDb(limitCount: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable while reading published podcasts");
  const [publishedPodcasts, creatorPodcasts] = await Promise.all([
    db.select({ id: podcasts.id, title: podcasts.title, description: podcasts.description, image: podcasts.coverArtUrl, host: users.name, episodeCount: podcasts.totalEpisodes, subscribers: podcasts.totalListeners, createdAt: podcasts.createdAt })
      .from(podcasts).leftJoin(users, eq(podcasts.creatorId, users.id)).where(eq(podcasts.isPublished, true)).orderBy(desc(podcasts.createdAt)).limit(normaliseLimit(limitCount)),
    db.select({ id: creatorCatalogItems.id, title: creatorCatalogItems.title, description: creatorCatalogItems.rightsStatement, image: creatorCatalogItems.artworkUrl, host: creatorCatalogItems.creatorName, createdAt: creatorCatalogItems.createdAt })
      .from(creatorCatalogItems)
      .where(and(eq(creatorCatalogItems.mediaType, 'podcast'), eq(creatorCatalogItems.moderationStatus, 'approved'), isNotNull(creatorCatalogItems.publishedAt)))
      .orderBy(desc(creatorCatalogItems.publishedAt)).limit(normaliseLimit(limitCount)),
  ]);
  return [...publishedPodcasts, ...creatorPodcasts].sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)).slice(0, normaliseLimit(limitCount));
}

/**
 * Fetch playlists from database with real data
 */
export async function getPlaylistsFromDb(limitCount: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable while reading public playlists");
  return await db
    .select({
      id: playlists.id,
      name: playlists.name,
      description: playlists.description,
      songs: playlists.songs,
      owner: users.name,
      updatedAt: playlists.updatedAt,
    })
    .from(playlists)
    .leftJoin(users, eq(playlists.userId, users.id))
    .where(eq(playlists.isPublic, true))
    .orderBy(desc(playlists.updatedAt))
    .limit(normaliseLimit(limitCount));
}

/**
 * Fetch trending content from database
 */
export async function getTrendingContentFromDb(limitCount: number = 20) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot fetch trending content: database not available');
      return [];
    }

    // A reliable cross-content trend score is not yet persisted. Returning no rows is
    // more truthful than synthesizing a ranking from unrelated counters.
    void limitCount;
    return [];
  } catch (error) {
    console.error('[Database] Failed to fetch trending content:', error);
    return [];
  }
}

/**
 * Fetch user's liked songs from database
 */
export async function getUserLikedSongsFromDb(userId: number, limitCount: number = 50) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot fetch liked songs: database not available');
      return [];
    }

    return await db
      .select()
      .from(likedSongs)
      .where(eq(likedSongs.userId, userId))
      .orderBy(desc(likedSongs.likedAt))
      .limit(normaliseLimit(limitCount));
  } catch (error) {
    console.error('[Database] Failed to fetch liked songs:', error);
    return [];
  }
}

/**
 * Fetch user's playlists from database
 */
export async function getUserPlaylistsFromDb(userId: number, limitCount: number = 20) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot fetch user playlists: database not available');
      return [];
    }

    return await db
      .select()
      .from(playlists)
      .where(eq(playlists.userId, userId))
      .orderBy(desc(playlists.updatedAt))
      .limit(normaliseLimit(limitCount));
  } catch (error) {
    console.error('[Database] Failed to fetch user playlists:', error);
    return [];
  }
}

/**
 * Fetch listening history from database
 */
export async function getListeningHistoryFromDb(userId: number, limitCount: number = 50) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot fetch listening history: database not available');
      return [];
    }

    return await db
      .select()
      .from(listeningHistory)
      .where(eq(listeningHistory.userId, userId))
      .orderBy(desc(listeningHistory.playedAt))
      .limit(normaliseLimit(limitCount));
  } catch (error) {
    console.error('[Database] Failed to fetch listening history:', error);
    return [];
  }
}

/**
 * Fetch user activity from database
 */
export async function getUserActivityFromDb(userId: number, limitCount: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable while reading account activity");
  return await db
    .select()
    .from(friendActivities)
    .where(eq(friendActivities.userId, userId))
    .orderBy(desc(friendActivities.createdAt))
    .limit(normaliseLimit(limitCount));
}

/**
 * Fetch leaderboard data from database
 */
export async function getLeaderboardFromDb(limitCount: number = 100) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot fetch leaderboard: database not available');
      return [];
    }

    return await db
      .select({
        id: users.id,
        name: users.name,
        points: users.points,
      })
      .from(users)
      .orderBy(desc(users.points))
      .limit(normaliseLimit(limitCount));
  } catch (error) {
    console.error('[Database] Failed to fetch leaderboard:', error);
    return [];
  }
}

/**
 * Search content in database
 */
export async function searchContentFromDb(query: string, limitCount: number = 20) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Database] Cannot search content: database not available');
      return [];
    }

    const pattern = `%${query.trim()}%`;
    if (!query.trim()) return [];
    const limit = normaliseLimit(limitCount);
    const [videoResults, podcastResults, playlistResults] = await Promise.all([
      db.select({ id: videos.videoId, title: videos.title, subtitle: videos.artist, type: videos.videoId })
        .from(videos)
        .where(and(eq(videos.isPublic, true), or(like(videos.title, pattern), like(videos.artist, pattern))))
        .orderBy(desc(videos.createdAt))
        .limit(limit),
      db.select({ id: podcasts.id, title: podcasts.title, subtitle: podcasts.description, type: podcasts.title })
        .from(podcasts)
        .where(and(eq(podcasts.isPublished, true), like(podcasts.title, pattern)))
        .orderBy(desc(podcasts.createdAt))
        .limit(limit),
      db.select({ id: playlists.id, title: playlists.name, subtitle: playlists.description, type: playlists.name })
        .from(playlists)
        .where(and(eq(playlists.isPublic, true), like(playlists.name, pattern)))
        .orderBy(desc(playlists.updatedAt))
        .limit(limit),
    ]);

    return [
      ...videoResults.map(result => ({ ...result, type: 'video' })),
      ...podcastResults.map(result => ({ ...result, type: 'podcast' })),
      ...playlistResults.map(result => ({ ...result, type: 'playlist' })),
    ].slice(0, limit);
  } catch (error) {
    console.error('[Database] Failed to search content:', error);
    return [];
  }
}
