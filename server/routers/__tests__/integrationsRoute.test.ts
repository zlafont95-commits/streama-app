/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Integrations route", () => {
  const router = projectFile("server/routers/externalIntegrations.ts");
  const page = projectFile("client/src/pages/Integrations.tsx");

  it("uses authenticated per-user connection inventory, statistics, and disconnect controls", () => {
    expect(router).toContain("getConnectedApps: protectedProcedure");
    expect(router).toContain("getIntegrationStats: protectedProcedure");
    expect(router).toContain("disconnectApp: protectedProcedure");
    expect(router).toContain("eq(externalAppIntegrations.userId, ctx.user.id)");
  });

  it("replaces the empty grid with live connection categories and safe disconnect controls", () => {
    expect(page).toContain("trpc.externalIntegrations.getConnectedApps.useQuery");
    expect(page).toContain("trpc.externalIntegrations.getIntegrationStats.useQuery");
    expect(page).toContain("trpc.externalIntegrations.disconnectApp.useMutation");
    expect(page).toContain("Active connections");
    expect(page).not.toContain("ContentGrid");
  });
});
