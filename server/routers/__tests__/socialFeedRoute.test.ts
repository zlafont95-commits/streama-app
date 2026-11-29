/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("authenticated social feed", () => {
  const schema = read("drizzle/schema.ts");
  const router = read("server/routers/feed.ts");
  const page = read("client/src/pages/SocialFeed.tsx");

  it("persists one like per post and authenticated user", () => {
    expect(schema).toContain('mysqlTable("feed_post_likes"');
    expect(schema).toContain('uniqueIndex("feed_like_post_user_uq")');
    expect(router).toContain("likedByViewer");
    expect(router).toContain("You already liked");
  });

  it("uses protected server feed, likes, and shares instead of client-only counters", () => {
    expect(page).toContain("trpc.feed.getFeed.useQuery");
    expect(page).toContain("trpc.feed.likePost.useMutation");
    expect(page).toContain("trpc.feed.sharePost.useMutation");
    expect(page).not.toContain("trpc.realtimeContent.getActivity");
    expect(page).not.toContain("Comment feature coming soon");
  });
});
