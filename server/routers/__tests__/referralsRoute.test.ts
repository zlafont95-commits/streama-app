import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/Referrals.tsx"), "utf8");
const router = readFileSync(resolve(root, "server/routers/referrals.ts"), "utf8");

describe("Referrals route", () => {
  it("uses authenticated referral data rather than a simulated media grid", () => {
    expect(page).toContain("trpc.referrals.getMyCode.useQuery");
    expect(page).toContain("trpc.referrals.getStats.useQuery");
    expect(page).toContain("trpc.referrals.getReferredUsers.useQuery");
    expect(page).toContain("trpc.referrals.getTopReferrers.useQuery");
    expect(page).not.toContain("ContentGrid");
    expect(page).not.toContain("via.placeholder.com");
  });

  it("prevents self-use, duplicate code use, and unnecessary disclosure of referred-account fields", () => {
    expect(router).toContain("You cannot use your own referral code");
    expect(router).toContain("A referral code has already been used for this account");
    expect(router).toContain("select({ id: users.id, name: users.name })");
    expect(router).toContain("inArray(users.id, referredUserIds)");
  });
});
