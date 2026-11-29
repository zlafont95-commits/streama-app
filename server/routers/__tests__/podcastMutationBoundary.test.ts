/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const podcastRouter = readFileSync(resolve(import.meta.dirname, "../podcast.ts"), "utf8");

describe("podcast mutation production boundary", () => {
  it("keeps series assignment within the authenticated creator's same podcast", () => {
    expect(podcastRouter).toContain("eq(podcastSeries.podcastId, podcast[0].id)");
    expect(podcastRouter).toContain("episode and series must belong to the same podcast");
    expect(podcastRouter).toContain(".where(and(eq(podcastSeries.id, seriesId), eq(podcastSeries.podcastId, podcast[0].id)))");
  });

  it("uses direct account predicates for account-owned ratings and subscription preferences", () => {
    expect(podcastRouter).toContain(".where(and(eq(podcastRatings.id, existing[0].id), eq(podcastRatings.userId, ctx.user.id)))");
    expect(podcastRouter).toContain(".where(and(eq(episodeRatings.id, existing[0].id), eq(episodeRatings.userId, ctx.user.id)))");
    expect(podcastRouter).toContain(".where(and(eq(podcastSubscriptions.id, existing[0].id), eq(podcastSubscriptions.userId, ctx.user.id)))");
    expect(podcastRouter).toContain("eq(podcastTranscriptions.episodeId, episodeId)");
  });

  it("does not fabricate verified-listener or review-helpfulness status", () => {
    expect(podcastRouter).toContain("const isVerified = false;");
    expect(podcastRouter).toContain("Review helpfulness is unavailable until one-per-account helpfulness events are persisted.");
    expect(podcastRouter).not.toContain("hasListened.length > 0");
  });
});
