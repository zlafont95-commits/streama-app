import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(import.meta.dirname, "../../db/searchDiscoveryDb.ts"), "utf8");

describe("legacy discovery helper truthfulness", () => {
  it("does not manufacture search, release, genre, ranking, or recommendation records", () => {
    expect(source).not.toContain("Array.from({ length:");
    expect(source).not.toContain("New ${contentType");
    expect(source).not.toContain("Trending ${contentType");
    expect(source).not.toContain("Recommended ${type");
    expect(source).toContain("return [];");
  });
});
