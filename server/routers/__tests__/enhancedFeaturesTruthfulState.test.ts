import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/EnhancedFeatures.tsx"), "utf8");

describe("Enhanced Features truthful state", () => {
  it("links to implemented experiences without simulated catalog data", () => {
    expect(source).toContain('href: "/companion"');
    expect(source).toContain('href: "/music-queue"');
    expect(source).toContain('href: "/dj-mode"');
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
