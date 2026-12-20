/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * User reports are persisted for the reporting account. No moderation decision,
 * enforcement result, or review timeline is fabricated before an accountable
 * moderation workflow is configured.
 */
import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { userReports, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { adminProcedure, protectedProcedure, router } from "../_core/trpc";

const reportInput = z.object({
  reportedUserId: z.number().int().positive(),
  reason: z.enum(["harassment", "spam", "impersonation", "safety", "other"]),
  details: z.string().trim().min(1).max(1000).optional(),
});

export const safetyRouter = router({
  reportUser: protectedProcedure.input(reportInput).mutation(async ({ ctx, input }) => {
    if (input.reportedUserId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot report yourself." });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Report storage is unavailable." });

    const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, input.reportedUserId)).limit(1);
    if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "Account not found." });

    const [existing] = await db.select({ id: userReports.id, status: userReports.status, createdAt: userReports.createdAt })
      .from(userReports)
      .where(and(eq(userReports.reporterId, ctx.user.id), eq(userReports.reportedUserId, input.reportedUserId), eq(userReports.reason, input.reason)))
      .limit(1);
    if (existing) return { id: existing.id, status: existing.status, createdAt: existing.createdAt, created: false };

    const [result] = await db.insert(userReports).values({
      reporterId: ctx.user.id,
      reportedUserId: input.reportedUserId,
      reason: input.reason,
      details: input.details ?? null,
      status: "pending",
    });
    return { id: Number((result as any).insertId), status: "pending" as const, created: true };
  }),

  listMyReports: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Report storage is unavailable." });
    return db.select({ id: userReports.id, reportedUserId: userReports.reportedUserId, reportedName: users.name, reason: userReports.reason, status: userReports.status, createdAt: userReports.createdAt })
      .from(userReports)
      .leftJoin(users, eq(users.id, userReports.reportedUserId))
      .where(eq(userReports.reporterId, ctx.user.id));
  }),

  /** Administrative review queue; report status remains pending until an accountable workflow exists. */
  listPendingReports: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Report storage is unavailable." });
    return db.select({
      id: userReports.id,
      reportedUserId: userReports.reportedUserId,
      reportedName: users.name,
      reason: userReports.reason,
      details: userReports.details,
      status: userReports.status,
      createdAt: userReports.createdAt,
    })
      .from(userReports)
      .leftJoin(users, eq(users.id, userReports.reportedUserId))
      .where(eq(userReports.status, "pending"))
      .orderBy(desc(userReports.createdAt));
  }),
});
