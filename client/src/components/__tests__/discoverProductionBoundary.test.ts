/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Discover.tsx"), "utf8");

describe("discover page production boundary", () => {
  it("keeps type checking active and limits rendered sources to persisted public-content fields", () => {
    expect(source).not.toContain("@ts-nocheck");
    expect(source).toContain("type PublicDiscoverySource");
    expect(source).toContain("trpc.realtimeContent.getTracks.useQuery()");
    expect(source).toContain("trpc.realtimeContent.getVideos.useQuery()");
    expect(source).toContain("trpc.realtimeContent.getPodcasts.useQuery()");
  });

  it("does not use browser-generated item identifiers or unsupported grid tokens", () => {
    expect(source).toContain("id: String(item.id)");
    expect(source).toContain("accentColor: 'purple'");
    expect(source).not.toContain("index.toString()");
    expect(source).not.toContain("from-indigo-500 to-purple-500");
  });
});
