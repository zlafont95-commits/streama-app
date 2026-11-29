import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/SocialHub.tsx"), "utf8");

describe("Social Hub route", () => {
  it("routes to authenticated social experiences without simulating people or media cards", () => {
    expect(source).toContain('href: "/social-feed"');
    expect(source).toContain('href: "/friend-sync"');
    expect(source).toContain('href: "/active-users"');
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
