/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import {
  generateLiveActivityData,
  generateLiveNotificationData,
  generateLivePaymentData,
  generateLivePlaylistData,
  generateLivePodcastData,
  generateLiveTrackData,
  generateLiveVideoData,
} from '../services/realtimeDataService';
import { getLiveNowSnapshot } from '../services/liveRoomsService';

const unavailable = (message: string) => ({ success: true, available: false, data: [], message });

export const realtimeContentRouter = router({
  getTracks: publicProcedure.query(async () => ({ success: true, data: await generateLiveTrackData() })),
  getVideos: publicProcedure.query(async () => ({ success: true, data: await generateLiveVideoData() })),
  getPodcasts: publicProcedure.query(async () => ({ success: true, data: await generateLivePodcastData() })),
  getPlaylists: publicProcedure.query(async () => ({ success: true, data: await generateLivePlaylistData() })),
  getLiveNow: publicProcedure.query(async () => ({
    success: true,
    data: await getLiveNowSnapshot(12),
  })),

  getActivity: protectedProcedure.query(async ({ ctx }) => ({
    success: true,
    data: await generateLiveActivityData(ctx.user.id),
  })),

  getLeaderboard: publicProcedure.query(() =>
    unavailable(
      'Public leaderboards are unavailable until Streama has a consented visibility policy and verified ranking pipeline.',
    ),
  ),

  getNotifications: protectedProcedure.query(async ({ ctx }) => ({
    success: true,
    data: await generateLiveNotificationData(ctx.user.id),
  })),

  getPaymentHistory: protectedProcedure.query(async ({ ctx }) => ({
    success: true,
    data: await generateLivePaymentData(ctx.user.id),
  })),

  getUserStats: protectedProcedure.query(() =>
    unavailable(
      'Account statistics are unavailable until Streama has a verified analytics-event pipeline.',
    ),
  ),

  getAllData: publicProcedure.query(async () => ({
    success: true,
    data: {
      tracks: await generateLiveTrackData(),
      videos: await generateLiveVideoData(),
      podcasts: await generateLivePodcastData(),
      playlists: await generateLivePlaylistData(),
      liveNow: await getLiveNowSnapshot(12),
      leaderboard: { available: false, items: [] },
    },
  })),

  getProtectedData: protectedProcedure.query(async ({ ctx }) => ({
    success: true,
    data: {
      notifications: await generateLiveNotificationData(ctx.user.id),
      payments: await generateLivePaymentData(ctx.user.id),
      userStats: { available: false },
    },
  })),
});
