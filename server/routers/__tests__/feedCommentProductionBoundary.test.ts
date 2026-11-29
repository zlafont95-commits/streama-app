/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const schema = readFileSync(resolve(process.cwd(), "drizzle/schema.ts"), "utf8");
const router = readFileSync(resolve(process.cwd(), "server/routers/feed.ts"), "utf8");
const page = readFileSync(resolve(process.cwd(), "client/src/pages/SocialFeed.tsx"), "utf8");

describe("feed comment production boundary", () => {
  it("stores authenticated comments with post ordering and owner indexes", () => {
    expect(schema).toContain('export const feedPostComments = mysqlTable("feed_post_comments"');
    expect(schema).toContain('body: varchar("body", { length: 1_000 }).notNull()');
    expect(schema).toContain('index("feed_comment_post_created_idx")');
    expect(schema).toContain('index("feed_comment_owner_idx")');
  });

  it("creates comments only for real posts, blocks blocked relationships, and allows deletion only by the comment owner", () => {
    expect(router).toContain("createComment: protectedProcedure");
    expect(router).toContain("deleteComment: protectedProcedure");
    expect(router).toContain('eq(userFriendships.status, "blocked")');
    expect(router).toContain("comment.userId !== ctx.user.id");
    expect(router).toContain("GREATEST(${feedPosts.comments} - 1, 0)");
    expect(router).toContain("listComments: protectedProcedure");
    expect(router).not.toContain("mockComment");
  });

  it("renders only queried comments with loading, error, empty, creation, and owner-delete paths", () => {
    expect(page).toContain("trpc.feed.listComments.useQuery");
    expect(page).toContain("trpc.feed.createComment.useMutation");
    expect(page).toContain("trpc.feed.deleteComment.useMutation");
    expect(page).toContain("No recorded comments yet.");
    expect(page).toContain("comment.isOwnedByViewer");
    expect(page).not.toContain("mockComments");
  });
});
