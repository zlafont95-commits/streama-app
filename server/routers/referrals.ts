/**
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
 * Last Updated: April 17, 2026
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { notifications, referrals, users, pointsTransactions, InsertReferral } from "../../drizzle/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";
import { realtimeManager } from "../services/realtimeSubscriptions";

/**
 * Generate a unique referral code
 */
function generateReferralCode(): string {
  return crypto.randomBytes(6).toString("hex").toUpperCase();
}

export const referralsRouter = router({
  /**
   * Create a referral code for the current user
   */
  createCode: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const [existing] = await db
      .select({ referralCode: referrals.referralCode })
      .from(referrals)
      .where(and(eq(referrals.referrerId, ctx.user.id), eq(referrals.referredUserId, ctx.user.id)))
      .limit(1);

    if (existing) return { referralCode: existing.referralCode };

    const referralCode = generateReferralCode();

    // Create a referral record (self-referral to generate code)
    const referral: InsertReferral = {
      referrerId: ctx.user.id,
      referredUserId: ctx.user.id, // Self for code generation
      referralCode,
      status: "completed",
      referrerBonusPoints: 0, // No bonus for self
      referredUserBonusPoints: 0,
    };

    await db.insert(referrals).values(referral);

    return { referralCode };
  }),

  /**
   * Get referral code for current user
   */
  getMyCode: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const result = await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, ctx.user.id))
      .limit(1);

    if (result.length === 0) {
      return null;
    }

    return result[0];
  }),

  /**
   * Use a referral code to join
   */
  useCode: protectedProcedure
    .input(z.object({ referralCode: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Find the referral code
      const referralRecord = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referralCode, input.referralCode))
        .limit(1);

      if (!referralRecord.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invalid referral code",
        });
      }

      const referral = referralRecord[0];

      if (referral.referrerId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot use your own referral code" });
      }

      // Check if code is expired
      if (
        referral.expiresAt &&
        new Date(referral.expiresAt) < new Date()
      ) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Referral code has expired",
        });
      }

      // Create a new referral relationship
      const newReferral: InsertReferral = {
        referrerId: referral.referrerId,
        referredUserId: ctx.user.id,
        referralCode: input.referralCode,
        status: "completed",
        referrerBonusPoints: 100,
        referredUserBonusPoints: 50,
        bonusPointsAwarded: 150,
      };

      const result = await db.transaction(async tx => {
        const [existingUse] = await tx
          .select({ id: referrals.id })
          .from(referrals)
          .where(eq(referrals.referredUserId, ctx.user.id))
          .limit(1);
        if (existingUse) {
          throw new TRPCError({ code: "CONFLICT", message: "A referral code has already been used for this account" });
        }

        try {
          await tx.insert(referrals).values(newReferral);
        } catch (error) {
          // The schema-level unique referral claimant index is the concurrency lock.
          throw new TRPCError({ code: "CONFLICT", message: "A referral code has already been used for this account", cause: error });
        }

        const referrerUpdate = await tx
          .update(users)
          .set({ points: sql`${users.points} + 100` })
          .where(eq(users.id, referral.referrerId));
        const referredUpdate = await tx
          .update(users)
          .set({ points: sql`${users.points} + 50` })
          .where(eq(users.id, ctx.user.id));
        if (!(referrerUpdate as any)[0]?.affectedRows || !(referredUpdate as any)[0]?.affectedRows) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Referral account was not found" });
        }

        await tx.insert(pointsTransactions).values([
          {
            userId: referral.referrerId,
            amount: 100,
            type: "bonus",
            source: "referral",
            description: `Referral bonus for inviting user ${ctx.user.name || ctx.user.id}`,
          },
          {
            userId: ctx.user.id,
            amount: 50,
            type: "bonus",
            source: "referral",
            description: "Welcome bonus from referral",
          },
        ]);

        await tx.insert(notifications).values([
          {
            userId: referral.referrerId,
            type: "referral_bonus",
            title: "Referral bonus verified",
            message: "Your Streama referral bonus was verified and 100 points were awarded.",
            actionUrl: "/referrals",
            metadata: JSON.stringify({ source: "verified_referral", role: "referrer" }),
          },
          {
            userId: ctx.user.id,
            type: "referral_bonus",
            title: "Welcome bonus verified",
            message: "Your Streama referral welcome bonus was verified and 50 points were awarded.",
            actionUrl: "/referrals",
            metadata: JSON.stringify({ source: "verified_referral", role: "referred_member" }),
          },
        ]);

        return { success: true, pointsAwarded: 50 };
      });
      realtimeManager.sendToUser(String(referral.referrerId), { type: "points", action: "changed", data: { source: "verified_referral" } });
      realtimeManager.sendToUser(String(ctx.user.id), { type: "points", action: "changed", data: { source: "verified_referral" } });
      realtimeManager.sendToUser(String(referral.referrerId), { type: "notification", action: "created", data: { source: "verified_referral" } });
      realtimeManager.sendToUser(String(ctx.user.id), { type: "notification", action: "created", data: { source: "verified_referral" } });
      return result;
    }),

  /**
   * Get referral statistics for current user
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    // Get referrals made by this user
    const referralsMade = await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, ctx.user.id));

    const totalReferrals = referralsMade.length;
    const completedReferrals = referralsMade.filter(
      (r) => r.status === "completed"
    ).length;
    const totalBonusEarned = referralsMade.reduce(
      (sum, r) => sum + (r.referrerBonusPoints || 0),
      0
    );

    return {
      totalReferrals,
      completedReferrals,
      totalBonusEarned,
      referrals: referralsMade,
    };
  }),

  /**
   * Get list of users referred by current user
   */
  getReferredUsers: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const referralRecords = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referrerId, ctx.user.id))
        .orderBy(desc(referrals.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      // Get user details for referred users
      const referredUserIds = referralRecords
        .map((r) => r.referredUserId)
        .filter((id) => id !== ctx.user.id); // Exclude self-referrals

      if (referredUserIds.length === 0) {
        return [];
      }

      const referredUsers = await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(inArray(users.id, referredUserIds));

      return referredUsers.map((user) => {
        const referral = referralRecords.find(
          (r) => r.referredUserId === user.id
        );
        return {
          user,
          referralDate: referral?.createdAt,
          bonusAwarded: referral?.referrerBonusPoints || 0,
        };
      });
    }),

  /**
   * Get top referrers (leaderboard)
   */
  getTopReferrers: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Get all referrals grouped by referrer
      const allReferrals = await db.select().from(referrals);

      // Calculate stats per referrer
      const referrerStats = new Map<
        number,
        { totalReferrals: number; totalBonus: number }
      >();

      allReferrals.forEach((referral) => {
        const stats = referrerStats.get(referral.referrerId) || {
          totalReferrals: 0,
          totalBonus: 0,
        };
        stats.totalReferrals += 1;
        stats.totalBonus += referral.referrerBonusPoints || 0;
        referrerStats.set(referral.referrerId, stats);
      });

      // Sort and get top referrers
      const topReferrerIds = Array.from(referrerStats.entries())
        .sort((a, b) => b[1].totalBonus - a[1].totalBonus)
        .slice(0, input.limit)
        .map(([id]) => id);

      if (topReferrerIds.length === 0) {
        return [];
      }

      const topReferrers = await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(inArray(users.id, topReferrerIds));

      return topReferrers.map((user) => {
        const stats = referrerStats.get(user.id)!;
        return {
          user,
          totalReferrals: stats.totalReferrals,
          totalBonusEarned: stats.totalBonus,
        };
      });
    }),
});
