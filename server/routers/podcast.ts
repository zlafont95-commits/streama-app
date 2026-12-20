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
import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { getDb } from "../db";
import {
  podcasts,
  podcastEpisodes,
  podcastSeries,
  episodeSeries,
  podcastRatings,
  episodeRatings,
  podcastTranscriptions,
  podcastSubscriptions,
  notifications,
} from "../../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

/**
 * Podcast Router
 * Handles podcast series, ratings, reviews, transcriptions, and subscriptions
 */

export const podcastRouter = router({
  /**
   * Create Podcast Series
   * Organize episodes into seasons or themed series
   */
  createSeries: protectedProcedure
    .input(
      z.object({
        podcastId: z.number(),
        name: z.string(),
        description: z.string().optional(),
        seasonNumber: z.number().optional(),
        coverArtUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { podcastId, name, description, seasonNumber, coverArtUrl } = input;

      // Verify user owns the podcast
      const podcast = await db
        .select()
        .from(podcasts)
        .where(eq(podcasts.id, podcastId))
        .limit(1);

      if (!podcast[0] || podcast[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized: You don't own this podcast");
      }

      const [series] = await db.insert(podcastSeries).values({
        podcastId,
        name,
        description,
        seasonNumber,
        coverArtUrl,
      });

      return {
        success: true,
        seriesId: (series as any).insertId,
        message: "Podcast series created successfully",
      };
    }),

  /**
   * Add Episode to Series
   */
  addEpisodeToSeries: protectedProcedure
    .input(
      z.object({
        episodeId: z.number(),
        seriesId: z.number(),
        episodeOrderInSeries: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { episodeId, seriesId, episodeOrderInSeries } = input;

      // Verify ownership
      const episode = await db
        .select()
        .from(podcastEpisodes)
        .where(eq(podcastEpisodes.id, episodeId))
        .limit(1);

      if (!episode[0]) {
        throw new Error("Episode not found");
      }

      const podcast = await db
        .select()
        .from(podcasts)
        .where(eq(podcasts.id, episode[0].podcastId))
        .limit(1);

      if (!podcast[0] || podcast[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const series = await db
        .select()
        .from(podcastSeries)
        .where(and(eq(podcastSeries.id, seriesId), eq(podcastSeries.podcastId, podcast[0].id)))
        .limit(1);

      if (!series[0]) {
        throw new Error("Unauthorized: episode and series must belong to the same podcast");
      }

      await db.insert(episodeSeries).values({
        episodeId,
        seriesId,
        episodeOrderInSeries,
      });

      // Update episode count
      await db
        .update(podcastSeries)
        .set({
          episodeCount: sql`${podcastSeries.episodeCount} + 1`,
        })
        .where(and(eq(podcastSeries.id, seriesId), eq(podcastSeries.podcastId, podcast[0].id)));

      return { success: true, message: "Episode added to series" };
    }),

  /**
   * Get Podcast Series
   */
  getSeries: publicProcedure
    .input(z.object({ podcastId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast series are unavailable." });

      const series = await db
        .select()
        .from(podcastSeries)
        .where(
          and(
            eq(podcastSeries.podcastId, input.podcastId),
            eq(podcastSeries.isActive, true)
          )
        )
        .orderBy(podcastSeries.seasonNumber);

      return series;
    }),

  /**
   * Get Episodes in Series
   */
  getSeriesEpisodes: publicProcedure
    .input(z.object({
      seriesId: z.number().optional(),
      podcastId: z.number().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast episodes are unavailable." });

      if (input.podcastId !== undefined) {
        const rows = await db
          .select({
            episode: podcastEpisodes,
            podcastTitle: podcasts.title,
            coverArtUrl: podcasts.coverArtUrl,
          })
          .from(podcastEpisodes)
          .innerJoin(podcasts, eq(podcastEpisodes.podcastId, podcasts.id))
          .where(eq(podcastEpisodes.podcastId, input.podcastId))
          .limit(input.limit ?? 100)
          .offset(input.offset ?? 0);

        return rows.map((r) => ({
          ...r.episode,
          episodeOrderInSeries: r.episode.episodeNumber ?? 0,
          podcastTitle: r.podcastTitle,
          coverArtUrl: r.coverArtUrl,
        }));
      }

      const episodes = await db
        .select({
          episode: podcastEpisodes,
          order: episodeSeries.episodeOrderInSeries,
          podcastTitle: podcasts.title,
          coverArtUrl: podcasts.coverArtUrl,
        })
        .from(episodeSeries)
        .innerJoin(
          podcastEpisodes,
          eq(episodeSeries.episodeId, podcastEpisodes.id)
        )
        .innerJoin(podcasts, eq(podcastEpisodes.podcastId, podcasts.id))
        .where(eq(episodeSeries.seriesId, input.seriesId ?? 0))
        .orderBy(episodeSeries.episodeOrderInSeries);

      return episodes.map((r) => ({
        ...r.episode,
        episodeOrderInSeries: r.order,
        podcastTitle: r.podcastTitle,
        coverArtUrl: r.coverArtUrl,
      }));
    }),

  /**
   * Rate Podcast
   */
  ratePodcast: protectedProcedure
    .input(
      z.object({
        podcastId: z.number(),
        rating: z.number().min(1).max(5),
        review: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { podcastId, rating, review } = input;

      // No account-scoped listening proof is available in this route. Do not label a
      // review as verified until a persisted verified-listening event can establish it.
      const isVerified = false;

      // Check if rating exists
      const existing = await db
        .select()
        .from(podcastRatings)
        .where(
          and(
            eq(podcastRatings.userId, ctx.user.id),
            eq(podcastRatings.podcastId, podcastId)
          )
        )
        .limit(1);

      if (existing[0]) {
        // Update existing rating
        await db
          .update(podcastRatings)
          .set({ rating, review, isVerifiedListener: isVerified })
          .where(and(eq(podcastRatings.id, existing[0].id), eq(podcastRatings.userId, ctx.user.id)));
      } else {
        // Create new rating
        await db.insert(podcastRatings).values({
          userId: ctx.user.id,
          podcastId,
          rating,
          review,
          isVerifiedListener: isVerified,
        });
      }

      return {
        success: true,
        message: "Rating submitted successfully",
        isVerified,
      };
    }),

  /**
   * Rate Episode
   */
  rateEpisode: protectedProcedure
    .input(
      z.object({
        episodeId: z.number(),
        rating: z.number().min(1).max(5),
        review: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { episodeId, rating, review } = input;

      // Check if rating exists
      const existing = await db
        .select()
        .from(episodeRatings)
        .where(
          and(
            eq(episodeRatings.userId, ctx.user.id),
            eq(episodeRatings.episodeId, episodeId)
          )
        )
        .limit(1);

      if (existing[0]) {
        await db
          .update(episodeRatings)
          .set({ rating, review })
          .where(and(eq(episodeRatings.id, existing[0].id), eq(episodeRatings.userId, ctx.user.id)));
      } else {
        await db.insert(episodeRatings).values({
          userId: ctx.user.id,
          episodeId,
          rating,
          review,
        });
      }

      return { success: true, message: "Episode rating submitted" };
    }),

  /**
   * Get Podcast Ratings
   */
  getPodcastRatings: publicProcedure
    .input(
      z.object({
        podcastId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast ratings are unavailable." });

      const ratings = await db
        .select()
        .from(podcastRatings)
        .where(eq(podcastRatings.podcastId, input.podcastId))
        .orderBy(desc(podcastRatings.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      // Calculate average rating
      const avgResult = await db
        .select({
          avgRating: sql<number>`AVG(${podcastRatings.rating})`,
          totalRatings: sql<number>`COUNT(*)`,
        })
        .from(podcastRatings)
        .where(eq(podcastRatings.podcastId, input.podcastId));

      return {
        ratings,
        averageRating: avgResult[0]?.avgRating || 0,
        totalRatings: avgResult[0]?.totalRatings || 0,
      };
    }),

  /**
   * Mark Rating as Helpful
   */
  markRatingHelpful: protectedProcedure
    .input(z.object({ ratingId: z.number() }))
    .mutation(async () => {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Review helpfulness is unavailable until one-per-account helpfulness events are persisted.",
      });
    }),

  /**
   * Add Episode Transcription
   */
  addTranscription: protectedProcedure
    .input(
      z.object({
        episodeId: z.number(),
        transcriptionText: z.string(),
        language: z.string().default("en"),
        isAutoGenerated: z.boolean().default(true),
        confidence: z.number().default(0),
        timestampedSegments: z.string().optional(), // JSON string
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const {
        episodeId,
        transcriptionText,
        language,
        isAutoGenerated,
        confidence,
        timestampedSegments,
      } = input;

      // Verify ownership
      const episode = await db
        .select()
        .from(podcastEpisodes)
        .where(eq(podcastEpisodes.id, episodeId))
        .limit(1);

      if (!episode[0]) {
        throw new Error("Episode not found");
      }

      const podcast = await db
        .select()
        .from(podcasts)
        .where(eq(podcasts.id, episode[0].podcastId))
        .limit(1);

      if (!podcast[0] || podcast[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Check if transcription exists
      const existing = await db
        .select()
        .from(podcastTranscriptions)
        .where(eq(podcastTranscriptions.episodeId, episodeId))
        .limit(1);

      if (existing[0]) {
        // Update existing
        await db
          .update(podcastTranscriptions)
          .set({
            transcriptionText,
            language,
            isAutoGenerated,
            confidence,
            timestampedSegments,
          })
          .where(and(eq(podcastTranscriptions.id, existing[0].id), eq(podcastTranscriptions.episodeId, episodeId)));
      } else {
        // Create new
        await db.insert(podcastTranscriptions).values({
          episodeId,
          transcriptionText,
          language,
          isAutoGenerated,
          confidence,
          timestampedSegments,
        });
      }

      return { success: true, message: "Transcription saved" };
    }),

  /**
   * Get Episode Transcription
   */
  getTranscription: publicProcedure
    .input(z.object({ episodeId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast transcription is unavailable." });

      const transcription = await db
        .select()
        .from(podcastTranscriptions)
        .where(eq(podcastTranscriptions.episodeId, input.episodeId))
        .limit(1);

      return transcription[0] || null;
    }),

  /**
   * Subscribe to Podcast
   */
  subscribeToPodcast: protectedProcedure
    .input(
      z.object({
        podcastId: z.number(),
        notifyOnNewEpisode: z.boolean().default(true),
        autoDownload: z.boolean().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { podcastId, notifyOnNewEpisode, autoDownload } = input;

      // Check if already subscribed
      const existing = await db
        .select()
        .from(podcastSubscriptions)
        .where(
          and(
            eq(podcastSubscriptions.userId, ctx.user.id),
            eq(podcastSubscriptions.podcastId, podcastId)
          )
        )
        .limit(1);

      if (existing[0]) {
        // Update preferences
        await db
          .update(podcastSubscriptions)
          .set({ notifyOnNewEpisode, autoDownload })
          .where(and(eq(podcastSubscriptions.id, existing[0].id), eq(podcastSubscriptions.userId, ctx.user.id)));
      } else {
        // Create subscription
        await db.insert(podcastSubscriptions).values({
          userId: ctx.user.id,
          podcastId,
          notifyOnNewEpisode,
          autoDownload,
        });
      }

      return { success: true, message: "Subscribed to podcast" };
    }),

  /**
   * Unsubscribe from Podcast
   */
  unsubscribeFromPodcast: protectedProcedure
    .input(z.object({ podcastId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(podcastSubscriptions)
        .where(
          and(
            eq(podcastSubscriptions.userId, ctx.user.id),
            eq(podcastSubscriptions.podcastId, input.podcastId)
          )
        );

      return { success: true, message: "Unsubscribed from podcast" };
    }),

  /**
   * Get User Subscriptions
   */
  getMySubscriptions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast subscriptions are unavailable." });

    const subscriptions = await db
      .select({
        subscription: podcastSubscriptions,
        podcast: podcasts,
      })
      .from(podcastSubscriptions)
      .innerJoin(
        podcasts,
        eq(podcastSubscriptions.podcastId, podcasts.id)
      )
      .where(eq(podcastSubscriptions.userId, ctx.user.id))
      .orderBy(desc(podcastSubscriptions.subscribedAt));

    return subscriptions;
  }),

  /**
   * Notify Subscribers of New Episode
   * Called when a new episode is published
   */
  notifyNewEpisode: protectedProcedure
    .input(
      z.object({
        podcastId: z.number(),
        episodeId: z.number(),
        episodeTitle: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { podcastId, episodeId, episodeTitle } = input;

      // Verify ownership
      const podcast = await db
        .select()
        .from(podcasts)
        .where(eq(podcasts.id, podcastId))
        .limit(1);

      if (!podcast[0] || podcast[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Get all subscribers who want notifications
      const subscribers = await db
        .select()
        .from(podcastSubscriptions)
        .where(
          and(
            eq(podcastSubscriptions.podcastId, podcastId),
            eq(podcastSubscriptions.notifyOnNewEpisode, true)
          )
        );

      // Create notifications for all subscribers
      const notificationPromises = subscribers.map((sub: any) =>
        db.insert(notifications).values({
          userId: sub.userId,
          type: "podcast_new_episode",
          title: "New Episode Available",
          message: `${podcast[0].title} just released: ${episodeTitle}`,
          actionUrl: `/podcasts/${podcastId}/episodes/${episodeId}`,
          metadata: JSON.stringify({ podcastId, episodeId }),
        })
      );

      await Promise.all(notificationPromises);

      return {
        success: true,
        notifiedCount: subscribers.length,
        message: `Notified ${subscribers.length} subscribers`,
      };
    }),

  /**
   * Search Transcriptions
   * Find episodes by searching transcription text
   */
  searchTranscriptions: publicProcedure
    .input(
      z.object({
        query: z.string(),
        podcastId: z.number().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Podcast transcription search is unavailable." });

      const { query, podcastId, limit } = input;

      // Build where conditions
      const conditions = [sql`${podcastTranscriptions.transcriptionText} LIKE ${`%${query}%`}`];
      if (podcastId) {
        conditions.push(eq(podcasts.id, podcastId));
      }

      // Simple LIKE search (full-text search would require MySQL FULLTEXT index)
      const results = await db
        .select({
          transcription: podcastTranscriptions,
          episode: podcastEpisodes,
          podcast: podcasts,
        })
        .from(podcastTranscriptions)
        .innerJoin(
          podcastEpisodes,
          eq(podcastTranscriptions.episodeId, podcastEpisodes.id)
        )
        .innerJoin(
          podcasts,
          eq(podcastEpisodes.podcastId, podcasts.id)
        )
        .where(and(...conditions))
        .limit(limit);

      return results;
    }),
});
