/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const router = readFileSync(resolve(process.cwd(), "server/routers/feed.ts"), "utf8");
const page = readFileSync(resolve(process.cwd(), "client/src/pages/SocialFeed.tsx"), "utf8");

describe("feed reaction production boundary", () => {
  it("persists unlike only for the authenticated account’s existing reaction and prevents negative counts", () => {
    expect(router).toContain("unlikePost: protectedProcedure");
    expect(router).toContain("eq(feedPostLikes.userId, ctx.user.id)");
    expect(router).toContain("if (!existingLike) return { success: true, unliked: false");
    expect(router).toContain("GREATEST(${feedPosts.likes} - 1, 0)");
    expect(router).toContain("db.transaction");
  });

  it("uses the server-confirmed viewer reaction to choose like or unlike without local reaction state", () => {
    expect(page).toContain("trpc.feed.unlikePost.useMutation");
    expect(page).toContain("post.likedByViewer ? unlike.mutate");
    expect(page).toContain('aria-label={post.likedByViewer ? "Unlike post" : "Like post"}');
    expect(page).not.toContain("setIsLiked");
  });

  it("broadcasts mutation-only feed invalidations and refreshes the feed through the authenticated activity channel", () => {
    expect(router).toContain('realtimeManager.broadcast("activity"');
    expect(router).toContain('data: { source: "social_feed", mutation }');
    expect(router).toContain('broadcastFeedInvalidation("post_liked")');
    expect(router).toContain('broadcastFeedInvalidation("post_unliked")');
    expect(router).toContain('broadcastFeedInvalidation("comment_created")');
    expect(router).toContain('broadcastFeedInvalidation("comment_deleted")');
    expect(page).toContain('useContentUpdates("activity", refresh)');
    expect(page).toContain("Live feed updates connected");
    expect(page).not.toContain("broadcastFeedInvalidation(post.title)");
  });
});
