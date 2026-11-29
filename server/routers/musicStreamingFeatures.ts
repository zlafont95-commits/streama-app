/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Legacy playlist, like, playback, and video-view operations cannot accept
 * client-supplied catalog identities or playback claims. They remain unavailable
 * until an authorized media delivery provider can verify each event.
 */
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";

const unavailable = () => ({
  success: false,
  available: false,
  reason: "Authorized media delivery is not configured for legacy streaming operations.",
} as const);

export const musicStreamingFeaturesRouter = router({
  getUserPlaylists: protectedProcedure.input(z.unknown()).query(unavailable),
  savePlaylist: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getLikedSongs: protectedProcedure.input(z.unknown()).query(unavailable),
  addLikedSong: protectedProcedure.input(z.unknown()).mutation(unavailable),
  removeLikedSong: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getListeningHistory: protectedProcedure.input(z.unknown()).query(unavailable),
  trackPlayback: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getVideos: protectedProcedure.input(z.unknown()).query(unavailable),
  searchVideos: protectedProcedure.input(z.unknown()).query(unavailable),
  incrementVideoViews: protectedProcedure.input(z.unknown()).mutation(unavailable),
});
