import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/PlaylistImport.tsx"), "utf8");

describe("Playlist Import truthful state", () => {
  it("does not fabricate external playlists, import progress, artwork, or media actions", () => {
    expect(source).toContain("No provider import has been configured for this account.");
    expect(source).toContain('href="/oauth-connections"');
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("toast.success");
    expect(source).not.toContain("ContentGrid");
  });
});
