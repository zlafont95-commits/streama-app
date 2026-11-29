import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/DiscoveryBrowse.tsx"), "utf8");
const app = readFileSync(resolve(root, "client/src/App.tsx"), "utf8");

describe("truthful discovery browse routes", () => {
  it("exposes discovery pages without inventing categories or rankings", () => {
    expect(page).toContain("No publishable discovery data yet");
    expect(page).toContain("does not create invented genres, moods, releases, or rankings");
    for (const route of ["/genre-explorer", "/mood-playlists", "/new-releases", "/trending"]) expect(app).toContain(`path=\"${route}\" component={DiscoveryBrowse}`);
  });
});
