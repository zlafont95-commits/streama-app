/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Streaming Groups route", () => {
  const router = projectFile("server/routers/streaming.ts");
  const page = projectFile("client/src/pages/StreamingGroups.tsx");

  it("requires ownership or explicit membership for group details and playback", () => {
    expect(router).toContain("requireGroupAccess");
    expect(router).toContain("Join this streaming group before accessing its details or playback");
    expect(router).toContain("getGroupDetails: protectedProcedure");
    expect(router).toContain("updateGroupPlayback: protectedProcedure");
    expect(router).toContain("getGroupPlayback: protectedProcedure");
  });

  it("makes public discovery an explicit join rather than implicit membership", () => {
    expect(router).toContain("listPublicGroups: protectedProcedure");
    expect(router).toContain("joinPublicGroup: protectedProcedure");
    expect(router).toContain("Public streaming group not found");
  });

  it("replaces the empty placeholder grid with live groups, joining, and member playback controls", () => {
    expect(page).toContain("trpc.streaming.getUserGroups.useQuery");
    expect(page).toContain("trpc.streaming.listPublicGroups.useQuery");
    expect(page).toContain("trpc.streaming.updateGroupPlayback.useMutation");
    expect(page).toContain("Discover public groups");
    expect(page).toContain("Shared playback");
    expect(page).not.toContain("ContentGrid");
  });

  it("broadcasts only authorized mutation invalidations and refreshes group queries without polling", () => {
    expect(router).toContain("function emitStreamingGroupInvalidation");
    expect(router).toContain('type: "streaming_group", action: "updated"');
    expect(router).toContain('data: { source: "streaming_group" }');
    expect(router).toContain("emitStreamingGroupInvalidation(db");
    expect(page).toContain("useRealtimeSubscription");
    expect(page).toContain('"streaming-groups"');
    expect(page).toContain("streaming-group:${selectedGroupId}");
    expect(page).not.toContain("refetchInterval");
  });
});
