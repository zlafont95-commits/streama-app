import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/CrossPlatformGroupChat.tsx"), "utf8");

describe("Cross-Platform Group Chat truthful state", () => {
  it("does not fabricate external synchronization, media cards, or group activity", () => {
    expect(source).toContain('href="/group-chat"');
    expect(source).toContain('href="/group-invites"');
    expect(source).toContain("does not represent messages as synced to an external platform");
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("ContentGrid");
  });
});
