/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { broadcastCollaborativePlaylistUpdate, realtimeManager } from "../../services/realtimeSubscriptions";

describe("collaborative playlist safeguards", () => {
  const videoRouterSource = readFileSync(resolve(process.cwd(), "server/routers/video.ts"), "utf8");

  it("restricts invitations and role changes to the playlist owner", () => {
    expect(videoRouterSource).toContain('requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner"])');
    expect(videoRouterSource).toContain("updateCollaboratorRole: protectedProcedure");
    expect(videoRouterSource).toContain("Playlist owners cannot invite themselves as collaborators.");
  });

  it("permits only owners and editors to replace collaborative track lists", () => {
    expect(videoRouterSource).toContain("updateCollaborativePlaylistTracks: protectedProcedure");
    expect(videoRouterSource).toContain('requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner", "editor"])');
    expect(videoRouterSource).toContain("songs: z.array(z.record(z.string(), z.unknown())).max(1_000)");
  });

  it("persists activity only after authorized collaboration mutations and scopes activity retrieval to accessible playlists", () => {
    expect(videoRouterSource).toContain("recordCollaborationActivity");
    expect(videoRouterSource).toContain("getMyCollaborativeActivity: protectedProcedure.query");
    expect(videoRouterSource).toContain("where(eq(playlists.userId, ctx.user.id))");
    expect(videoRouterSource).toContain("where(eq(collaborativePlaylists.userId, ctx.user.id))");
    expect(videoRouterSource).toContain("collaborativePlaylistActivities.playlistId");
  });

  it("broadcasts private membership and track-list updates only to playlist-specific listeners", () => {
    const userId = "collaboration-test-user";
    const events: Array<{ channel: string; message: { data: { playlistId: number; collaborationAction: string } } }> = [];
    const listener = (event: typeof events[number]) => events.push(event);

    realtimeManager.subscribe(userId, "playlist:42");
    realtimeManager.on("broadcast", listener);
    broadcastCollaborativePlaylistUpdate(42, "tracks_updated", { userId: 7, trackCount: 3 });
    realtimeManager.off("broadcast", listener);
    realtimeManager.disconnectUser(userId);

    expect(events).toHaveLength(1);
    expect(events.map(event => event.channel)).toEqual(["playlist:42"]);
    expect(events.every(event => event.message.data.playlistId === 42)).toBe(true);
    expect(events.every(event => event.message.data.collaborationAction === "tracks_updated")).toBe(true);
  });
});
