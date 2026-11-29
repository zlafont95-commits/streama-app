import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/LiveChat.tsx"), "utf8");

describe("Live Chat truthful state", () => {
  it("does not simulate live rooms and only links to authenticated messaging destinations", () => {
    expect(source).toContain('href="/messages"');
    expect(source).toContain('href="/group-chat"');
    expect(source).toContain("does not invent active rooms");
    expect(source).not.toContain("ContentGrid");
  });
});
