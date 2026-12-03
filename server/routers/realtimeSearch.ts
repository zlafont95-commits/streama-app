import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { fetchPublicJamendoTracks, fetchPublicArchiveVideos } from "../services/publicCatalogService";

const searchQuerySchema = z.object({
  query: z.string().min(1).max(100),
  type: z.enum(["track", "artist", "album", "playlist", "podcast", "video", "user"]).optional(),
  limit: z.number().min(1).max(50).default(20),
  offset: z.number().min(0).default(0),
  filters: z.record(z.string(), z.unknown()).optional(),
});

export const realtimeSearchRouter = router({
  search: publicProcedure.input(searchQuerySchema).query(async ({ input }) => {
    const [tracks, videos] = await Promise.all([
      input.type && input.type !== "track" ? Promise.resolve([]) : fetchPublicJamendoTracks(input.query, input.limit),
      input.type && input.type !== "video" ? Promise.resolve([]) : fetchPublicArchiveVideos(input.query, Math.min(input.limit, 10)),
    ]);
    const results = [...tracks, ...videos].slice(input.offset, input.offset + input.limit);
    return {
      available: true,
      message: "Live public catalog results",
      query: input.query,
      results,
      total: results.length,
    };
  }),

  suggestions: publicProcedure
    .input(z.object({ query: z.string().min(1).max(100), limit: z.number().min(1).max(20).default(10) }).optional())
    .query(async ({ input }) => {
      if (!input?.query) return { available: true, message: "", suggestions: [] };
      const tracks = await fetchPublicJamendoTracks(input.query, input.limit);
      return {
        available: true,
        message: "",
        suggestions: tracks.map((t) => `${t.title} - ${t.artist}`),
      };
    }),

  trending: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
    .query(async ({ input }) => {
      const tracks = await fetchPublicJamendoTracks("electronic", input?.limit ?? 10);
      return {
        available: true,
        message: "",
        trending: tracks,
      };
    }),

  history: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
    .query(() => ({
      available: false,
      message: "Search history is unavailable until it is persisted under a privacy-reviewed retention policy.",
      history: [],
    })),

  clearHistory: protectedProcedure.input(z.void().optional()).mutation(() => ({
    available: false,
    success: false,
    message: "Search history is unavailable because no persisted history is retained.",
  })),

  stats: publicProcedure.input(z.void().optional()).query(() => ({
    available: true,
    message: "Public catalog active",
    cacheSize: 0,
    cachedSearches: 0,
  })),
});
