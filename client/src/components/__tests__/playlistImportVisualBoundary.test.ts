import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "client/src/pages/PlaylistImport.tsx"),
  "utf8"
);
const compactSource = source.replace(/\s+/g, " ");

describe("playlist import visual boundary", () => {
  it("keeps the unavailable provider state explicit without simulating an import", () => {
    expect(compactSource).toContain(
      "No provider import has been configured for this account."
    );
    expect(compactSource).toContain(
      "External playlist data is never copied into Streama until a provider connection and a user-requested import flow are both available."
    );
    expect(source).not.toMatch(
      /useMutation|requestPermission|serviceWorker\.register|importPlaylist/i
    );
  });

  it("uses actual glass surfaces, preserves destinations, and keeps navigation accessible", () => {
    expect(source).toContain('aria-labelledby="playlist-import-heading"');
    expect(source.match(/className="glass-surface/g)).toHaveLength(5);
    expect(source).toContain('href="/oauth-connections"');
    expect(source).toContain('href="/playlists"');
    expect(source).toContain("min-h-[44px]");
    expect(source).toContain("focus-visible:ring-2");
  });
});
