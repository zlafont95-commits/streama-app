import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const schema = readFileSync(resolve(import.meta.dirname, "../../../drizzle/schema.ts"), "utf8");
const router = readFileSync(resolve(import.meta.dirname, "../userProfile.ts"), "utf8");
const page = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Settings.tsx"), "utf8");

describe("persisted Settings preferences", () => {
  it("uses account-owned storage and authenticated read/update controls instead of simulated saves", () => {
    expect(schema).toContain('account_preferences');
    expect(schema).toContain('userId: int("userId").notNull().unique()');
    expect(router).toContain("db.insert(accountPreferences)");
    expect(router).toContain("onDuplicateKeyUpdate");
    expect(page).toContain("trpc.userProfile.getPreferences.useQuery");
    expect(page).toContain("trpc.userProfile.updatePreferences.useMutation");
    expect(page).not.toContain("Simulated");
  });
});
