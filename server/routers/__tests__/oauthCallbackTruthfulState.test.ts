import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/OAuthCallback.tsx"), "utf8");

describe("OAuth callback truthful state", () => {
  it("does not fabricate provider content or client-side callback success", () => {
    expect(source).toContain("server-side callback flow");
    expect(source).toContain('href="/oauth-connections"');
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("toast.success");
    expect(source).not.toContain("ContentGrid");
  });
});
