/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "client/src/pages/SocialFeed.tsx"), "utf8");

describe("social feed browser sharing boundary", () => {
  it("opens a user-initiated browser share dialog before recording the server-side share", () => {
    expect(page).toContain("const sharePost = async");
    expect(page).toContain('typeof navigator.share === "function"');
    expect(page).toContain("await navigator.share({ title: post.title");
    expect(page).toContain("share.mutate({ postId: post.id })");
    expect(page).toContain("onClick={() => void sharePost(post)}");
  });

  it("uses an explicit copied-link fallback and does not claim provider delivery", () => {
    expect(page).toContain("await navigator.clipboard.writeText(url)");
    expect(page).toContain("Choose where to post it.");
    expect(page).toContain("Browser sharing is unavailable");
    expect(page).not.toContain("instagram.com");
    expect(page).not.toContain("simulatedShare");
  });
});
