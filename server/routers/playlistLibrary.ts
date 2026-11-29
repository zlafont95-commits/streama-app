import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { router, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { likedSongs, listeningHistory, playlists } from "../../drizzle/schema";

const libraryInput = z.object({
  type: z.enum(["all", "track", "playlist"]).default("all"),
  limit: z.number().int().min(1).max(50).default(20),
  offset: z.number().int().min(0).default(0),
  sortBy: z.enum(["added", "name", "recent", "plays"]).default("added"),
});

function parseSongs(value: string | null) {
  try {
    const parsed = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const playlistLibraryRouter = router({
  getPlaylists: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).default(20), offset: z.number().int().min(0).default(0) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const rows = await db.select().from(playlists).where(eq(playlists.userId, ctx.user.id)).orderBy(desc(playlists.updatedAt));
      const mapped = rows.map(playlist => ({
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        isPublic: playlist.isPublic,
        createdAt: playlist.createdAt,
        updatedAt: playlist.updatedAt,
        trackCount: parseSongs(playlist.songs).length,
      }));
      return { playlists: mapped.slice(input.offset, input.offset + input.limit), total: mapped.length };
    }),

  getLibrary: protectedProcedure.input(libraryInput).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const [likes, ownPlaylists, history] = await Promise.all([
      db.select().from(likedSongs).where(eq(likedSongs.userId, ctx.user.id)).orderBy(desc(likedSongs.likedAt)),
      db.select().from(playlists).where(eq(playlists.userId, ctx.user.id)).orderBy(desc(playlists.updatedAt)),
      db.select().from(listeningHistory).where(eq(listeningHistory.userId, ctx.user.id)).orderBy(desc(listeningHistory.playedAt)),
    ]);
    const playback = new Map<string, { count: number; lastPlayedAt: Date }>();
    for (const item of history) {
      const previous = playback.get(item.songId);
      playback.set(item.songId, { count: (previous?.count ?? 0) + 1, lastPlayedAt: previous?.lastPlayedAt ?? item.playedAt });
    }
    const items = [
      ...likes.map(item => ({ id: `liked-${item.id}`, type: "track" as const, itemId: item.songId, title: item.songTitle, subtitle: item.artist, addedAt: item.likedAt, lastPlayedAt: playback.get(item.songId)?.lastPlayedAt ?? null, playCount: playback.get(item.songId)?.count ?? 0 })),
      ...ownPlaylists.map(item => ({ id: `playlist-${item.id}`, type: "playlist" as const, itemId: String(item.id), title: item.name, subtitle: item.description, addedAt: item.updatedAt, lastPlayedAt: null, playCount: 0 })),
    ].filter(item => input.type === "all" || item.type === input.type);
    items.sort((left, right) => {
      if (input.sortBy === "name") return left.title.localeCompare(right.title);
      if (input.sortBy === "plays") return right.playCount - left.playCount;
      if (input.sortBy === "recent") return (right.lastPlayedAt?.getTime() ?? 0) - (left.lastPlayedAt?.getTime() ?? 0);
      return right.addedAt.getTime() - left.addedAt.getTime();
    });
    return { items: items.slice(input.offset, input.offset + input.limit), total: items.length };
  }),

  getLibraryStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const [likes, ownPlaylists, history] = await Promise.all([
      db.select({ id: likedSongs.id }).from(likedSongs).where(eq(likedSongs.userId, ctx.user.id)),
      db.select({ id: playlists.id }).from(playlists).where(eq(playlists.userId, ctx.user.id)),
      db.select({ id: listeningHistory.id }).from(listeningHistory).where(eq(listeningHistory.userId, ctx.user.id)),
    ]);
    return { totalItems: likes.length + ownPlaylists.length, likedTracks: likes.length, playlists: ownPlaylists.length, listeningEvents: history.length };
  }),
});

export type PlaylistLibraryRouter = typeof playlistLibraryRouter;
