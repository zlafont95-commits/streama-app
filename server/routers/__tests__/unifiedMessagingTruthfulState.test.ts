import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/UnifiedMessaging.tsx"), "utf8");

describe("Unified Messaging truthful state", () => {
  it("routes to existing authenticated messaging flows without manufacturing a combined inbox", () => {
    expect(source).toContain('href: "/messages"');
    expect(source).toContain('href: "/group-chat"');
    expect(source).toContain('href: "/video-chat"');
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
