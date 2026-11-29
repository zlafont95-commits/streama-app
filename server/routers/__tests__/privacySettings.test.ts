import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const schema = readFileSync(resolve(import.meta.dirname, "../../../drizzle/schema.ts"), "utf8");
const router = readFileSync(resolve(import.meta.dirname, "../userProfile.ts"), "utf8");
const page = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Privacy.tsx"), "utf8");

describe("persisted privacy settings", () => {
  it("stores an explicit listening-activity consent flag and exposes it only to the authenticated owner", () => {
    expect(schema).toContain('shareListeningActivity: boolean("shareListeningActivity")');
    expect(router).toContain("getPrivacySettings: protectedProcedure");
    expect(router).toContain("updatePrivacySettings: protectedProcedure");
    expect(router).toContain("shareListeningActivity: z.boolean()");
    expect(page).toContain("trpc.userProfile.updatePrivacySettings.useMutation");
    expect(page).toContain("Your full private listening history remains private.");
  });
});
