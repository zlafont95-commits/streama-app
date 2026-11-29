/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { z } from "zod";
import { and, desc, eq, like, or } from "drizzle-orm";
import { podcasts, playlists, videos } from "../../drizzle/schema";
import { getDb } from "../db";
import { publicProcedure, router } from "../_core/trpc";

const ContentTypeSchema = z.enum(["music", "video", "podcast", "artist", "playlist", "user", "group"]);
const SearchTypeSchema = z.enum(["semantic", "fulltext", "faceted", "fuzzy", "collaborative", "trending", "advanced"]);
const AdvancedSearchQuerySchema = z.object({
  query: z.string().trim().min(1).max(200),
  searchType: SearchTypeSchema,
  contentTypes: z.array(ContentTypeSchema).optional(),
  filters: z.object({
    genre: z.array(z.string()).optional(),
    artist: z.array(z.string()).optional(),
    year: z.object({ min: z.number().int(), max: z.number().int() }).optional(),
  }).optional(),
  limit: z.number().int().min(1).max(40).optional(),
  offset: z.number().int().nonnegative().max(1_000).optional(),
  sortBy: z.enum(["relevance", "popularity", "date", "rating"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

/**
 * Search returns only persisted public creator content. Commercial music, personalized
 * discovery, semantic ranking, search history, and search analytics remain unavailable
 * until licensed catalog and durable, privacy-reviewed data pipelines are implemented.
 */
export const advancedSearchRouter = router({
  advancedSearch: publicProcedure.input(AdvancedSearchQuerySchema).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const query = input.query;
    const pattern = `%${query}%`;
    const requestedTypes = new Set(input.contentTypes ?? ["playlist", "video", "podcast"]);
    const perSourceLimit = Math.max(1, Math.ceil((input.limit ?? 20) / Math.max(requestedTypes.size, 1)));
    const relevance = (values: Array<string | null | undefined>) => values.some(value => value?.toLocaleLowerCase().includes(query.toLocaleLowerCase())) ? 1 : 0.72;

    const [playlistRows, videoRows, podcastRows] = await Promise.all([
      requestedTypes.has("playlist") ? db.select().from(playlists).where(and(eq(playlists.isPublic, true), or(like(playlists.name, pattern), like(playlists.description, pattern)))).limit(perSourceLimit) : Promise.resolve([]),
      requestedTypes.has("video") ? db.select().from(videos).where(and(eq(videos.isPublic, true), or(like(videos.title, pattern), like(videos.artist, pattern)))).orderBy(desc(videos.views)).limit(perSourceLimit) : Promise.resolve([]),
      requestedTypes.has("podcast") ? db.select().from(podcasts).where(and(eq(podcasts.isPublished, true), or(like(podcasts.title, pattern), like(podcasts.description, pattern), like(podcasts.category, pattern)))).orderBy(desc(podcasts.totalListeners)).limit(perSourceLimit) : Promise.resolve([]),
    ]);

    let results = [
      ...playlistRows.map(row => ({ id: `playlist:${row.id}`, type: "playlist" as const, title: row.name, description: row.description ?? undefined, image: undefined, relevanceScore: relevance([row.name, row.description]), matchedFields: ["name", "description"], metadata: { createdAt: row.createdAt?.getTime() ?? null, popularity: null, ownerId: row.userId } })),
      ...videoRows.map(row => ({ id: `video:${row.id}`, type: "video" as const, title: row.title, description: `By ${row.artist}`, image: row.thumbnail ?? undefined, relevanceScore: relevance([row.title, row.artist]), matchedFields: ["title", "artist"], metadata: { createdAt: row.createdAt.getTime(), popularity: row.views, artist: row.artist, duration: row.duration ?? null } })),
      ...podcastRows.map(row => ({ id: `podcast:${row.id}`, type: "podcast" as const, title: row.title, description: row.description ?? undefined, image: row.coverArtUrl ?? undefined, relevanceScore: relevance([row.title, row.description, row.category]), matchedFields: ["title", "description", "category"], metadata: { createdAt: row.createdAt?.getTime() ?? null, popularity: row.totalListeners ?? null, genre: row.category ?? null, episodes: row.totalEpisodes ?? null } })),
    ];

    if (input.filters?.genre?.length) results = results.filter(result => {
      const genre = "genre" in result.metadata ? result.metadata.genre : null;
      return typeof genre === "string" && input.filters!.genre!.includes(genre);
    });
    if (input.filters?.artist?.length) results = results.filter(result => {
      const artist = "artist" in result.metadata ? result.metadata.artist : null;
      return typeof artist === "string" && input.filters!.artist!.includes(artist);
    });
    if (input.filters?.year) results = results.filter(result => {
      const year = new Date(Number(result.metadata.createdAt)).getFullYear();
      return year >= input.filters!.year!.min && year <= input.filters!.year!.max;
    });

    const sortBy = input.sortBy ?? "relevance";
    results.sort((left, right) => {
      if (sortBy === "popularity") return Number(right.metadata.popularity ?? 0) - Number(left.metadata.popularity ?? 0);
      if (sortBy === "date") return Number(right.metadata.createdAt ?? 0) - Number(left.metadata.createdAt ?? 0);
      return right.relevanceScore - left.relevanceScore;
    });
    const offset = input.offset ?? 0;
    return results.slice(offset, offset + (input.limit ?? 20));
  }),

  status: publicProcedure.query(() => ({
    available: true,
    searchableTypes: ["playlist", "video", "podcast"],
    unavailable: ["music", "semantic", "fuzzy", "collaborative", "trending", "history", "analytics"],
    message: "Search is limited to persisted public creator content. Licensed music discovery and personalized search are unavailable.",
  })),
});
