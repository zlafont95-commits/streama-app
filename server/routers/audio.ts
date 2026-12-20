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

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { audioProfiles, hearingTests } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const audioRouter = router({
  // Save hearing test results
  saveHearingTest: protectedProcedure
    .input(
      z.object({
        frequencyResults: z.string(),
        leftEarResults: z.string(),
        rightEarResults: z.string(),
        overallScore: z.number(),
        hearingAge: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const [test] = await db.insert(hearingTests).values({
        userId: ctx.user.id,
        frequencyResults: input.frequencyResults,
        leftEarResults: input.leftEarResults,
        rightEarResults: input.rightEarResults,
        overallScore: input.overallScore,
        hearingAge: input.hearingAge,
        recommendations: `Based on your hearing test, your hearing age is ${input.hearingAge} years. Consider using our personalized audio profiles for the best listening experience.`,
      });

      return { success: true, testId: (test as any).insertId };
    }),

  // Get user's hearing tests
  getMyHearingTests: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const tests = await db
      .select()
      .from(hearingTests)
      .where(eq(hearingTests.userId, ctx.user.id))
      .orderBy(desc(hearingTests.testDate));

    return tests;
  }),

  // Create audio profile
  createAudioProfile: protectedProcedure
    .input(
      z.object({
        profileName: z.string(),
        deviceType: z.enum(["headphones", "speakers", "earbuds", "car", "custom"]),
        hearingTestId: z.number().optional(),
        eqSettings: z.string().optional(),
        preset: z.string().optional(),
        isDefault: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      if (input.hearingTestId !== undefined) {
        const [hearingTest] = await db
          .select({ id: hearingTests.id })
          .from(hearingTests)
          .where(and(eq(hearingTests.id, input.hearingTestId), eq(hearingTests.userId, ctx.user.id)))
          .limit(1);
        if (!hearingTest) throw new TRPCError({ code: "NOT_FOUND", message: "Hearing test not found" });
      }

      // If setting as default, unset other defaults
      if (input.isDefault) {
        await db
          .update(audioProfiles)
          .set({ isDefault: false })
          .where(eq(audioProfiles.userId, ctx.user.id));
      }

      const [profile] = await db.insert(audioProfiles).values({
        userId: ctx.user.id,
        profileName: input.profileName,
        deviceType: input.deviceType,
        hearingTestId: input.hearingTestId,
        eqSettings: input.eqSettings,
        preset: input.preset,
        isActive: false,
        isDefault: input.isDefault || false,
      });

      return { success: true, profileId: (profile as any).insertId };
    }),

  // Get user's audio profiles
  getMyAudioProfiles: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const profiles = await db
      .select()
      .from(audioProfiles)
      .where(eq(audioProfiles.userId, ctx.user.id))
      .orderBy(desc(audioProfiles.createdAt));

    return profiles;
  }),

  // Set active audio profile
  setActiveProfile: protectedProcedure
    .input(z.object({ profileId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const [ownedProfile] = await db
        .select({ id: audioProfiles.id })
        .from(audioProfiles)
        .where(and(eq(audioProfiles.id, input.profileId), eq(audioProfiles.userId, ctx.user.id)))
        .limit(1);
      if (!ownedProfile) throw new TRPCError({ code: "NOT_FOUND", message: "Audio profile not found" });

      // Deactivate all profiles
      await db
        .update(audioProfiles)
        .set({ isActive: false })
        .where(eq(audioProfiles.userId, ctx.user.id));

      // Activate selected profile
      await db
        .update(audioProfiles)
        .set({ isActive: true })
        .where(
          and(
            eq(audioProfiles.id, input.profileId),
            eq(audioProfiles.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // Update audio profile
  updateAudioProfile: protectedProcedure
    .input(
      z.object({
        profileId: z.number(),
        profileName: z.string().optional(),
        eqSettings: z.string().optional(),
        preset: z.string().optional(),
        isDefault: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { profileId, ...updates } = input;

      const [ownedProfile] = await db
        .select({ id: audioProfiles.id })
        .from(audioProfiles)
        .where(and(eq(audioProfiles.id, profileId), eq(audioProfiles.userId, ctx.user.id)))
        .limit(1);
      if (!ownedProfile) throw new TRPCError({ code: "NOT_FOUND", message: "Audio profile not found" });

      if (input.isDefault) {
        await db
          .update(audioProfiles)
          .set({ isDefault: false })
          .where(eq(audioProfiles.userId, ctx.user.id));
      }

      await db
        .update(audioProfiles)
        .set(updates)
        .where(
          and(
            eq(audioProfiles.id, profileId),
            eq(audioProfiles.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // Delete audio profile
  deleteAudioProfile: protectedProcedure
    .input(z.object({ profileId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(audioProfiles)
        .where(
          and(
            eq(audioProfiles.id, input.profileId),
            eq(audioProfiles.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // Get active audio profile
  getActiveProfile: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const [profile] = await db
      .select()
      .from(audioProfiles)
      .where(
        and(
          eq(audioProfiles.userId, ctx.user.id),
          eq(audioProfiles.isActive, true)
        )
      )
      .limit(1);

    return profile || null;
  }),
});
