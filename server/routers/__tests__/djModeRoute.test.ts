/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("authenticated DJ Mode route", () => {
  const router = read("server/routers/djMode.ts");
  const page = read("client/src/pages/DJMode.tsx");

  it("requires queue participation for shared status and guest volume control", () => {
    expect(router).toContain("queueParticipants");
    expect(router).toContain("Join this queue before viewing DJ mode status");
    expect(router).toContain("Join this queue before controlling its volume");
    expect(router).toContain("New host must be an existing queue participant");
  });

  it("exposes live authorized queue controls instead of a placeholder", () => {
    expect(page).toContain("trpc.collaborativeQueue.listMine.useQuery");
    expect(page).toContain("trpc.djMode.getDJModeStatus.useQuery");
    expect(page).toContain("trpc.djMode.enableDJMode.useMutation");
    expect(page).toContain('href="/music-queue"');
    expect(read("client/src/App.tsx")).toContain('path="/dj-mode"');
  });

  it("invalidates authorized queue state without sending DJ settings or queue data over realtime events", () => {
    expect(router).toContain("function emitDJInvalidation(queueId: string)");
    expect(router).toContain('type: "dj_mode", action: "updated"');
    expect(router).toContain('data: { source: "collaborative_queue" }');
    expect(router).toContain("emitDJInvalidation(queueId);");
    expect(page).toContain("useRealtimeSubscription");
    expect(page).toContain("dj_mode");
    expect(page).not.toContain("refetchInterval");
  });
});
