/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("live subscription information route", () => {
  it("uses the protected account status rather than browser-defined subscription data", () => {
    const page = read("client/src/pages/Subscription.tsx");
    expect(page).toContain("trpc.subscription.getStatus.useQuery");
    expect(page).not.toContain("Using mock data instead");
    expect(page).not.toContain("via.placeholder.com");
    expect(page).toContain('href="/subscription"');
  });

  it("keeps the subscription status procedure protected", () => {
    const router = read("server/routers/subscription.ts");
    expect(router).toContain("getStatus: protectedProcedure");
    expect(router).toContain("tier: user.subscriptionTier");
  });
});
