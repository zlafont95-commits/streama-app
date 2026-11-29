import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Settings.tsx"), "utf8");

describe("Settings truthful state", () => {
  it("does not simulate preference persistence and routes to dedicated authenticated controls", () => {
    expect(source).toContain('href: "/push-notifications"');
    expect(source).toContain('href: "/privacy"');
    expect(source).toContain("useAuth");
    expect(source).not.toContain("Simulate API call");
    expect(source).not.toContain("setTimeout(resolve");
  });
});
