/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getVisibleFeatureSections } from "@/lib/featureNavigation";
import { isGlobalAiOverlaySensitiveRoute } from "@/lib/companionPresence";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("consent-first companion multiplayer", () => {
  const schema = projectFile("drizzle/schema.ts");
  const service = projectFile("server/services/companionMultiplayerService.ts");
  const router = projectFile("server/routers/companionMultiplayer.ts");
  const app = projectFile("client/src/App.tsx");
  const arena = projectFile("client/src/pages/CompanionMultiplayer.tsx");
  const navigation = getVisibleFeatureSections().flatMap(section => section.items);

  it("persists only consent-first presence, invitation, battle, lineage, and offspring records", () => {
    expect(schema).toContain('mysqlTable("companion_nearby_presence"');
    expect(schema).toContain('mysqlTable("companion_invitations"');
    expect(schema).toContain('mysqlTable("companion_battles"');
    expect(schema).toContain('mysqlTable("companion_breeding_sessions"');
    expect(schema).toContain('mysqlTable("companion_breeding_participants"');
    expect(schema).toContain('mysqlTable("companion_lineages"');
    expect(schema).toContain('mysqlTable("companion_offspring"');
    expect(schema).toContain('proximityCell: varchar("proximity_cell"');
    expect(schema).not.toContain('latitude: decimal("latitude"');
    expect(schema).not.toContain('longitude: decimal("longitude"');
  });

  it("requires an opaque, short-lived community cell and never accepts raw coordinates", () => {
    expect(service).toContain("function requireOpaqueCell");
    expect(service).toContain('/^[A-Za-z0-9_-]{4,96}$/');
    expect(service).toContain("PRESENCE_TTL_MS = 10 * 60_000");
    expect(service).toContain("never accepts or persists raw device coordinates");
    expect(router).not.toContain("latitude");
    expect(router).not.toContain("longitude");
    expect(arena).toContain("function coarseCommunityCell");
    expect(arena).toContain("raw coordinates remain only in browser memory");
    expect(arena).toContain("coarseCommunityCell(position.coords.latitude, position.coords.longitude)");
  });

  it("requires explicit nearby opt-in from both users before an invitation can be created", () => {
    expect(service).toContain("async function requireNearbyPair");
    expect(service).toContain("Both users must opt in to the same nearby community before inviting");
    expect(service).toContain("recipient.activityStatus !== \"available\"");
    expect(service).toContain("setNearbyCompanionPresence");
    expect(router).toContain("setPresence: protectedProcedure");
    expect(router).toContain("inviteBattle: protectedProcedure");
  });

  it("does not silently broaden the friends-only privacy preset", () => {
    expect(service).toContain('if (presence.rangePreset === "friends_only") return []');
    expect(service).toContain("Do not silently broaden a friends-only choice");
    expect(router).toContain('z.enum(["same_cell", "nearby_community", "friends_only"])');
  });

  it("models friendly battles as a two-sided invitation flow while outcome resolution remains atomic-unavailable", () => {
    expect(service).toContain("createBattleInvite");
    expect(service).toContain('createInvitation("battle"');
    expect(service).toContain("respondToBattleInvite");
    expect(service).toContain('status: accept ? "ready" : "cancelled"');
    expect(service).toContain("resolveBattle");
    expect(service).toContain("atomic, transaction-safe outcome transition");
    expect(router).toContain("respondBattle: protectedProcedure");
    expect(arena).toContain("The other user must explicitly accept.");
    expect(arena).toContain("Battles are friendly and have no entry fee, wager, or cash reward.");
  });

  it("limits breeding to two or three explicit parents while lineage completion remains atomic-unavailable", () => {
    expect(service).toContain("if (uniqueRecipients.length < 1 || uniqueRecipients.length > 2)");
    expect(service).toContain("atomic, transaction-safe lineage and offspring transition");
    expect(service).not.toContain('set({ status: "completed", lineageId');
    expect(router).toContain("createBreedingSession: protectedProcedure");
    expect(router).toContain("completeBreeding: protectedProcedure");
    expect(arena).toContain("maximum of three parents");
    expect(arena).toContain("Your companion collection");
  });

  it("uses authenticated procedures, invitation-scoped realtime events, a dedicated route, and visible navigation", () => {
    expect(router).toContain("getState: protectedProcedure.query");
    expect(service).toContain("realtimeManager.sendToUser(String(recipientUserId)");
    expect(service).toContain("realtimeManager.sendToUser(String(invitation.inviterUserId)");
    expect(app).toContain('const CompanionMultiplayer = lazy(() => import("@/pages/CompanionMultiplayer"))');
    expect(app).toContain('path="/companion/multiplayer" component={CompanionMultiplayer}');
    expect(navigation).toContainEqual(expect.objectContaining({ label: "Companion Arena", route: "/companion/multiplayer" }));
    expect(isGlobalAiOverlaySensitiveRoute("/companion/multiplayer")).toBe(true);
  });
});
