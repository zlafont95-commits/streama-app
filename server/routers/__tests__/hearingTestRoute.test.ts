import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/HearingTest.tsx"), "utf8");

describe("Hearing Test route", () => {
  it("does not present nonexistent diagnostic data or a simulated media grid", () => {
    expect(source).toContain("Hearing check is not available in Streama");
    expect(source).toContain("Not a diagnostic tool");
    expect(source).not.toContain("trpc.hearingTest");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
