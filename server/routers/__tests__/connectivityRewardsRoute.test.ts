/** PROPRIETARY AND CONFIDENTIAL · MusicStream (Streama) © 2026 Zachary Lafontaine. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const page = readFileSync(resolve(process.cwd(), "client/src/pages/ConnectivityRewards.tsx"), "utf8");
describe("Connectivity Rewards live account integration", () => {
  it("uses protected account and tier reward contracts rather than browser placeholder data", () => {
    expect(page).toContain("trpc.engagement.getUserPoints.useQuery");
    expect(page).toContain("trpc.advancedPoints.getTierRewards.useQuery");
    expect(page).not.toContain("via.placeholder.com");
    expect(page).not.toContain("@ts-nocheck");
  });
  it("does not present points as guaranteed monetary value", () => expect(page).toContain("do not represent cash, ownership, or a guaranteed monetary value"));
});
