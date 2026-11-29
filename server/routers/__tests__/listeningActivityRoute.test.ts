/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Listening Activity route", () => {
  const router = projectFile("server/routers/history.ts");
  const page = projectFile("client/src/pages/ListeningActivity.tsx");

  it("uses a protected listening-history query scoped to the signed-in user", () => {
    expect(router).toContain("getAll: protectedProcedure");
    expect(router).toContain("eq(listeningHistory.userId, ctx.user.id)");
  });

  it("replaces the generic grid with private authenticated listening activity states", () => {
    expect(page).toContain("trpc.history.getAll.useQuery");
    expect(page).toContain("Private account activity");
    expect(page).toContain("No listening activity yet");
    expect(page).toContain("does not expose friends’ or other members’ listening histories");
    expect(page).not.toContain("ContentGrid");
  });
});
