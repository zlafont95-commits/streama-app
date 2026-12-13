import { randomUUID } from "crypto";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { streams } from "../../drizzle/schema";
import { realtimeManager } from "../services/realtimeSubscriptions";

function emitLiveStreamUpdate(action: "created" | "updated" | "ended", stream: unknown) {
  realtimeManager.broadcast("streams:live", {
    type: "live_stream",
    action,
    stream,
    source: "live_streams",
  });
}

export const liveStreamsRouter = router({
  /**
   * Fetch all currently active live video, audio DJ, and AI drop streams
   */
  listLive: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const rows = await db
      .select()
      .from(streams)
      .where(eq(streams.isLive, true))
      .orderBy(desc(streams.createdAt));

    return rows.map((row) => ({
      ...row,
      metadata: row.metadata ? JSON.parse(row.metadata) : {},
    }));
  }),

  /**
   * Start a live video/DJ broadcast or push a real-time AI media drop
   */
  goLive: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(200),
        streamType: z.enum(["video", "audio_dj", "ai_drop"]),
        playbackUrl: z.string().url(),
        protocol: z.enum(["hls", "webrtc", "direct"]).default("hls"),
        coverArtUrl: z.string().url().optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const id = randomUUID();
      const metadataObj = input.metadata ?? {};

      await db.insert(streams).values({
        id,
        creatorId: ctx.user.id,
        title: input.title,
        streamType: input.streamType,
        playbackUrl: input.playbackUrl,
        protocol: input.protocol,
        coverArtUrl: input.coverArtUrl ?? null,
        isLive: true,
        metadata: JSON.stringify(metadataObj),
      });

      const created = {
        id,
        creatorId: ctx.user.id,
        title: input.title,
        streamType: input.streamType,
        playbackUrl: input.playbackUrl,
        protocol: input.protocol,
        coverArtUrl: input.coverArtUrl ?? null,
        isLive: true,
        metadata: metadataObj,
      };

      emitLiveStreamUpdate("created", created);
      return created;
    }),

  /**
   * Update live metadata (e.g. current DJ track / BPM) or end the stream
   */
  updateStream: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        isLive: z.boolean().optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const existing = await db
        .select()
        .from(streams)
        .where(eq(streams.id, input.id))
        .limit(1);

      if (!existing[0]) throw new Error("Stream not found");
      if (existing[0].creatorId !== ctx.user.id) {
        throw new Error("Only the stream creator can update this broadcast");
      }

      const nextMetadata = input.metadata
        ? { ...(existing[0].metadata ? JSON.parse(existing[0].metadata) : {}), ...input.metadata }
        : existing[0].metadata
        ? JSON.parse(existing[0].metadata)
        : {};

      const nextIsLive = input.isLive ?? existing[0].isLive;

      await db
        .update(streams)
        .set({
          isLive: nextIsLive,
          metadata: JSON.stringify(nextMetadata),
        })
        .where(eq(streams.id, input.id));

      const updated = {
        ...existing[0],
        isLive: nextIsLive,
        metadata: nextMetadata,
      };

      emitLiveStreamUpdate(nextIsLive ? "updated" : "ended", updated);
      return updated;
    }),
});
