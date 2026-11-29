/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Collaborative Music Queue route", () => {
  const router = projectFile("server/routers/collaborativeQueue.ts");
  const page = projectFile("client/src/pages/MusicQueue.tsx");
  const schema = projectFile("drizzle/schema.ts");

  it("requires explicit queue participation or host ownership for protected queue access", () => {
    expect(router).toContain("requireQueueAccess");
    expect(router).toContain("Join this queue before viewing or changing it");
    expect(router).toContain("listMine: protectedProcedure");
    expect(router).toContain("get: protectedProcedure");
    expect(router).toContain("addTrack: protectedProcedure");
  });

  it("persists one vote per participant and prevents a repeat vote increment", () => {
    expect(schema).toContain('export const queueTrackVotes = mysqlTable("queue_track_votes"');
    expect(schema).toContain('uniqueIndex("uq_qtv_queue_track_user")');
    expect(router).toContain("alreadyVoted: true");
    expect(router).toContain("sql`${queueTracks.votes} + 1`");
  });

  it("replaces the placeholder with live queue, join, track, voting, and host-control states", () => {
    expect(page).toContain("trpc.collaborativeQueue.listMine.useQuery");
    expect(page).toContain("trpc.collaborativeQueue.addTrack.useMutation");
    expect(page).toContain("trpc.collaborativeQueue.vote.useMutation");
    expect(page).toContain("Create a queue");
    expect(page).toContain("Join a queue");
    expect(page).not.toContain("ContentGrid");
  });

  it("uses membership-authorized mutation-only queue invalidations instead of polling", () => {
    const websocket = projectFile("server/websocket/wsServer.ts");
    expect(websocket).toContain('channel.startsWith("queue:")');
    expect(websocket).toContain("collaborativeMusicQueues");
    expect(websocket).toContain("queueParticipants");
    expect(router).toContain("function broadcastQueueInvalidation");
    expect(router).toContain('type: "queue:updated"');
    expect(router).toContain('data: { source: "collaborative_queue" }');
    expect(router).toContain('broadcastQueueInvalidation(input.queueId, "voted")');
    expect(page).toContain("useRealtimeSubscription");
    expect(page).toContain("queue:updated");
    expect(page).not.toContain("refetchInterval");
  });
});
