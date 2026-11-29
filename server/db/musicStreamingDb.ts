/*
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
 * Last Updated: May 9, 2026
 */

import { eq, desc, and, like } from 'drizzle-orm';
import { getDb } from '../db';
import { playlists, likedSongs, listeningHistory, videos } from '../../drizzle/schema';

/**
 * Get user's playlists with pagination
 */
export async function getUserPlaylistsDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(playlists)
    .where(eq(playlists.userId, userId))
    .orderBy(desc(playlists.updatedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Create or update playlist
 */
export async function savePlaylistDb(
  userId: number,
  playlistId: number | null,
  name: string,
  description: string | undefined,
  isPublic: boolean,
  trackIds: string[]
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  if (playlistId) {
    // Update existing playlist
    await db
      .update(playlists)
      .set({
        name,
        description,
        isPublic,
        songs: JSON.stringify(trackIds),
        updatedAt: new Date(),
      })
      .where(eq(playlists.id, playlistId));

    return await db.select().from(playlists).where(eq(playlists.id, playlistId)).limit(1);
  } else {
    // Create new playlist
    await db.insert(playlists).values({
      userId,
      name,
      description,
      isPublic,
      songs: JSON.stringify(trackIds),
    });

    // Get the newly created playlist
    const created = await db
      .select()
      .from(playlists)
      .where(and(eq(playlists.userId, userId), eq(playlists.name, name)))
      .orderBy(desc(playlists.createdAt))
      .limit(1);

    return created;
  }
}

/**
 * Get liked songs for user
 */
export async function getUserLikedSongsDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(likedSongs)
    .where(eq(likedSongs.userId, userId))
    .orderBy(desc(likedSongs.likedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Add song to liked songs
 */
export async function addLikedSongDb(
  userId: number,
  songId: string,
  songTitle: string,
  artist: string,
  album?: string
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db.insert(likedSongs).values({
    userId,
    songId,
    songTitle,
    artist,
    album,
  });
}

/**
 * Remove liked song
 */
export async function removeLikedSongDb(userId: number, songId: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .delete(likedSongs)
    .where(and(eq(likedSongs.userId, userId), eq(likedSongs.songId, songId)));
}

/**
 * Get listening history for user
 */
export async function getUserListeningHistoryDb(userId: number, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(listeningHistory)
    .where(eq(listeningHistory.userId, userId))
    .orderBy(desc(listeningHistory.playedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Add to listening history
 */
export async function addToListeningHistoryDb(
  userId: number,
  songId: string,
  songTitle: string,
  artist: string,
  album?: string,
  duration?: number
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db.insert(listeningHistory).values({
    userId,
    songId,
    songTitle,
    artist,
    album,
    duration,
  });
}

/**
 * Get videos with pagination
 */
export async function getVideosDb(limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(videos)
    .where(eq(videos.isPublic, true))
    .orderBy(desc(videos.views))
    .limit(limit)
    .offset(offset);
}

/**
 * Increment video views
 */
export async function incrementVideoViewsDb(videoId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const video = await db.select().from(videos).where(eq(videos.id, videoId)).limit(1);
  if (!video.length) throw new Error('Video not found');

  return await db
    .update(videos)
    .set({
      views: (video[0].views || 0) + 1,
    })
    .where(eq(videos.id, videoId));
}

/**
 * Search videos by title or artist
 */
export async function searchVideosDb(query: string, limit: number, offset: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(videos)
    .where(
      and(
        eq(videos.isPublic, true),
        like(videos.title, `%${query}%`)
      )
    )
    .orderBy(desc(videos.views))
    .limit(limit)
    .offset(offset);
}
