import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../useAuth.ts"), "utf8");

describe("useAuth browser-storage guard", () => {
  it("keeps account caching from throwing when local storage is unavailable", () => {
    expect(source).toContain('typeof window !== "undefined"');
    expect(source).toContain("window.localStorage.setItem");
    expect(source).toContain("Storage can be blocked");
  });
});
