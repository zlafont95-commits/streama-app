import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/ExploreMusic.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("Explore Music route", () => {
  it("links only to established live Streama workflows without manufacturing media content", () => {
    expect(app).toContain('path="/explore" component={ExploreMusic}');
    expect(page).toContain('href: "/discover"');
    expect(page).toContain('href: "/music"');
    expect(page).toContain('href: "/videos"');
    expect(page).toContain('href: "/podcasts"');
    expect(page).not.toContain("Mock");
    expect(page).not.toContain("placeholder.com");
  });
});
