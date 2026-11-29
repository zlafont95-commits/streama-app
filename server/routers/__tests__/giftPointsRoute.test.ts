/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Gift Points route", () => {
  const router = projectFile("server/routers/engagementFeatures.ts");
  const page = projectFile("client/src/pages/GiftPoints.tsx");
  const service = projectFile("server/db/engagementDb.ts");

  it("keeps protected balance and history reads while withholding transfers pending verified policy controls", () => {
    expect(router).toContain("getUserPoints: protectedProcedure");
    expect(router).toContain("getPointsTransactions: protectedProcedure");
    expect(router).not.toContain("giftPoints: protectedProcedure");
    expect(router).not.toContain("gift-${Date.now()}");
    expect(service).not.toContain("giftPointsDb");
    expect(service).not.toContain("Insufficient points");
  });

  it("replaces the placeholder with live balance, transaction history, and a truthful unavailable transfer state", () => {
    expect(page).toContain("trpc.engagement.getUserPoints.useQuery");
    expect(page).toContain("trpc.engagement.getPointsTransactions.useQuery");
    expect(page).not.toContain("trpc.engagement.giftPoints.useMutation");
    expect(page).toContain("Available balance");
    expect(page).toContain("Sending points is unavailable");
    expect(page).toContain("anti-fraud controls");
    expect(page).not.toContain("ContentGrid");
  });
});
