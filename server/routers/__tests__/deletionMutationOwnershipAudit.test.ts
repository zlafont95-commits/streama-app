/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const source = (file: string) => readFileSync(resolve(root, `server/routers/${file}`), "utf8");

describe("active deletion mutation ownership audit", () => {
  it("scopes personal records to the authenticated account", () => {
    const audio = source("audio.ts");
    const chat = source("chat.ts");
    const history = source("history.ts");
    const liked = source("likedSongs.ts");
    const music = source("music.ts");
    const notifications = source("notifications.ts");
    const podcast = source("podcast.ts");

    expect(audio).toContain("eq(audioProfiles.userId, ctx.user.id)");
    expect(chat).toContain("eq(chatMessages.senderId, ctx.user.id)");
    expect(history).toContain("eq(listeningHistory.userId, ctx.user.id)");
    expect(liked).toContain("eq(likedSongs.userId, ctx.user.id)");
    expect(music).toContain("eq(likedSongs.userId, ctx.user.id)");
    expect(notifications).toContain("notification[0].userId !== ctx.user.id");
    expect(notifications).toContain("eq(notifications.userId, ctx.user.id)");
    expect(notifications).toContain(".where(and(eq(notifications.id, input.notificationId), eq(notifications.userId, ctx.user.id)))");
    expect(podcast).toContain("eq(podcastSubscriptions.userId, ctx.user.id)");
  });

  it("requires the correct owner, host, or administrator role before deleting shared resources", () => {
    const queue = source("collaborativeQueue.ts");
    const feed = source("feed.ts");
    const playlist = source("playlist.ts");
    const realtime = source("realtimeFeatures.ts");
    const streaming = source("streaming.ts");
    const video = source("video.ts");
    const watchParty = source("watchParty.ts");

    expect(queue).toContain('if (role !== "host")');
    expect(feed).toContain("post.userId !== ctx.user.id");
    expect(playlist).toContain("eq(playlists.userId, ctx.user.id)");
    expect(realtime).toContain("clearCache: adminProcedure");
    expect(streaming).toContain("group.ownerId !== ctx.user.id");
    expect(video).toContain('requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner"])');
    expect(watchParty).toContain('membership.role !== "host"');
  });
});
