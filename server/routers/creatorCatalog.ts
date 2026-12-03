import { and, desc, eq, isNotNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { creatorCatalogItems, notifications } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { notifyOwner } from "../_core/notification";
import { storageGet, storagePut } from "../storage";

const creatorInput = z.object({
  mediaType: z.enum(["track", "video", "podcast"]),
  title: z.string().trim().min(1).max(255),
  creatorName: z.string().trim().min(1).max(255),
  storageKey: z.string().trim().min(1).max(512)
    .refine(value => !/^https?:\/\//i.test(value) && !/^ipfs:\/\//i.test(value), {
      message: "Creator media must reference a private managed-storage key, not a public URL or IPFS identifier.",
    }),
  artworkUrl: z.string().url().max(500).optional(),
  rightsStatement: z.string().trim().min(20).max(5000),
});

const creatorUploadInput = creatorInput.omit({ storageKey: true }).extend({
  fileData: z.string().min(1),
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.enum(["audio/mpeg", "audio/wav", "audio/mp4", "video/mp4", "video/webm", "audio/ogg"]),
});

const MAX_CREATOR_MEDIA_BYTES = 25 * 1024 * 1024;

function requireAdmin(user: { role?: string }) {
  if (user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Administrator access is required." });
}

function validateMediaMimeType(mediaType: "track" | "video" | "podcast", mimeType: string) {
  const isVideo = mimeType.startsWith("video/");
  if ((mediaType === "video" && !isVideo) || (mediaType !== "video" && isVideo)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "The uploaded media type does not match the selected creator catalog type." });
  }
}

export const creatorCatalogRouter = router({
  mine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    return db.select().from(creatorCatalogItems)
      .where(eq(creatorCatalogItems.ownerId, ctx.user.id))
      .orderBy(desc(creatorCatalogItems.createdAt));
  }),

  submit: protectedProcedure.input(creatorInput).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    const result = await db.insert(creatorCatalogItems).values({
      ownerId: ctx.user.id,
      ...input,
      rightsAttested: true,
      moderationStatus: "submitted",
    });
    await notifyOwner({ title: "Creator catalog submission", content: `A ${input.mediaType} submission from ${input.creatorName} is awaiting rights review.` });
    return { id: Number(result[0].insertId), status: "submitted" as const };
  }),

  uploadAndSubmit: protectedProcedure.input(creatorUploadInput).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    validateMediaMimeType(input.mediaType, input.mimeType);
    const fileBuffer = Buffer.from(input.fileData, "base64");
    if (!fileBuffer.length || fileBuffer.length > MAX_CREATOR_MEDIA_BYTES) {
      throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Creator media must be between 1 byte and 25 MB." });
    }
    const extension = input.fileName.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "media";
    const storageKey = `creator-submissions/${ctx.user.id}/${randomUUID()}.${extension}`;
    await storagePut(storageKey, fileBuffer, input.mimeType);
    const result = await db.insert(creatorCatalogItems).values({
      ownerId: ctx.user.id,
      mediaType: input.mediaType,
      title: input.title,
      creatorName: input.creatorName,
      storageKey,
      artworkUrl: input.artworkUrl,
      rightsStatement: input.rightsStatement,
      rightsAttested: true,
      moderationStatus: "submitted",
    });
    await notifyOwner({ title: "Creator catalog submission", content: `A ${input.mediaType} submission from ${input.creatorName} is awaiting rights review.` });
    return { id: Number(result[0].insertId), status: "submitted" as const };
  }),

  getPlaybackUrl: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    const [item] = await db.select({
      id: creatorCatalogItems.id,
      mediaType: creatorCatalogItems.mediaType,
      storageKey: creatorCatalogItems.storageKey,
    }).from(creatorCatalogItems).where(and(
      eq(creatorCatalogItems.id, input.id),
      eq(creatorCatalogItems.moderationStatus, "approved"),
      isNotNull(creatorCatalogItems.publishedAt),
    )).limit(1);
    if (!item) throw new TRPCError({ code: "NOT_FOUND", message: "This media is unavailable for playback." });
    const url = /^https?:\/\//i.test(item.storageKey) ? item.storageKey : (await storageGet(item.storageKey)).url;
    return { mediaType: item.mediaType, url };
  }),

  pending: protectedProcedure.query(async ({ ctx }) => {
    requireAdmin(ctx.user);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    return db.select().from(creatorCatalogItems)
      .where(eq(creatorCatalogItems.moderationStatus, "submitted"))
      .orderBy(desc(creatorCatalogItems.createdAt));
  }),

  decide: protectedProcedure.input(z.object({
    id: z.number().int().positive(),
    decision: z.enum(["approved", "rejected", "revoked"]),
    note: z.string().trim().max(5000).optional(),
  })).mutation(async ({ ctx, input }) => {
    requireAdmin(ctx.user);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Catalog storage is unavailable." });
    const existing = await db.select({ id: creatorCatalogItems.id, ownerId: creatorCatalogItems.ownerId, title: creatorCatalogItems.title }).from(creatorCatalogItems)
      .where(eq(creatorCatalogItems.id, input.id)).limit(1);
    if (!existing.length) throw new TRPCError({ code: "NOT_FOUND", message: "Creator catalog item not found." });
    const now = new Date();
    await db.update(creatorCatalogItems).set({
      moderationStatus: input.decision,
      moderationNote: input.note ?? null,
      reviewedBy: ctx.user.id,
      reviewedAt: now,
      publishedAt: input.decision === "approved" ? now : null,
    }).where(eq(creatorCatalogItems.id, input.id));
    const decisionLabel = input.decision === "approved" ? "approved" : input.decision === "rejected" ? "rejected" : "revoked";
    await db.insert(notifications).values({
      userId: existing[0].ownerId,
      type: "system_alert",
      title: "Creator catalog review",
      message: `Your submission “${existing[0].title}” was ${decisionLabel}${input.note ? `: ${input.note}` : "."}`,
      actionUrl: "/creator-catalog",
      metadata: JSON.stringify({ creatorCatalogItemId: input.id, decision: input.decision }),
      isRead: false,
    });
    return { success: true };
  }),
});
