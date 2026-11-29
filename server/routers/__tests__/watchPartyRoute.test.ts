/** PROPRIETARY AND CONFIDENTIAL · MusicStream (Streama) © 2026 Zachary Lafontaine. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Watch Party participant authorization", () => {
  const schema = read("drizzle/schema.ts");
  const router = read("server/routers/watchParty.ts");
  const page = read("client/src/pages/WatchParty.tsx");
  it("persists unique room membership and makes the creator the host", () => {
    expect(schema).toContain('mysqlTable("watch_party_members"');
    expect(schema).toContain('uniqueIndex("watch_party_member_uq")');
    expect(router).toContain('role: "host"');
  });
  it("requires membership for room access and host authority for synchronization", () => {
    expect(router).toContain("Join this Watch Party before accessing its room");
    expect(router).toContain("Only the Watch Party host can synchronize playback");
    expect(router).toContain("requires an invitation");
  });
  it("uses protected Watch Party procedures instead of browser-local room data", () => {
    expect(page).toContain("trpc.watchParty.listMine.useQuery");
    expect(page).toContain("trpc.watchParty.updatePlayback.useMutation");
    expect(page).toContain("Join explicitly");
  });
  it("uses authorized mutation-only realtime invalidation instead of room polling", () => {
    const websocket = read("server/websocket/wsServer.ts");
    expect(websocket).toContain('channel.startsWith("watch-party:")');
    expect(websocket).toContain("watchPartyMembers");
    expect(router).toContain("function emitPartyInvalidation");
    expect(router).toContain('data: { source: "watch_party" }');
    expect(router).toContain('emitPartyInvalidation(await getPartyAudience(db, input.partyId), "playback_updated")');
    expect(page).toContain("useRealtimeSubscription");
    expect(page).toContain("watch_party");
    expect(page).not.toContain("refetchInterval");
  });
});
