import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/PointsProgramAdvanced.tsx"), "utf8");

describe("Advanced rewards truthful state", () => {
  it("does not assign an unsourced default tier when the live response has no tier", () => {
    expect(source).toContain('currentTier || "Tier unavailable"');
    expect(source).not.toContain('currentTier ?? "Bronze"');
  });
});
